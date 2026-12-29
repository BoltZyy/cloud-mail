import BizError from '../error/biz-error';
import { t } from '../i18n/i18n';
import turnstileService from './turnstile-service';
import rateLimit from '../utils/confession-rate-limit';
import {
	RETENTION_SEC, PAGE_SIZE, ADMIN_PAGE_SIZE, TAGS,
	validateBody, validateTag, validateReason, parseId, escapeLike, clampQuery,
} from '../utils/confession-utils';

const nowSec = () => Math.floor(Date.now() / 1000);
const BODY_ERRORS = {empty: 'confessionEmpty', long: 'confessionLong', links: 'confessionLinks'};

const confessionService = {

	async add(c, input) {
		const data = input ?? {};
		const now = nowSec();
		await turnstileService.verify(c, data.token);
		const checked = validateBody(data.body);
		if (checked.error) throw new BizError(t(BODY_ERRORS[checked.error]), 400);
		const tagged = validateTag(data.tag);
		if (tagged.error) throw new BizError(t('confessionTag'), 400);
		await rateLimit.consume(c, 'add', now);
		await rateLimit.rejectDuplicate(c, checked.body, now);
		await c.env.db.prepare(
			`INSERT INTO confession (body, tag, status, report_count, created_at, expires_at) VALUES (?, ?, 'visible', 0, ?, ?)`
		).bind(checked.body, tagged.tag, now, now + RETENTION_SEC).run();
	},

	async list(c, query) {
		const q = query ?? {};
		const now = nowSec();
		const cursor = parseId(q.cursor);
		const tag = TAGS.includes(q.tag) ? q.tag : null;
		const search = clampQuery(q.q);
		const where = [`status = 'visible'`, 'expires_at > ?'];
		const args = [now];
		if (tag) { where.push('tag = ?'); args.push(tag); }
		if (cursor) { where.push('id < ?'); args.push(cursor); }
		if (search) { where.push(`body LIKE ? ESCAPE '\\'`); args.push(`%${escapeLike(search)}%`); }
		args.push(PAGE_SIZE + 1);
		const {results} = await c.env.db.prepare(
			`SELECT id, body, tag, created_at FROM confession WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ?`
		).bind(...args).all();
		const items = results.slice(0, PAGE_SIZE).map((r) => ({id: r.id, body: r.body, tag: r.tag, createdAt: r.created_at}));
		return {items, nextCursor: results.length > PAGE_SIZE ? items[items.length - 1].id : null};
	},

	async report(c, input) {
		const data = input ?? {};
		const now = nowSec();
		await turnstileService.verify(c, data.token);
		const id = parseId(data.id);
		const reason = validateReason(data.reason);
		if (!id || reason.error) throw new BizError(t('confessionReport'), 400);
		await rateLimit.consume(c, 'report', now);
		const row = await c.env.db.prepare(
			`SELECT id FROM confession WHERE id = ? AND status = 'visible' AND expires_at > ?`
		).bind(id, now).first();
		if (!row) throw new BizError(t('confessionNotFound'), 404);
		await c.env.db.batch([
			c.env.db.prepare(`INSERT INTO confession_report (confession_id, reason, created_at) VALUES (?, ?, ?)`).bind(id, reason.reason, now),
			c.env.db.prepare(`UPDATE confession SET report_count = report_count + 1 WHERE id = ?`).bind(id),
		]);
	},

	// Admin only (perm confession:moderate is checked in security.js). Most reported first.
	async adminList(c) {
		const {results} = await c.env.db.prepare(
			`SELECT id, body, tag, status, report_count, created_at, expires_at FROM confession
			 WHERE expires_at > ? ORDER BY report_count DESC, id DESC LIMIT ?`
		).bind(nowSec(), ADMIN_PAGE_SIZE).all();
		return results.map((r) => ({
			id: r.id, body: r.body, tag: r.tag, status: r.status,
			reportCount: r.report_count, createdAt: r.created_at, expiresAt: r.expires_at,
		}));
	},

	async setStatus(c, input, status) {
		const id = parseId(input?.id);
		if (!id) throw new BizError(t('confessionNotFound'), 404);
		const res = await c.env.db.prepare('UPDATE confession SET status = ? WHERE id = ?').bind(status, id).run();
		if (!res.meta || res.meta.changes !== 1) throw new BizError(t('confessionNotFound'), 404);
	},

	async remove(c, input) {
		const id = parseId(input?.id);
		if (!id) throw new BizError(t('confessionNotFound'), 404);
		await c.env.db.batch([
			c.env.db.prepare('DELETE FROM confession_report WHERE confession_id = ?').bind(id),
			c.env.db.prepare('DELETE FROM confession WHERE id = ?').bind(id),
		]);
	},

	// Reports first, then the notes they point to (no reliance on foreign-key cascade).
	async cleanupExpired({ env }) {
		const now = nowSec();
		await env.db.batch([
			env.db.prepare('DELETE FROM confession_report WHERE confession_id IN (SELECT id FROM confession WHERE expires_at <= ?)').bind(now),
			env.db.prepare('DELETE FROM confession WHERE expires_at <= ?').bind(now),
		]);
	},
};

export default confessionService;
