// Sidebar logo -> public homepage.

// Let the browser handle Ctrl/Cmd/Shift/Alt-click and non-primary buttons (open in a new tab/window).
export function isPlainLeftClick(e) {
    return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented
}

// Returns a function that leaves the mail app for the homepage.
// If the composer is open it first runs the composer's own close flow (including the "save draft?"
// confirmation) and only navigates when the composer really ended up closed. Dismissing that dialog
// keeps the user where they are. A second click while this is pending is ignored.
export function createGoHome({router, getWriter}) {
    let pending = false
    return async function goHome() {
        if (pending) return false
        pending = true
        try {
            const writer = getWriter()
            if (writer && typeof writer.isOpen === 'function' && writer.isOpen()) {
                const closed = await writer.requestClose()
                if (!closed) return false
            }
            await router.push({name: 'home'})
            return true
        } catch (e) {
            return false
        } finally {
            pending = false
        }
    }
}
