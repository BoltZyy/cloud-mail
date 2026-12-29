// Anonymous write limits. The raw IP is never stored: only HMAC(secret, day|IP), with a new salt each day.
// KV is eventually consistent, so these limits are approximate (two parallel requests can both pass).
import BizError from '../error/biz-error';
import { t } from '../i18n/i18n';
import { DAILY_LIMIT, dayString, rlKey, dupKey } from './confession-utils';

const DAY_TTL = 60 * 60 * 24;
const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function keyedHash(secret, message) {
	const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
	return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

function secretOf(c) {
	const secret = c.env.CONFESSION_RL_KEY;
	if (!secret) throw new BizError(t('confessionDisabled'), 503);
	return secret;
}

async function clientHash(c, nowSec) {
	const ip = c.req.header('cf-connecting-ip');
	if (!ip) throw new BizError(t('confessionNoClient'), 400);
	const day = dayString(nowSec);
	return {day, hash: await keyedHash(secretOf(c), `${day}|${ip}`)};
}

export async function consume(c, kind, nowSec) {
	const {day, hash} = await clientHash(c, nowSec);
	const key = rlKey(kind, day, hash);
	const count = Number((await c.env.kv.get(key)) || 0);
	if (count >= DAILY_LIMIT[kind]) throw new BizError(t('confessionRateLimited'), 429);
	await c.env.kv.put(key, String(count + 1), {expirationTtl: DAY_TTL});
}

// Same text twice in one day is refused. The text itself is only hashed, never stored.
export async function rejectDuplicate(c, body, nowSec) {
	const day = dayString(nowSec);
	const hash = await keyedHash(secretOf(c), `body|${day}|${body}`);
	const key = dupKey(day, hash);
	if (await c.env.kv.get(key)) throw new BizError(t('confessionDuplicate'), 409);
	await c.env.kv.put(key, '1', {expirationTtl: DAY_TTL});
}

export default { consume, rejectDuplicate };
