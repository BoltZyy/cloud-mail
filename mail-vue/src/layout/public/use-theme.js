import {useUiStore} from '@/store/ui.js'

// Same mechanism as components/theme-selector:
// - uiStore.dark is persisted by pinia (store id 'ui' -> localStorage key 'ui', pick: ['accountShow','dark'])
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
            next ? (isMobile ? '#141414' : '#000000') : (isMobile ? '#FFFFFF' : '#F1F1F1')
        )
        uiStore.dark = next
    }

    return {uiStore, toggleTheme}
}
