// Tiny decoupling layer so low-level code (axios, composer, settings) can announce that the signed-in session is ending
// without importing the accounts machinery. Reasons: 'unauthorized' (401), 'logout' (user signed out), 'deleted' (account deleted).
// With no listener registered this does nothing, so the old behaviour of every call site is unchanged.
const listeners = new Set()

export function onSessionEnded(handler) {
    if (typeof handler !== 'function') return () => {}
    listeners.add(handler)
    return () => listeners.delete(handler)
}

export function emitSessionEnded(reason) {
    for (const handler of [...listeners]) {
        try {
            handler(reason)
        } catch (e) {
            // a failing listener must never break the logout / 401 flow that announced the event
        }
    }
}

export const sessionEndedListenerCount = () => listeners.size
