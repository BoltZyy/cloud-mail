// Orchestration for the Multi-Account Switcher. No Vue / Pinia / DOM imports: every side effect goes through `deps`,
// so the whole flow (add, switch, remove, sign out all, 401, stale tabs) is testable in plain Node.
//
// deps = {
//   storage:  {local, session}                       Storage-like objects (see accounts.js)
//   now():    number
//   api:      {login(email, password, captcha) -> {token}, userInfo(token) -> {email, type}, logout(token)}
//             (rejections carry `.code === 401` when the token/credentials were refused)
//   session:  {getToken(), setToken(t), removeToken()}   the existing localStorage `token` key (mirror of the active account)
//   clearCache(): wipes per-account caches (stage 6b)
//   composer: {isOpen(), requestClose() -> Promise<boolean>}
//   navigate: {reload(path|null), toLogin()}
//   broadcast:{post({kind})}                         tell other tabs (kind only, never emails or tokens)
//   loadedEmail(): email of the user this tab was loaded with
//   ui:       {openLogin(email)}                     optional
//   onChange(): optional, called after every state change
// }
import {
    MAX_ACCOUNTS,
    addAccount as addItem,
    clearActive,
    emptyState,
    isValidEmail,
    isValidToken,
    listForDisplay,
    loadAccounts,
    markNeedsLogin,
    needsAdminWarning,
    normalizeEmail,
    pruneStale,
    readStoredActive,
    removeAccount as removeItem,
    saveAccounts,
    sanitizeState,
    setActive,
    signOutAllPlan,
    syncActive,
} from './accounts.js'
import {EFFECT, PHASE, evaluateConsistency, initialSwitchState, transition} from './account-switch.js'

const SWITCH_RELOAD_PATH = '/inbox'

