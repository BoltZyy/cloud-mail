// Community, pure logic (no Vue, no DOM, no network).
export const KEY_GUESTBOOK = 'fh-guestbook'
export const MAX_ENTRIES = 30
export const MAX_MESSAGE = 120
export const MAX_NAME = 24
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/
export const STATUSES = ['building', 'open']

const clean = (raw) => String(raw ?? '').replace(/\s+/g, ' ').trim()
const isInt = (v) => typeof v === 'number' && Number.isInteger(v)

// returns {list} (newest first) or {error: 'empty' | 'long' | 'nameLong'}; the name is optional
export function addEntry(list, {name, message}, now) {
    const text = clean(message)
    const who = clean(name)
    if (!text) return {error: 'empty'}
    if (text.length > MAX_MESSAGE) return {error: 'long'}
    if (who.length > MAX_NAME) return {error: 'nameLong'}
    const id = `g${now.toString(36)}-${list.length}`
    return {list: [{id, name: who || null, message: text, created: now}, ...list].slice(0, MAX_ENTRIES), id}
}

export function parseGuestbook(raw) {
    if (!Array.isArray(raw)) return []
    const seen = new Set(), out = []
    for (const r of raw) {
        if (!r || typeof r !== 'object') continue
        const message = clean(r.message), name = clean(r.name)
        if (!ID_PATTERN.test(r.id) || seen.has(r.id) || !message || message.length > MAX_MESSAGE || name.length > MAX_NAME) continue
        seen.add(r.id)
        out.push({id: r.id, name: name || null, message, created: isInt(r.created) ? r.created : 0})
    }
    return out.sort((a, b) => b.created - a.created).slice(0, MAX_ENTRIES)
}

// only https and mailto links may be shown as channels: nothing else (javascript:, data:, relative, garbage)
export function isSafeHref(href) {
    if (typeof href !== 'string' || !href.trim()) return false
    try {
        const u = new URL(href.trim())
        return u.protocol === 'https:' || u.protocol === 'mailto:'
    } catch (e) {
        return false
    }
}

const localized = (v) => {
    if (typeof v === 'string') return v.trim() !== ''
    return !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every((k) => ['en', 'zh'].includes(k)) && Object.values(v).some((x) => typeof x === 'string' && x.trim() !== '')
}

// the editable channel list: invalid entries are skipped and reported, never shown
export function normalizeChannels(list) {
    if (!Array.isArray(list)) return {items: [], errors: ['channels must be an array']}
    const items = [], errors = [], seen = new Set()
    list.forEach((c, i) => {
        const where = `#${i}`
        if (!c || typeof c !== 'object') return errors.push(`${where}: not an object`)
        if (typeof c.id !== 'string' || !ID_PATTERN.test(c.id) || seen.has(c.id)) return errors.push(`${where}: id must be a unique slug`)
        if (!localized(c.label)) return errors.push(`${where}: label must be a string or {en, zh}`)
        if (c.description !== undefined && !localized(c.description)) return errors.push(`${where}: description must be a string or {en, zh}`)
        if (!isSafeHref(c.href)) return errors.push(`${where}: href must be https:// or mailto:`)
        seen.add(c.id)
        items.push({id: c.id, label: c.label, description: c.description ?? null, href: c.href.trim()})
    })
    return {items, errors}
}

export const normalizeStatus = (raw) => (STATUSES.includes(raw) ? raw : 'building')
