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
    default: {blur: 20, opacity: 0.75, tint: 0.1, border: 0.1, shadow: 1},
    clear: {blur: 12, opacity: 0.55, tint: 0, border: 0.16, shadow: 0.5},
    frosted: {blur: 28, opacity: 0.85, tint: 0.15, border: 0.08, shadow: 0.5},
    minimal: {blur: 0, opacity: 0.95, tint: 0, border: 0.06, shadow: 0},
}

export const PRESET_NAMES = [...Object.keys(PRESETS), 'custom']

// With (almost) no blur there is nothing to soften what sits behind the surface,
// so keep it close to solid for readability and contrast.
export const NO_BLUR_MAX = 2
export const NO_BLUR_MIN_OPACITY = 0.92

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
    if (state && state.reduceTransparency) {
        root.setAttribute('data-reduce-transparency', 'true')
    } else {
        root.removeAttribute('data-reduce-transparency')
    }
}
