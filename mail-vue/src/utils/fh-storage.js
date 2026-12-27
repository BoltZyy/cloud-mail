// Tiny helper for the small, browser-only things the homepage remembers (read announcements, the last filter, ...).
// Plain localStorage on purpose, never Pinia: this data is per browser, not per account, and must not follow a session.
// Every key must start with "fh-", so it can never collide with (or be wiped together with) app keys such as token, email or writer.
export const FH_PREFIX = 'fh-'

function assertKey(key) {
    if (typeof key !== 'string' || !key.startsWith(FH_PREFIX) || key.length === FH_PREFIX.length) {
        throw new Error(`fh storage keys must start with "${FH_PREFIX}": ${String(key)}`)
    }
}

// `storage` is a localStorage-like object, or null. When it is missing or refuses a write (private mode, full quota)
// the value is kept in memory, so the page still works for this visit, just not across visits.
export function createFhStorage(storage) {
    const memory = new Map()

    function get(key, fallback = null) {
        assertKey(key)
        let raw = null
        try {
            raw = storage ? storage.getItem(key) : null
        } catch (e) {
            raw = null
        }
        if (raw === null || raw === undefined) raw = memory.has(key) ? memory.get(key) : null
        if (raw === null) return fallback
        try {
            return JSON.parse(raw)
        } catch (e) {
            return fallback
        }
    }

    // true when the value really reached the browser storage
    function set(key, value) {
        assertKey(key)
        let raw
        try {
            raw = JSON.stringify(value)
        } catch (e) {
            return false
        }
        if (raw === undefined) return false
        try {
            if (!storage) throw new Error('no storage')
            storage.setItem(key, raw)
            memory.delete(key)
            return true
        } catch (e) {
            memory.set(key, raw)
            return false
        }
    }

    function remove(key) {
        assertKey(key)
        memory.delete(key)
        try {
            if (storage) storage.removeItem(key)
        } catch (e) { /* nothing to do */ }
    }

    return {get, set, remove}
}

export function browserStorage() {
    try {
        return window.localStorage
    } catch (e) {
        return null
    }
}

export const fhStorage = createFhStorage(browserStorage())
