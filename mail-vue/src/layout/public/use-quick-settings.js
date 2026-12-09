import {ref} from 'vue'
import {createQuickSettingsState} from '@/layout/public/quick-settings-logic.js'

// One shared sheet for the whole public layout (top bar button, dock button, and later the Lite Mode hint).
const state = createQuickSettingsState()
const open = ref(false)

export function useQuickSettings() {
    function toggle(el) {
        const result = state.toggle(el)
        open.value = state.isOpen
        return result
    }

    function openFrom(el) {
        state.open(el)
        open.value = true
    }

    // restoreFocus: give focus back to the button that opened the sheet (keyboard / Esc / close button)
    function close({restoreFocus = true} = {}) {
        const trigger = state.close()
        open.value = false
        if (restoreFocus && trigger && typeof trigger.focus === 'function') trigger.focus()
    }

    return {open, toggle, openFrom, close}
}