export function createAccountsController(deps) {
    const d = {now: () => Date.now(), storage: {}, ui: {}, ...deps}
    let accounts = emptyState()
    let sw = initialSwitchState()
    let staleReason = null
    let pending = null // an admin account waiting for the user's "remember" confirmation
    let busyOp = false
    let version = 0
    let trackable = false // is the current session represented in the list (pointer can be trusted)?
    let loadedToken = ''
    let reloadPath = SWITCH_RELOAD_PATH
    let result = {ok: true}
    let rollbackSnapshot = null

    const notify = () => {
        version++
        try { d.onChange && d.onChange() } catch (e) { /* UI errors must not break the flow */ }
    }
    const persist = () => saveAccounts(accounts, d.storage).errors
    const safePost = (kind) => { try { d.broadcast && d.broadcast.post({kind}) } catch (e) { /* best effort */ } }
    const currentEmail = () => normalizeEmail(d.loadedEmail ? d.loadedEmail() : '')
    // The account whose token is the global `token` right now (pointer wins over what this tab was loaded with).
    const activeNow = () => accounts.activeEmail || currentEmail()

    // Re-read the persisted lists before every change, so another tab's edits are not overwritten.
    // The stored pointer is kept raw: it may name an account that only lives in another tab's sessionStorage, which
    // sanitizeState() would drop, and persisting that would erase the other tab's pointer.
    function readState() {
        const st = loadAccounts(d.storage).state
        const raw = readStoredActive({local: d.storage.local})
        return raw && st.activeEmail !== raw ? {...st, activeEmail: raw} : st
    }

    function reread() {
        const fresh = readState()
        const extra = accounts.items.filter((i) => !i.remember && !fresh.items.some((f) => f.email === i.email))
        accounts = extra.length ? sanitizeState({...fresh, items: [...fresh.items, ...extra]}) : fresh
    }

    function load() {
        accounts = readState()
        const p = pruneStale(accounts, d.now())
        accounts = p.state
        if (p.pruned.length) persist()
        notify()
        return snapshot()
    }

    function snapshot() {
        return {
            version,
            accounts: listForDisplay(accounts),
            count: accounts.items.length,
            max: MAX_ACCOUNTS,
            canAdd: accounts.items.length < MAX_ACCOUNTS,
            activeEmail: accounts.activeEmail,
            currentEmail: currentEmail(),
            phase: sw.phase,
            stale: sw.phase === PHASE.STALE,
            staleReason,
            holdReload: sw.holdReload,
            closing: sw.closing,
            switching: sw.phase === PHASE.CONFIRMING || sw.phase === PHASE.COMMITTING || sw.phase === PHASE.RELOADING,
            pendingAdmin: pending ? {email: pending.identity} : null,
        }
    }

    // ---- the account of the running session ----
    function syncCurrent({email, isAdmin} = {}) {
        reread()
        const token = d.session.getToken()
        if (!token) return {ok: false, error: 'no_token'}
        const r = syncActive(accounts, {email, token, isAdmin, now: d.now()})
        loadedToken = token
        if (!r.ok) {
            trackable = false
            return r
        }
        trackable = true
        accounts = r.state
        const errors = persist()
        notify()
        return {ok: true, created: r.created, errors}
    }

    // ---- add account (never touches the active session) ----
    async function revokeQuietly(token) {
        try { await d.api.logout(token) } catch (e) { /* the token was never used */ }
    }

    async function finishAdd({identity, token, isAdmin, remember}) {
        const r = addItem(accounts, {email: identity, token, remember: !!remember, isAdmin, now: d.now()})
        if (!r.ok) {
            await revokeQuietly(token)
            return {ok: false, error: r.error}
        }
        accounts = r.state
        const errors = persist()
        safePost('list')
        notify()
        return {ok: true, email: identity, created: r.created, relogin: !r.created, storageWarning: errors.length > 0}
    }

    async function addAccount({email, password, captcha, remember} = {}) {
        if (busyOp) return {ok: false, error: 'busy'}
        if (sw.phase !== PHASE.IDLE) return {ok: false, error: sw.phase === PHASE.STALE ? 'stale' : 'busy'}
        reread()
        const typed = normalizeEmail(email)
        if (!isValidEmail(typed)) return {ok: false, error: 'invalid_email'}
        if (!password) return {ok: false, error: 'empty_password'}
        const existing = accounts.items.some((i) => i.email === typed)
        if (!existing && accounts.items.length >= MAX_ACCOUNTS) return {ok: false, error: 'limit_reached'}
        if (typed === activeNow()) return {ok: false, error: 'same_account'}
        busyOp = true
        try {
            if (pending) { await revokeQuietly(pending.token); pending = null }
            let token
            try {
                const res = await d.api.login(typed, password, captcha)
                token = res && res.token
            } catch (e) {
                // a numeric `code` = the server refused (wrong password, captcha...); anything else = no usable answer
                if (e && typeof e.code === 'number') return {ok: false, error: 'login_failed', code: e.code, message: typeof e.message === 'string' ? e.message : ''}
                return {ok: false, error: 'network'}
            }
            if (!isValidToken(token)) return {ok: false, error: 'login_failed'}
            let user
            try {
                user = await d.api.userInfo(token)
            } catch (e) {
                await revokeQuietly(token)
                return {ok: false, error: 'userinfo_failed'}
            }
            const identity = normalizeEmail(user && user.email) || typed
            const isAdmin = !!user && user.type === 0
            if (identity === activeNow()) {
                await revokeQuietly(token)
                return {ok: false, error: 'same_account'}
            }
            if (needsAdminWarning({isAdmin, remember: !!remember})) {
                pending = {identity, token, isAdmin, remember: true}
                notify()
                return {ok: false, error: 'admin_confirm_required', email: identity}
            }
            return await finishAdd({identity, token, isAdmin, remember})
        } finally {
            busyOp = false
        }
    }

    async function confirmPendingAdd() {
        if (!pending || busyOp) return {ok: false, error: 'nothing_pending'}
        const p = pending
        pending = null
        busyOp = true
        try {
            reread()
            return await finishAdd(p)
        } finally {
            busyOp = false
            notify()
        }
    }

    async function cancelPendingAdd() {
        if (!pending) return {ok: true}
        const p = pending
        pending = null
        await revokeQuietly(p.token)
        notify()
        return {ok: true}
    }

    // ---- switching ----
    async function checkToken(token) {
        try {
            await d.api.userInfo(token)
            return 'ok'
        } catch (e) {
            return e && e.code === 401 ? 'expired' : 'error'
        }
    }

    async function closeComposerStep() {
        let closed = false
        try { closed = !!(await d.composer.requestClose()) } catch (e) { closed = false }
        return closed
    }

    async function handleEffect(fx) {
        switch (fx.type) {
            case EFFECT.CLOSE_COMPOSER:
                await dispatch({type: (await closeComposerStep()) ? 'composer_closed' : 'composer_kept'})
                break
            case EFFECT.COMMIT:
                await commit(fx.target)
                break
            case EFFECT.ROLLBACK:
                rollback(fx)
                break
            case EFFECT.RELOAD:
                try { d.navigate.reload(reloadPath) } catch (e) { /* nothing more we can do */ }
                break
            case EFFECT.OPEN_LOGIN:
                result = {ok: false, error: 'needs_login', email: fx.email}
                try { d.ui.openLogin && d.ui.openLogin(fx.email) } catch (e) { /* ignore */ }
                break
            case EFFECT.REJECT:
                result = {ok: false, error: fx.reason}
                break
            case EFFECT.NOOP:
                if (fx.reason === 'cancelled') result = {ok: false, error: 'cancelled'}
                else if (fx.reason === 'busy') result = {ok: false, error: 'busy'}
                break
            default:
                break
        }
    }

    async function dispatch(event) {
        const r = transition(sw, event)
        sw = r.state
        notify()
        for (const fx of r.effects) await handleEffect(fx)
    }

    async function commit(target) {
        rollbackSnapshot = {token: d.session.getToken(), accounts}
        try {
            const r = setActive(accounts, target, d.now())
            if (!r.ok) throw new Error(r.error)
            const item = r.state.items.find((i) => i.email === target)
            accounts = r.state
            if (persist().includes('local:write')) throw new Error('storage_failed')
            d.session.setToken(item.token)
            d.clearCache()
            safePost('switched')
            await dispatch({type: 'committed'})
        } catch (e) {
            await dispatch({type: 'commit_failed', error: (e && e.message) || 'commit_failed'})
        }
    }

    function rollback(fx) {
        try {
            if (rollbackSnapshot) {
                accounts = rollbackSnapshot.accounts
                persist()
                if (rollbackSnapshot.token) d.session.setToken(rollbackSnapshot.token)
                else d.session.removeToken()
            }
        } catch (e) { /* best effort */ }
        rollbackSnapshot = null
        result = {ok: false, error: fx.error || 'commit_failed'}
        notify()
    }

    async function switchTo(email) {
        if (sw.phase !== PHASE.IDLE || busyOp) return {ok: false, error: sw.phase === PHASE.STALE ? 'stale' : 'busy'}
        reread()
        const target = normalizeEmail(email)
        const item = accounts.items.find((i) => i.email === target)
        const from = activeNow()
        let needsLogin = !!(item && item.needsLogin)
        if (item && !needsLogin && target !== from) {
            busyOp = true
            try {
                const chk = await checkToken(item.token)
                if (chk === 'expired') {
                    accounts = markNeedsLogin(accounts, target)
                    persist()
                    notify()
                    needsLogin = true
                } else if (chk === 'error') {
                    return {ok: false, error: 'network'}
                }
            } finally {
                busyOp = false
            }
        }
        result = {ok: true}
        reloadPath = SWITCH_RELOAD_PATH
        await dispatch({type: 'request', target, from, targetExists: !!item, targetNeedsLogin: needsLogin, composerOpen: !!d.composer.isOpen()})
        return result
    }

    // ---- removing accounts ----
    const isDead = (e) => !!e && e.code === 401

    function finishEndedSession(kind) {
        d.session.removeToken()
        d.clearCache()
        safePost(kind)
        notify()
        d.navigate.toLogin()
    }

    async function removeFromDevice(email) {
        if (busyOp) return {ok: false, error: 'busy'}
        if (sw.phase !== PHASE.IDLE) return {ok: false, error: sw.phase === PHASE.STALE ? 'stale' : 'busy'}
        busyOp = true
        try {
            reread()
            const target = normalizeEmail(email)
            const plan = removeItem(accounts, target)
            if (!plan.removed) return {ok: false, error: 'not_found'}
            const endsSession = target === activeNow()
            if (endsSession && d.composer.isOpen() && !(await closeComposerStep())) return {ok: false, error: 'cancelled'}
            let revokeFailed = false
            if (plan.revokeToken) {
                try { await d.api.logout(plan.revokeToken) } catch (e) { revokeFailed = !isDead(e) }
            }
            accounts = plan.state
            persist()
            if (endsSession) {
                finishEndedSession('signed_out')
                return {ok: true, revokeFailed, ended: true}
            }
            safePost('list')
            notify()
            return {ok: true, revokeFailed}
        } finally {
            busyOp = false
        }
    }

    async function signOutAll() {
        if (busyOp) return {ok: false, error: 'busy'}
        if (sw.phase !== PHASE.IDLE) return {ok: false, error: sw.phase === PHASE.STALE ? 'stale' : 'busy'}
        busyOp = true
        try {
            reread()
            if (d.composer.isOpen() && !(await closeComposerStep())) return {ok: false, error: 'cancelled'}
            const plan = signOutAllPlan(accounts)
            const tokens = plan.revoke.map((r) => r.token)
            const cur = d.session.getToken()
            if (cur && !tokens.includes(cur)) tokens.push(cur)
            const settled = await Promise.allSettled(tokens.map((t) => d.api.logout(t)))
            const failed = settled.filter((s) => s.status === 'rejected' && !isDead(s.reason)).length
            if (pending) { await revokeQuietly(pending.token); pending = null }
            accounts = plan.state
            persist()
            finishEndedSession('signed_out')
            return {ok: true, failed}
        } finally {
            busyOp = false
        }
    }

    // ---- the session ended elsewhere (401 / logout / account deleted); the caller removes `token` itself ----
    function sessionEnded(reason) {
        reread()
        const cur = activeNow()
        if (!cur) return
        if (reason === 'unauthorized') accounts = clearActive(markNeedsLogin(accounts, cur))
        else if (reason === 'logout' || reason === 'deleted') accounts = removeItem(accounts, cur).state
        else return
        persist()
        safePost('signed_out')
        notify()
    }

    // ---- tab consistency ----
    async function markStale(reason) {
        if (sw.phase === PHASE.STALE || sw.phase === PHASE.RELOADING) return
        const r = transition(sw, {type: 'stale_detected', composerOpen: !!d.composer.isOpen(), reason})
        if (r.state === sw) return
        sw = r.state
        staleReason = reason || null
        notify()
    }

    function check() {
        const token = d.session.getToken()
        let ev
        if (trackable) {
            ev = evaluateConsistency({loadedEmail: currentEmail(), storedActiveEmail: readStoredActive({local: d.storage.local}), hasStoredToken: !!token})
        } else if (!currentEmail()) {
            ev = {stale: false, reason: null}
        } else if (!token) {
            ev = {stale: true, reason: 'signed_out'}
        } else if (loadedToken && token !== loadedToken) {
            // the session is not in the list (e.g. list full), so the pointer says nothing about it: compare tokens
            ev = {stale: true, reason: 'switched'}
        } else {
            ev = {stale: false, reason: null}
        }
        if (ev.stale) markStale(ev.reason)
        return ev
    }

    function onRemote(message) {
        if (message && message.kind === 'list') {
            reread()
            notify()
            return
        }
        check()
    }

    async function acknowledgeStale() {
        if (sw.phase !== PHASE.STALE) return {ok: false, error: 'not_stale'}
        reloadPath = null
        result = {ok: true}
        await dispatch({type: 'acknowledge_stale', composerOpen: !!d.composer.isOpen()})
        return result
    }

    return {
        load, snapshot, syncCurrent, addAccount, confirmPendingAdd, cancelPendingAdd, switchTo,
        removeFromDevice, signOutAll, sessionEnded, check, onRemote, acknowledgeStale,
    }
}
