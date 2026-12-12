import {getActivePinia} from 'pinia'
import {clearAccountCache} from '@/utils/session-cleanup.js'

// Thin glue: wipes the account-scoped caches (see session-cleanup.js) from the live Pinia state and localStorage.
// It reads `pinia.state.value` instead of importing the stores, so it never instantiates a store
// and never pulls the email store (and DOMPurify) into the entry chunk.
// Also meant to be called by a future account-switch flow.
export function clearSessionCache() {
    let storage = null
    try {
        storage = typeof localStorage === 'undefined' ? null : localStorage
    } catch (e) {
        storage = null
    }
    let state = null
    try {
        const pinia = getActivePinia()
        state = pinia ? pinia.state.value : null
    } catch (e) {
        state = null
    }
    return clearAccountCache({state, storage})
}
