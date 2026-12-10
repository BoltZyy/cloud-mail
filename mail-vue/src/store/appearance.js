import {defineStore} from 'pinia'
import {
    PRESETS,
    STATE_VERSION,
    applyAppearance,
    migrateState,
    normalizeGlass,
    prefersReducedTransparency,
} from '@/layout/public/appearance.js'

// Persisted to localStorage under the key 'appearance' (store id), like the 'ui' store.
// The index.html script reads the same key before first paint.
export const useAppearanceStore = defineStore('appearance', {
    state: () => ({
        // 0 = not migrated yet; sanitize() brings restored/old state to STATE_VERSION
        version: 0,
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
            this.version = STATE_VERSION
            this.glass = normalizeGlass({...PRESETS.default, preset: 'default'})
            this.reduceTransparency = prefersReducedTransparency()
        },
        // Migrates old saved state and repairs anything odd that was restored from localStorage.
        sanitize() {
            const next = migrateState(this.$state)
            this.version = next.version
            this.glass = next.glass
            this.reduceTransparency = next.reduceTransparency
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
