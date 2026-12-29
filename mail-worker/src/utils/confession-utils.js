// Pure helpers for the confession wall (no I/O). Used by confession-service and by test33.
export const TAGS = ['feeling', 'wish', 'confession', 'thought'];
export const REASONS = ['abuse', 'spam', 'personal', 'other'];
export const MAX_BODY = 500;
export const MAX_QUERY = 50;
export const PAGE_SIZE = 20;
export const ADMIN_PAGE_SIZE = 50;
export const RETENTION_SEC = 30 * 24 * 60 * 60;
export const MAX_LINKS = 2;
export const DAILY_LIMIT = {add: 10, report: 30};

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const LINK = /https?:\/\/|www\./gi;

export function normalizeBody(raw) {
	return String(raw ?? '').normalize('NFKC').replace(/\r\n?/g, '\n').replace(CONTROL, '')
		.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

// Plain text only. Returns {body} or {error: 'empty' | 'long' | 'links'}. Length counts code points.
export function validateBody(raw) {
	const body = normalizeBody(raw);
	if (!body) return {error: 'empty'};
	if ([...body].length > MAX_BODY) return {error: 'long'};
	if ((body.match(LINK) || []).length > MAX_LINKS) return {error: 'links'};
	return {body};
}

export function validateTag(tag) {
	return TAGS.includes(tag) ? {tag} : {error: 'tag'};
}

export function validateReason(reason) {
	return REASONS.includes(reason) ? {reason} : {error: 'reason'};
}

// Positive safe integer or null.
export function parseId(value) {
	const n = Number(value);
	return Number.isSafeInteger(n) && n > 0 ? n : null;
}

// Escape LIKE wildcards; the SQL uses ESCAPE '\'.
export function escapeLike(q) {
	return String(q).replace(/[\\%_]/g, (ch) => '\\' + ch);
}

export function clampQuery(raw) {
	return [...normalizeBody(raw)].slice(0, MAX_QUERY).join('');
}

// UTC day string, used in the daily salt and in key names.
export function dayString(nowSec) {
	return new Date(nowSec * 1000).toISOString().slice(0, 10);
}

export const rlKey = (kind, day, hash) => `cf-rl:${day}:${kind}:${hash}`;
export const dupKey = (day, hash) => `cf-dup:${day}:${hash}`;
