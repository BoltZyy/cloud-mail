// Pure logic for the category dropdowns, Fun Meters and Duo Meter (no Vue, no DOM, no storage).
// Random sources are passed in (rng: () => [0, 1)).

// ---------- categories: at least one stays open
export const KEY_PLAY_OPEN = 'fh-play-open'
export const CATEGORIES = ['quick', 'activities', 'fun', 'ideas']
export const DEFAULT_OPEN = ['quick']

export function parseOpen(raw) {
    const list = Array.isArray(raw) ? CATEGORIES.filter((id) => raw.includes(id)) : []
    return list.length ? list : [...DEFAULT_OPEN]
}

export function toggleCategory(open, id) {
    if (!CATEGORIES.includes(id)) return open
    if (!open.includes(id)) return CATEGORIES.filter((c) => c === id || open.includes(c))
    return open.length > 1 ? open.filter((c) => c !== id) : open
}

// ---------- meters: entertainment only, never stored
export const METERS = {
    rizz: {min: 0, max: 100, unit: '%'},
    gay: {min: 0, max: 100, unit: '%'},
    iq: {min: 60, max: 160, unit: ''},
}

// a whole number in [min, max]; a reroll never repeats the previous value, so the change is always visible
export function rollValue(rng, min, max, previous = null) {
    const repeat = Number.isInteger(previous) && previous >= min && previous <= max
    const value = min + Math.floor(rng() * (max - min + (repeat ? 0 : 1)))
    return repeat && value >= previous ? value + 1 : value
}

export function rollMeter(id, rng, previous = null) {
    const m = METERS[id]
    return m ? rollValue(rng, m.min, m.max, previous) : null
}

export function trend(previous, next) {
    if (previous === null || next === previous) return null
    return next > previous ? 'up' : 'down'
}

// ---------- duo meter: the first score comes from the two names, rerolls are random; nothing is stored
export const MAX_NAME = 24

export const cleanName = (raw) => String(raw ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim()
    .replace(/^@+/, '').toLowerCase().slice(0, MAX_NAME)

// FNV-1a; the two names are sorted, so the order of typing does not matter
export function pairScore(a, b) {
    const text = JSON.stringify([cleanName(a), cleanName(b)].sort())
    let h = 2166136261
    for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0
    return h % 101
}

export const startDuo = (a, b) => (cleanName(a) && cleanName(b) ? {score: pairScore(a, b)} : {error: 'empty'})
export const rerollDuo = (rng, previous) => rollValue(rng, 0, 100, previous)
