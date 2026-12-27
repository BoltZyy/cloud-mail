// Pure logic for the Announcements page, the bell and the homepage summary (no Vue, no DOM: tested in plain Node).
// Dates are plain "YYYY-MM-DD" strings read as UTC days, so "today" and "30 days" mean the same thing in every time zone.
export const CATEGORIES = ['release', 'update', 'maintenance', 'notice']
export const FILTERS = ['all', ...CATEGORIES]
export const NEW_WINDOW_DAYS = 30
export const MAX_READ_IDS = 500
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_MS = 86400000

// ms of the UTC midnight of a real calendar date, otherwise null ("2026-02-31" is not a date)
export function parseDay(value) {
    const m = DATE_PATTERN.exec(typeof value === 'string' ? value : '')
    if (!m) return null
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
    const ms = Date.UTC(y, mo - 1, d)
    const back = new Date(ms)
    return back.getUTCFullYear() === y && back.getUTCMonth() === mo - 1 && back.getUTCDate() === d ? ms : null
}

export const startOfDay = (now) => Math.floor(now / DAY_MS) * DAY_MS

const isFilled = (v) => typeof v === 'string' && v.trim() !== ''

// a text is either a plain string or { en, zh } with at least one non-empty language
export function isLocalized(value) {
    if (isFilled(value)) return true
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false
    const keys = Object.keys(value)
    return keys.length > 0 && keys.every((k) => (k === 'en' || k === 'zh') && typeof value[k] === 'string') && keys.some((k) => isFilled(value[k]))
}

// the text for a language; falls back to English, then to whatever exists
export function pickText(value, lang) {
    if (typeof value === 'string') return value
    if (value && typeof value === 'object') {
        for (const k of [lang === 'zh' ? 'zh' : 'en', 'en', 'zh']) if (isFilled(value[k])) return value[k]
    }
    return ''
}

const allTexts = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? [value.en, value.zh].filter(isFilled) : [])

// Validates the editable data file. Invalid entries are dropped (and reported), so one typo never breaks the page.
export function normalizeAnnouncements(list) {
    if (!Array.isArray(list)) return {items: [], errors: ['announcements must be an array']}
    const items = [], errors = [], seen = new Set()
    list.forEach((raw, i) => {
        const where = `#${i}${raw && raw.id ? ` (${raw.id})` : ''}`
        const bad = (msg) => { errors.push(`${where}: ${msg}`) }
        if (!raw || typeof raw !== 'object') return bad('not an object')
        if (typeof raw.id !== 'string' || !ID_PATTERN.test(raw.id)) return bad('id must be lowercase letters, digits and dashes (max 64), starting with a letter or digit')
        if (seen.has(raw.id)) return bad('duplicate id')
        const dateMs = parseDay(raw.date)
        if (dateMs === null) return bad('date must be a real YYYY-MM-DD date')
        if (!CATEGORIES.includes(raw.category)) return bad(`category must be one of ${CATEGORIES.join(', ')}`)
        for (const field of ['title', 'summary', 'content']) {
            if (!isLocalized(raw[field])) return bad(`${field} must be a non-empty string or { en, zh }`)
        }
        if (raw.pinned !== undefined && typeof raw.pinned !== 'boolean') return bad('pinned must be true or false')
        seen.add(raw.id)
        items.push({id: raw.id, title: raw.title, summary: raw.summary, content: raw.content, category: raw.category, date: raw.date, dateMs, pinned: raw.pinned === true})
    })
    return {items, errors}
}

// an announcement dated in the future is not shown yet (schedule a post by writing its date)
export const publishedOnly = (items, now) => items.filter((it) => it.dateMs <= startOfDay(now))

export function sortAnnouncements(items) {
    return [...items].sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || (b.dateMs - a.dateMs) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}

export const ageInDays = (item, now) => Math.floor((startOfDay(now) - item.dateMs) / DAY_MS)

// "New" = not read yet AND published less than 30 days ago (so a first-time visitor is not shown a wall of old "New" items)
export function isNew(item, readSet, now, days = NEW_WINDOW_DAYS) {
    if (readSet.has(item.id)) return false
    const age = ageInDays(item, now)
    return age >= 0 && age < days
}

export const newCount = (items, readSet, now) => items.filter((it) => isNew(it, readSet, now)).length

// every word of the query must appear in the title, summary, content or category (either language)
export function matchesQuery(item, query) {
    const words = String(query || '').normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return true
    const hay = [...allTexts(item.title), ...allTexts(item.summary), ...allTexts(item.content), item.category].join('\n').normalize('NFKC').toLowerCase()
    return words.every((w) => hay.includes(w))
}

export function filterAnnouncements(items, {category = 'all', query = ''} = {}) {
    return items.filter((it) => (category === 'all' || it.category === category) && matchesQuery(it, query))
}

export function categoryCounts(items) {
    const out = {all: items.length}
    for (const c of CATEGORIES) out[c] = items.filter((it) => it.category === c).length
    return out
}

export const normalizeFilter = (raw) => (FILTERS.includes(raw) ? raw : 'all')

// ---- read state (a list of ids; stored by use-announcements.js)
export function parseReadIds(raw) {
    if (!Array.isArray(raw)) return []
    const seen = new Set(), out = []
    for (const id of raw) {
        if (typeof id === 'string' && ID_PATTERN.test(id) && !seen.has(id)) { seen.add(id); out.push(id) }
    }
    return out.slice(-MAX_READ_IDS)
}

export function addReadId(ids, id) {
    if (typeof id !== 'string' || !ID_PATTERN.test(id) || ids.includes(id)) return ids
    return [...ids, id].slice(-MAX_READ_IDS)
}

// forget ids that no longer exist in the data file, so the stored list cannot grow forever
export const pruneReadIds = (ids, validIds) => { const ok = new Set(validIds); return ids.filter((id) => ok.has(id)) }

// ---- presentation helpers
export function formatDay(dateStr, lang) {
    const ms = parseDay(dateStr)
    if (ms === null) return String(dateStr || '')
    try {
        return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-GB', {dateStyle: 'medium', timeZone: 'UTC'}).format(new Date(ms))
    } catch (e) {
        return dateStr
    }
}

export const paragraphs = (text) => String(text || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)

// "#some-id" -> "some-id" when it names a shown announcement
export function idFromHash(hash, items) {
    if (typeof hash !== 'string' || !hash.startsWith('#')) return null
    let id = hash.slice(1)
    try { id = decodeURIComponent(id) } catch (e) { return null }
    return ID_PATTERN.test(id) && items.some((it) => it.id === id) ? id : null
}
