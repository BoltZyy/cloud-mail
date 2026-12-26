import {useUiStore} from '@/store/ui.js'
import {saveThemePref} from '@/utils/theme-pref.js'

// Same mechanism as components/theme-selector:
// - the choice is stored under localStorage key 'theme-pref' (dark is the default when nothing was chosen)
// - index.html reads that key before mount and sets the 'dark' class on <html>, so a refresh keeps the theme
// - theme-color values below mirror index.html, so the browser bar matches what a refresh would give
export function useTheme() {
    const uiStore = useUiStore()

    function toggleTheme() {
        const next = !uiStore.dark
        document.documentElement.classList.toggle('dark', next)
        const isMobile = !window.matchMedia('(pointer: fine) and (hover: hover)').matches
        document.getElementById('theme-color-meta')?.setAttribute(
            'content',
            next ? (isMobile ? '#090c0e' : '#050607') : (isMobile ? '#f2f6f8' : '#edf2f5')
        )
        uiStore.dark = next
        saveThemePref(window.localStorage, next)
    }

    return {uiStore, toggleTheme}
}
