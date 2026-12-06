import {defineStore} from 'pinia'
import {
    PRESETS,
    applyAppearance,
    normalizeGlass,
    prefersReducedTransparency,
} from '@/layout/public/appearance.js'

// Persisted to localStorage under the key 'appearance' (store id), like the 'ui' store.
// The index.html script reads the same key before first paint.
export const useAppearanceStore = defineStore('appearance', {
    state: () => ({
        glass: {preset: 'default', ...PRESETS.default},
        reduceTransparency: prefersReducedTransparency(),
    }),
    actions: {
        applyPreset(name) {
            if (!PRESETS[name]) return
            this.glass = normalizeGlass({...PRESETS[name], preset: name})
        },
        setGlass(key, value) {
            this.glass = normalizeGlass({...this.glass, [key]: value, preset: 'custom'})
        },
        setReduceTransparency(value) {
            this.reduceTransparency = !!value
        },
        reset() {
            this.glass = normalizeGlass({...PRESETS.default, preset: 'default'})
            this.reduceTransparency = prefersReducedTransparency()
        },
        // Repairs anything odd that was restored from localStorage.
        sanitize() {
            this.glass = normalizeGlass(this.glass)
            this.reduceTransparency = !!this.reduceTransparency
        },
    },
    persist: true,
})

// Call once after pinia is installed: sanitises restored data, applies it, and keeps <html> in sync.
export function initAppearance() {
    const store = useAppearanceStore()
    store.sanitize()
    applyAppearance(document.documentElement, store.$state)
    store.$subscribe((_mutation, state) => applyAppearance(document.documentElement, state), {flush: 'sync'})
}
