// Pure state machine for switching accounts. No Vue / Pinia / DOM; nothing imports it yet (wired in a later stage).
//
// transition(state, event) -> {state, effects}. The machine never performs side effects itself: it returns effect
// descriptors that the caller executes and then reports back with the next event. A no-op returns the SAME state object.
//
// Flow (approved design): requestClose() the composer (draft confirmation) -> COMMIT (write the active token, clear
// per-account caches, tell other tabs) -> RELOAD the page (a full reload resets Pinia, Dexie, WebSocket and Element Plus).
// If COMMIT fails the caller must ROLLBACK to the previous account. Other tabs that find out they are stale show a banner
// (STALE phase) instead of reloading under the user, and hold the reload while a composer is open.
import {normalizeEmail} from './accounts.js'

export const PHASE = Object.freeze({
    IDLE: 'idle',
    CONFIRMING: 'confirming', // waiting for the composer to close (draft confirmation)
    COMMITTING: 'committing', // caller is writing the new active account
    RELOADING: 'reloading', // terminal: the page is about to reload
    STALE: 'stale', // another tab switched/signed out: this tab must reload before doing anything
})

export const EFFECT = Object.freeze({
    CLOSE_COMPOSER: 'CLOSE_COMPOSER',
    COMMIT: 'COMMIT',
    ROLLBACK: 'ROLLBACK',
    RELOAD: 'RELOAD',
    OPEN_LOGIN: 'OPEN_LOGIN',
    SHOW_STALE_BANNER: 'SHOW_STALE_BANNER',
    REJECT: 'REJECT',
    NOOP: 'NOOP',
})

export const initialSwitchState = () => ({phase: PHASE.IDLE, target: null, from: null, error: null, holdReload: false, closing: false})

// Consistency check for a tab that was loaded with `loadedEmail`. Run it on the `storage` event, on visibilitychange,
// on focus and on pageshow (bfcache), against what localStorage says now.
export function evaluateConsistency({loadedEmail, storedActiveEmail, hasStoredToken} = {}) {
    const loaded = normalizeEmail(loadedEmail)
    if (!loaded) return {stale: false, reason: null}
    if (!hasStoredToken) return {stale: true, reason: 'signed_out'}
    const stored = normalizeEmail(storedActiveEmail)
    if (stored && stored !== loaded) return {stale: true, reason: 'switched'}
    return {stale: false, reason: null}
}

const out = (state, ...effects) => ({state, effects})
const noop = (state, reason) => out(state, {type: EFFECT.NOOP, reason})

export function transition(state, event) {
    const s = state && typeof state === 'object' && state.phase ? state : initialSwitchState()
    const e = event && typeof event === 'object' ? event : {}

    switch (s.phase) {
        case PHASE.RELOADING:
            return noop(s, 'reloading')

        case PHASE.IDLE:
            if (e.type === 'request') {
                const target = normalizeEmail(e.target)
                const from = normalizeEmail(e.from)
                if (!target || !e.targetExists) return out(s, {type: EFFECT.REJECT, reason: 'not_found'})
                if (target === from) return out(s, {type: EFFECT.REJECT, reason: 'same_account'})
                if (e.targetNeedsLogin) return out(s, {type: EFFECT.OPEN_LOGIN, email: target})
                if (e.composerOpen) {
                    return out({...s, phase: PHASE.CONFIRMING, target, from, error: null}, {type: EFFECT.CLOSE_COMPOSER})
                }
                return out({...s, phase: PHASE.COMMITTING, target, from, error: null}, {type: EFFECT.COMMIT, target, from})
            }
            if (e.type === 'stale_detected') {
                const holdReload = !!e.composerOpen
                return out({...s, phase: PHASE.STALE, holdReload, closing: false}, {type: EFFECT.SHOW_STALE_BANNER, holdReload, reason: e.reason || null})
            }
            return noop(s, 'ignored')

        case PHASE.CONFIRMING:
            if (e.type === 'composer_closed') {
                return out({...s, phase: PHASE.COMMITTING}, {type: EFFECT.COMMIT, target: s.target, from: s.from})
            }
            if (e.type === 'composer_kept') {
                return out({...s, phase: PHASE.IDLE, target: null, from: null}, {type: EFFECT.NOOP, reason: 'cancelled'})
            }
            if (e.type === 'stale_detected') {
                return out({...s, phase: PHASE.STALE, target: null, from: null, holdReload: true, closing: false}, {type: EFFECT.SHOW_STALE_BANNER, holdReload: true, reason: e.reason || null})
            }
            return noop(s, e.type === 'request' ? 'busy' : 'ignored')

        case PHASE.COMMITTING:
            if (e.type === 'committed') return out({...s, phase: PHASE.RELOADING}, {type: EFFECT.RELOAD})
            if (e.type === 'commit_failed') {
                const error = typeof e.error === 'string' ? e.error : 'commit_failed'
                return out({...s, phase: PHASE.IDLE, target: null, error}, {type: EFFECT.ROLLBACK, from: s.from, error})
            }
            return noop(s, e.type === 'request' ? 'busy' : 'ignored')

        case PHASE.STALE:
            if (e.type === 'acknowledge_stale') {
                if (e.composerOpen) {
                    return out({...s, holdReload: true, closing: true}, {type: EFFECT.CLOSE_COMPOSER})
                }
                return out({...s, phase: PHASE.RELOADING}, {type: EFFECT.RELOAD})
            }
            if (e.type === 'composer_closed' && s.closing) return out({...s, phase: PHASE.RELOADING}, {type: EFFECT.RELOAD})
            if (e.type === 'composer_kept' && s.closing) return out({...s, closing: false}, {type: EFFECT.NOOP, reason: 'reload_held'})
            if (e.type === 'request') return out(s, {type: EFFECT.REJECT, reason: 'stale'})
            return noop(s, 'ignored')

        default:
            return noop(s, 'ignored')
    }
}
