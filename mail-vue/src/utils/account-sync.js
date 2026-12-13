// Cross-tab signalling for the Multi-Account Switcher. No Vue; the browser objects are injected via `env`
// ({win, doc, BroadcastChannel}) so it can be tested with fakes.
//
// Two independent paths tell a tab that the account list / active account may have changed:
//   1) BroadcastChannel messages from other tabs (fast path; messages carry only a `kind`, never an email or a token)
//   2) the `storage` event on the `token` / `accounts` keys, plus focus / visibilitychange / pageshow(bfcache) re-checks
//      (works without BroadcastChannel and also catches changes made while the tab was in the background)
// The tab never reloads by itself; it only asks `onCheck` (consistency check) or `onList` (refresh the list).

export const CHANNEL_NAME = 'cloud-mail-accounts'
export const MESSAGE_KINDS = Object.freeze(['switched', 'signed_out', 'list'])
export const WATCHED_STORAGE_KEYS = Object.freeze(['token', 'accounts'])

export function createTabId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// Validates untrusted channel data; returns a clean message or null.
export function parseMessage(data) {
    if (!data || typeof data !== 'object') return null
    if (data.type !== 'accounts-changed' || !MESSAGE_KINDS.includes(data.kind)) return null
    if (typeof data.by !== 'string' || !data.by) return null
    return {kind: data.kind, by: data.by}
}

export function createAccountSync({env = {}, tabId, onCheck, onList, channelName = CHANNEL_NAME} = {}) {
    const {win, doc} = env
    let channel = null
    let started = false

    const check = (source) => { try { onCheck && onCheck(source) } catch (e) { /* a failing handler must not break the listener */ } }
    const onMessage = (ev) => {
        const m = parseMessage(ev && ev.data)
        if (!m || m.by === tabId) return
        if (m.kind === 'list') { try { onList && onList(m) } catch (e) { /* ignore */ } } else check('message')
    }
    const onStorage = (e) => {
        if (e && e.key != null && !WATCHED_STORAGE_KEYS.includes(e.key)) return
        check('storage')
    }
    const onFocus = () => check('focus')
    const onPageShow = (e) => { if (e && e.persisted) check('pageshow') }
    const onVisibility = () => { if (doc && doc.visibilityState === 'visible') check('visible') }

    function start() {
        if (started) return
        started = true
        if (env.BroadcastChannel) {
            try {
                channel = new env.BroadcastChannel(channelName)
                channel.onmessage = onMessage
            } catch (e) {
                channel = null
            }
        }
        if (win) {
            win.addEventListener('storage', onStorage)
            win.addEventListener('focus', onFocus)
            win.addEventListener('pageshow', onPageShow)
        }
        if (doc) doc.addEventListener('visibilitychange', onVisibility)
    }

    function stop() {
        if (!started) return
        started = false
        if (win) {
            win.removeEventListener('storage', onStorage)
            win.removeEventListener('focus', onFocus)
            win.removeEventListener('pageshow', onPageShow)
        }
        if (doc) doc.removeEventListener('visibilitychange', onVisibility)
        if (channel) {
            try { channel.onmessage = null; channel.close() } catch (e) { /* ignore */ }
            channel = null
        }
    }

    // Only the kind travels; never put an email or a token here.
    function post({kind} = {}) {
        if (!channel || !MESSAGE_KINDS.includes(kind)) return false
        try {
            channel.postMessage({v: 1, type: 'accounts-changed', by: tabId, kind})
            return true
        } catch (e) {
            return false
        }
    }

    return {start, stop, post}
}
