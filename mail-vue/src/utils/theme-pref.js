// Theme preference (pure; the storage is passed in). Dark is the default: only an explicit choice is stored.
// index.html runs the same rule before the first paint (test18 executes that script against these helpers).
export const THEME_PREF_KEY = 'theme-pref'

// null (nothing chosen) and anything unrecognised mean dark; only an explicit 'light' gives the light theme.
export const resolveDark = (pref) => pref !== 'light'

export function readThemePref(storage) {
    try {
        const v = storage && storage.getItem(THEME_PREF_KEY)
        return v === 'dark' || v === 'light' ? v : null
    } catch (e) {
        return null
    }
}

export function saveThemePref(storage, dark) {
    try {
        if (!storage) return false
        storage.setItem(THEME_PREF_KEY, dark ? 'dark' : 'light')
        return true
    } catch (e) {
        return false
    }
}
