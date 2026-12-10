import {isKeyboardOpen, isTextField} from '@/layout/public/nav-logic.js'

// Tracks "is the on-screen keyboard (probably) open?" for the floating UI. This is the logic that used to live
// inside navbar.vue, moved here unchanged so the dock, the Quick Settings sheet and the Lite Mode hint all follow the
// same signal. A text field having focus, or the visual viewport shrinking a lot, both count as "open".
//
// env: {getActiveElement(), getViewport() -> {innerHeight, viewportHeight, scale} | null,
//       setTimer(fn, ms), clearTimer(handle), onChange(open)}
export function createKeyboardTracker(env) {
    let fieldFocused = false
    let viewportShrunk = false
    let focusTimer = null

    const emit = () => env.onChange(fieldFocused || viewportShrunk)

    function clearFocusTimer() {
        if (focusTimer !== null) env.clearTimer(focusTimer)
        focusTimer = null
    }

    return {
        focusIn(target) {
            clearFocusTimer()
            fieldFocused = isTextField(target)
            emit()
        },
        // focus may just be moving to another field, so decide after a short delay
        focusOut() {
            clearFocusTimer()
            focusTimer = env.setTimer(() => {
                focusTimer = null
                fieldFocused = isTextField(env.getActiveElement())
                emit()
            }, 80)
        },
        viewport() {
            const vv = env.getViewport()
            if (!vv) return
            viewportShrunk = isKeyboardOpen(vv)
            emit()
        },
        get open() {
            return fieldFocused || viewportShrunk
        },
        destroy() {
            clearFocusTimer()
        },
    }
}
