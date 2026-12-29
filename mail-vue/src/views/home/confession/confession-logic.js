// Pure logic for the confession wall (no Vue, no DOM, no storage, no network). Mirrors the backend rules.
export const TAGS = ['feeling', 'wish', 'confession', 'thought']
export const REASONS = ['abuse', 'spam', 'personal', 'other']
export const MAX_BODY = 500
export const MAX_LINKS = 2
export const PAGE_SIZE = 20

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const LINK = /https?:\/\/|www\./gi

export function normalizeBody(raw) {
    return String(raw ?? '').normalize('NFKC').replace(/\r\n?/g, '\n').replace(CONTROL, '')
        .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
}

// Length counts code points, the same as the server.
export function countChars(text) {
    return [...String(text ?? '')].length
}

// Returns {body} or {error: 'empty' | 'long' | 'links'}.
export function validateDraft(raw) {
    const body = normalizeBody(raw)
    if (!body) return {error: 'empty'}
    if (countChars(body) > MAX_BODY) return {error: 'long'}
    if ((body.match(LINK) || []).length > MAX_LINKS) return {error: 'links'}
    return {body}
}

export const tagOrNull = (tag) => (TAGS.includes(tag) ? tag : null)
export const reasonOrNull = (reason) => (REASONS.includes(reason) ? reason : null)

// Search text: normalised and capped the same way as the server.
export function cleanQuery(raw) {
    return [...normalizeBody(raw)].slice(0, 50).join('')
}

// Builds query params without empty values, so the server gets only what is set.
export function buildListQuery({tag, q, cursor} = {}) {
    const out = {}
    const t = tagOrNull(tag)
    const search = cleanQuery(q)
    if (t) out.tag = t
    if (search) out.q = search
    if (cursor) out.cursor = cursor
    return out
}

// Maps a rejected request (body code from the server) to a message key. Unknown codes are 'generic'.
export function errorKey(err) {
    const code = err?.code
    if (code === 401) return 'errSession'
    if (code === 403) return 'errForbidden'
    if (code === 409) return 'errDuplicate'
    if (code === 429) return 'errLimit'
    return 'errGeneric'
}

// Adds a page after the items already on screen. Dedupes by id and keeps newest first.
export function mergePage(current, incoming) {
    const seen = new Set(current.map((item) => item.id))
    const fresh = incoming.filter((item) => !seen.has(item.id))
    return [...current, ...fresh].sort((a, b) => b.id - a.id)
}

// Moderation is for the env admin ('*') or anyone granted confession:moderate.
export function canModerate(permKeys) {
    return Array.isArray(permKeys) && (permKeys.includes('*') || permKeys.includes('confession:moderate'))
}

// Next action for an admin row: a visible note can be hidden, a hidden one restored.
export function moderationAction(status) {
    return status === 'hidden' ? 'restore' : 'hide'
}
