// Pure appearance logic (no Vue/pinia imports) so it can run before the app mounts.
// Tokens live in appearance.css; the store in @/store/appearance.js persists the state.

export const GLASS_RANGES = {
    blur: {min: 0, max: 40, step: 1, unit: 'px'},
    opacity: {min: 0.3, max: 1, step: 0.01},
    tint: {min: 0, max: 1, step: 0.01},
    border: {min: 0, max: 0.4, step: 0.01},
    shadow: {min: 0, max: 3, step: 0.1},
}

// Keep PRESETS.default identical to the values in appearance.css (:root).
export const PRESETS = {
    default: {blur: 24, opacity: 0.62, tint: 0.08, border: 0.12, shadow: 1},
    clear: {blur: 14, opacity: 0.5, tint: 0, border: 0.18, shadow: 0.8},
    frosted: {blur: 28, opacity: 0.78, tint: 0.12, border: 0.1, shadow: 0.8},
    minimal: {blur: 0, opacity: 0.95, tint: 0, border: 0.06, shadow: 0},
}

// Bump when preset numbers are retuned. State saved with an older version has its named preset
// re-resolved to the current numbers (a 'custom' preset keeps the user's own numbers).
// The script in index.html checks the same number before applying stored glass values.
export const STATE_VERSION = 2

export const PRESET_NAMES = [...Object.keys(PRESETS), 'custom']

// With (almost) no blur there is nothing to soften what sits behind the surface,
// so keep it close to solid for readability and contrast.
export const NO_BLUR_MAX = 2
export const NO_BLUR_MIN_OPACITY = 0.92

// ---- helpers for the Settings > Appearance panel ----
export const GLASS_FIELDS = [
    {key: 'blur', label: 'glassBlur'},
    {key: 'opacity', label: 'glassOpacity'},
    {key: 'tint', label: 'glassTint'},
    {key: 'border', label: 'glassBorder'},
    {key: 'shadow', label: 'glassShadow'},
]

// i18n keys (src/i18n) for the preset names and short descriptions
export const PRESET_LABEL_KEYS = {
    default: 'presetDefault',
    clear: 'presetClear',
    frosted: 'presetFrosted',
    minimal: 'presetMinimal',
    custom: 'presetCustom',
}
export const PRESET_DESC_KEYS = {
    default: 'presetDefaultDesc',
    clear: 'presetClearDesc',
    frosted: 'presetFrostedDesc',
    minimal: 'presetMinimalDesc',
}

export function formatGlassValue(key, value) {
    if (key === 'blur') return `${value}px`
    if (key === 'opacity' || key === 'tint') return `${Math.round(value * 100)}%`
    if (key === 'border') return `${Math.round((value / GLASS_RANGES.border.max) * 100)}%`
    return Number(value).toFixed(1)
}

// With (almost) no blur the opacity slider cannot go below the readability floor.
export function sliderMin(key, glass) {
    if (key === 'opacity' && glass && glass.blur <= NO_BLUR_MAX) return NO_BLUR_MIN_OPACITY
    return GLASS_RANGES[key].min
}

const CSS_VARS = {
    blur: ['--glass-blur', v => `${v}px`],
    opacity: ['--glass-opacity', v => `${v}`],
    tint: ['--glass-tint', v => `${v}`],
    border: ['--glass-border', v => `${v}`],
    shadow: ['--glass-shadow', v => `${v}`],
}

function clamp(value, {min, max, step}, fallback) {
    // Only real numbers are accepted (not null, '', booleans or strings), same as the index.html script.
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
    const clamped = Math.min(max, Math.max(min, value))
    const decimals = (String(step).split('.')[1] || '').length
    return Number(clamped.toFixed(decimals))
}

export function normalizeGlass(glass) {
    const input = glass && typeof glass === 'object' ? glass : {}
    const out = {}
    for (const key of Object.keys(GLASS_RANGES)) {
        out[key] = clamp(input[key], GLASS_RANGES[key], PRESETS.default[key])
    }
    if (out.blur <= NO_BLUR_MAX) {
        out.opacity = Math.max(out.opacity, NO_BLUR_MIN_OPACITY)
    }
    out.preset = PRESET_NAMES.includes(input.preset) ? input.preset : 'default'
    return out
}

// Brings any stored appearance state up to the current version. Always returns a complete, valid state.
export function migrateState(saved) {
    const input = saved && typeof saved === 'object' ? saved : {}
    const stored = input.glass && typeof input.glass === 'object' ? input.glass : {}
    let glass
    if (input.version === STATE_VERSION || !PRESETS[stored.preset]) {
        glass = normalizeGlass(stored)
    } else {
        glass = normalizeGlass({...PRESETS[stored.preset], preset: stored.preset})
    }
    return {
        version: STATE_VERSION,
        glass,
        reduceTransparency: typeof input.reduceTransparency === 'boolean'
            ? input.reduceTransparency
            : prefersReducedTransparency(),
    }
}

export function prefersReducedTransparency() {
    return typeof window !== 'undefined'
        && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-transparency: reduce)').matches
}

// Writes the state to <html>: inline custom properties + one data attribute.
// It never touches the class attribute, so it cannot clash with the dark-mode class.
export function applyAppearance(root, state) {
    const glass = normalizeGlass(state && state.glass)
    for (const key of Object.keys(CSS_VARS)) {
        const [name, format] = CSS_VARS[key]
        root.style.setProperty(name, format(glass[key]))
    }
    // blur this small is invisible, so skip the backdrop filter altogether (see appearance.css)
    if (glass.blur <= NO_BLUR_MAX) {
        root.setAttribute('data-glass-filter', 'off')
    } else {
        root.removeAttribute('data-glass-filter')
    }
    if (state && state.reduceTransparency) {
        root.setAttribute('data-reduce-transparency', 'true')
    } else {
        root.removeAttribute('data-reduce-transparency')
    }
}
