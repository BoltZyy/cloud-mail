// Interface language (pure). Only English and Indonesian ship; English is the fallback.
export const LANGS = ['en', 'id']

// stored: the saved choice ('' on a first visit); browser: navigator.language.
// A saved value we no longer ship (the old 'zh') becomes English.
export function resolveLang(stored, browser) {
    if (LANGS.includes(stored)) return stored
    if (stored) return 'en'
    return String(browser || '').toLowerCase().split('-')[0] === 'id' ? 'id' : 'en'
}
