import BizError from '../error/biz-error';
import constant from '../const/constant';
import KvConst from '../const/kv-const';
import sessionUtils from '../utils/session-utils';
import { isDel, userConst } from '../const/entity-const';
import { t } from '../i18n/i18n';

// Sessions live in D1 (table auth_session, created by v3_7DB). Times are unix seconds.
// A session is valid while: not revoked, not expired, its epoch equals user.session_epoch, user active.
// Revoking everything (ban, delete, admin password reset, sign-out-all) = one atomic `session_epoch + 1`.
const DAY = 60 * 60 * 24;
const MAX_ACTIVE = 10; // newest active sessions kept before a login adds one (so at most 11 are active)

const sessionService = {

	nowSec() {
		return Math.floor(Date.now() / 1000);
	},

	// Read BEFORE the password check: create() only succeeds if the epoch is still the same afterwards,
	// so a ban or a password change that happens during the login rejects it.
	async currentEpoch(c, userId) {
		const row = await c.env.db.prepare(`SELECT session_epoch FROM user WHERE user_id = ?`).bind(userId).first();
		return row ? row.session_epoch : null;
	},

	// One atomic batch: prune (active sessions only), insert (only for an active user whose epoch is unchanged),
	// cleanup of this user's expired rows.
	async create(c, userId, uuid, expectedEpoch) {
		const now = this.nowSec();
		const hash = await sessionUtils.hashToken(uuid);
		const db = c.env.db;

		const results = await db.batch([
			db.prepare(`UPDATE auth_session SET revoked_at = ?
				WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?
				AND token_hash NOT IN (
					SELECT token_hash FROM auth_session
					WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?
					ORDER BY created_at DESC, token_hash DESC LIMIT ?)`)
				.bind(now, userId, now, userId, now, MAX_ACTIVE),
			db.prepare(`INSERT INTO auth_session (token_hash, user_id, epoch, created_at, expires_at)
				SELECT ?, user_id, session_epoch, ?, ? FROM user
				WHERE user_id = ? AND session_epoch = ? AND status = ? AND is_del = ?`)
				.bind(hash, now, now + constant.TOKEN_EXPIRE, userId, expectedEpoch, userConst.status.NORMAL, isDel.NORMAL),
			db.prepare(`DELETE FROM auth_session WHERE user_id = ? AND expires_at <= ?`).bind(userId, now)
		]);

		if (!results[1]?.meta?.changes) {
			throw new BizError(t('authExpired'));
		}
	},

	findByHash(c, userId, hash) {
		return c.env.db.prepare(`SELECT s.revoked_at AS s_revoked_at, s.expires_at AS s_expires_at, s.epoch AS s_epoch, u.*
			FROM auth_session s JOIN user u ON u.user_id = s.user_id
			WHERE s.token_hash = ? AND s.user_id = ?`).bind(hash, userId).first();
	},

	userIfValid(row, now) {
		if (!row) return null;
		if (row.s_revoked_at !== null && row.s_revoked_at !== undefined) return null;
		if (!(row.s_expires_at > now)) return null;
		if (row.s_epoch !== row.session_epoch) return null;
		if (row.status !== userConst.status.NORMAL || row.is_del !== isDel.NORMAL) return null;
		return sessionUtils.userFromRow(row);
	},

	// At most one request per day and session wins this (changes = 1); only the winner refreshes the user info.
	async extend(c, hash, now) {
		const ttl = constant.TOKEN_EXPIRE;
		const res = await c.env.db.prepare(`UPDATE auth_session SET expires_at = ?
			WHERE token_hash = ? AND revoked_at IS NULL AND expires_at < ?`)
			.bind(now + ttl, hash, now + ttl - DAY).run();
		return !!res?.meta?.changes;
	},

	// Returns { user, refreshed } for a valid session, otherwise null.
	async authenticate(c, userId, token) {
		if (!userId || !token) return null;
		const now = this.nowSec();
		const hash = await sessionUtils.hashToken(token);
		const row = await this.findByHash(c, userId, hash);

		// A D1 row (even a revoked one) is the only authority: never fall back to the legacy list then.
		if (row) {
			const user = this.userIfValid(row, now);
			if (!user) return null;
			return { user, refreshed: await this.extend(c, hash, now) };
		}

		return await this.adoptLegacy(c, userId, token, hash, now);
	},

	// Grace period for sessions created before the D1 table: trusted only while the user's epoch is still 0,
	// copied into D1 once (INSERT OR IGNORE, so a revoked row always wins), then read from D1 like any other.
	async adoptLegacy(c, userId, token, hash, now) {
		const authInfo = await c.env.kv.get(KvConst.AUTH_INFO + userId, { type: 'json' });
		if (!authInfo?.tokens?.includes(token)) return null;

		await c.env.db.prepare(`INSERT OR IGNORE INTO auth_session (token_hash, user_id, epoch, created_at, expires_at)
			SELECT ?, user_id, session_epoch, ?, ? FROM user
			WHERE user_id = ? AND session_epoch = 0 AND status = ? AND is_del = ?`)
			.bind(hash, now, now + constant.TOKEN_EXPIRE, userId, userConst.status.NORMAL, isDel.NORMAL).run();

		const row = await this.findByHash(c, userId, hash);
		const user = this.userIfValid(row, now);
		return user ? { user, refreshed: true } : null;
	},

	// Logout: upsert a revoked row, so even a session that only existed in the legacy list gets a tombstone.
	async revoke(c, userId, token) {
		if (!token) return;
		const now = this.nowSec();
		const hash = await sessionUtils.hashToken(token);
		await c.env.db.prepare(`INSERT INTO auth_session (token_hash, user_id, epoch, created_at, expires_at, revoked_at)
			VALUES (?, ?, 0, ?, ?, ?)
			ON CONFLICT(token_hash) DO UPDATE SET revoked_at = COALESCE(revoked_at, excluded.revoked_at)`)
			.bind(hash, userId, now, now + constant.TOKEN_EXPIRE, now).run();
	},

	// Ban / delete / admin password reset / sign out everywhere: every existing session becomes invalid at once.
	async revokeAll(c, userId) {
		await c.env.db.prepare(`UPDATE user SET session_epoch = session_epoch + 1 WHERE user_id = ?`).bind(userId).run();
		await c.env.kv.delete(KvConst.AUTH_INFO + userId); // legacy list
	},

	// Own password change: every other session ends, the current one is re-stamped with the new epoch (one batch).
	async restampCurrent(c, userId, token) {
		if (!token) {
			return this.revokeAll(c, userId);
		}
		const hash = await sessionUtils.hashToken(token);
		const db = c.env.db;
		await db.batch([
			db.prepare(`UPDATE user SET session_epoch = session_epoch + 1 WHERE user_id = ?`).bind(userId),
			db.prepare(`UPDATE auth_session SET epoch = (SELECT session_epoch FROM user WHERE user_id = ?)
				WHERE token_hash = ? AND user_id = ? AND revoked_at IS NULL`).bind(userId, hash, userId)
		]);
		await c.env.kv.delete(KvConst.AUTH_INFO + userId); // legacy list
	},

	// Daily cron: rows expired for more than a day, and sessions of users that no longer exist.
	async cleanupExpired(c) {
		const cutoff = this.nowSec() - DAY;
		const db = c.env.db;
		await db.batch([
			db.prepare(`DELETE FROM auth_session WHERE expires_at <= ?`).bind(cutoff),
			db.prepare(`DELETE FROM auth_session WHERE user_id NOT IN (SELECT user_id FROM user)`)
		]);
	}
};

export default sessionService;
