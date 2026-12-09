import {computed, onBeforeUnmount, onMounted, ref} from 'vue'
import {createKeyboardTracker} from '@/layout/public/keyboard-tracker.js'

// One shared tracker for the whole public layout: listeners are installed when the first component needs the
// signal and removed when the last one goes away.
const open = ref(false)
let users = 0
let tracker = null
let handlers = null

function install() {
    tracker = createKeyboardTracker({
        getActiveElement: () => document.activeElement,
        getViewport: () => {
            const vv = window.visualViewport
            return vv ? {innerHeight: window.innerHeight, viewportHeight: vv.height, scale: vv.scale} : null
        },
        setTimer: (fn, ms) => setTimeout(fn, ms),
        clearTimer: handle => clearTimeout(handle),
        onChange: value => {
            open.value = value
        },
    })
    handlers = {
        focusin: e => tracker.focusIn(e.target),
        focusout: () => tracker.focusOut(),
        viewport: () => tracker.viewport(),
    }
    document.addEventListener('focusin', handlers.focusin)
    document.addEventListener('focusout', handlers.focusout)
    if (window.visualViewport) window.visualViewport.addEventListener('resize', handlers.viewport)
}

function uninstall() {
    document.removeEventListener('focusin', handlers.focusin)
    document.removeEventListener('focusout', handlers.focusout)
    if (window.visualViewport) window.visualViewport.removeEventListener('resize', handlers.viewport)
    tracker.destroy()
    tracker = null
    handlers = null
    open.value = false
}

export function useKeyboardOpen() {
    onMounted(() => {
        if (users++ === 0) install()
    })
    onBeforeUnmount(() => {
        if (--users === 0) uninstall()
    })
    return computed(() => open.value)
}
