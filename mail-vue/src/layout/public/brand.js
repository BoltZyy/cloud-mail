// Brand name shown on the public pages. It follows the website title the admin sets in System Settings
// (settingStore.settings.title, loaded by init() before the app mounts) and falls back to the product name
// when that is missing or blank.
export const DEFAULT_BRAND = 'Cloud Mail'

// zero-width characters would make a "blank" title look non-empty
const INVISIBLE = /[\u200B-\u200D\u2060\uFEFF]/g

export function resolveBrandName(title) {
    if (typeof title !== 'string') return DEFAULT_BRAND
    const cleaned = title.replace(INVISIBLE, '').trim()
    return cleaned || DEFAULT_BRAND
}
