// Pure helpers (no Vue / Pinia / DOM imports) that wipe per-account cached data when a session ends.
//
// Two stores persist data that belongs to the signed-in account, but the persisted keys are global
// per browser (not tied to an account), so they must not survive a logout / account switch:
//   - store 'email'  -> persists `contentData` (the last opened email, including its body)
//   - store 'writer' -> persists `sendRecipientRecord` (recipients the user wrote to)
// The pinia-plugin-persistedstate key defaults to the store id, hence the localStorage keys below.
// If another store/field is ever added to a persist `pick` for these stores, test11 fails on purpose.

export const ACCOUNT_CACHE_KEYS = Object.freeze(['email', 'writer'])

// Must equal the initial `contentData` in store/email.js (checked by test11).
export function emptyContentData() {
    return {
        email: null,
        delType: null,
        showStar: true,
        showReply: true,
        showUnread: false,
    }
}

export function isEmptyContentData(contentData) {
    if (!contentData || typeof contentData !== 'object') return false
    const empty = emptyContentData()
    const keys = Object.keys(empty)
    return Object.keys(contentData).length === keys.length && keys.every((k) => contentData[k] === empty[k])
}

// True only when navigation has really landed on the login page without a token, i.e. the session is over.
// `failed` = vue-router's afterEach failure argument (aborted/duplicated navigation must not trigger cleanup).
export function shouldClearOnNavigation({toPath, hasToken, failed} = {}) {
    if (failed || hasToken) return false
    return typeof toPath === 'string' && toPath.startsWith('/login')
}

// `state`   = Pinia root state (`pinia.state.value`), or null when Pinia is not ready.
// `storage` = a Storage-like object with removeItem(), or null.
// Never throws; returns a report so callers/tests can see what happened.
export function clearAccountCache({state, storage} = {}) {
    const report = {storageCleared: [], memoryReset: [], errors: []}

    // 1) persisted copies first, so a reload right after this call cannot bring the data back
    if (storage && typeof storage.removeItem === 'function') {
        for (const key of ACCOUNT_CACHE_KEYS) {
            try {
                storage.removeItem(key)
                report.storageCleared.push(key)
            } catch (e) {
                report.errors.push(`storage:${key}`)
            }
        }
    }

    // 2) in-memory copies (skipped when already empty so nothing is rewritten needlessly)
    try {
        const email = state && state.email
        if (email && !isEmptyContentData(email.contentData)) {
            email.contentData = emptyContentData()
            report.memoryReset.push('email.contentData')
        }
    } catch (e) {
        report.errors.push('memory:email')
    }
    try {
        const writer = state && state.writer
        if (writer && !(Array.isArray(writer.sendRecipientRecord) && writer.sendRecipientRecord.length === 0)) {
            writer.sendRecipientRecord = []
            report.memoryReset.push('writer.sendRecipientRecord')
        }
    } catch (e) {
        report.errors.push('memory:writer')
    }

    return report
}
