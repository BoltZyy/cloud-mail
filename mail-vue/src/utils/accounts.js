// Pure account-list logic for the Multi-Account Switcher. No Vue / Pinia / DOM imports; storage is injected.
// Nothing in the app imports this file yet (wired in a later stage), so it changes no runtime behaviour.
//
// Model (all functions are immutable: they never modify their input and return new objects):
//   state = {v: 1, activeEmail: string|null, items: [{email, token, addedAt, lastUsedAt, needsLogin, remember, isAdmin}]}
// - `token` (the existing localStorage key) stays the mirror of the ACTIVE account; this list only adds the others.
// - Default is NOT to keep extra tokens: an item has remember=false unless the user opts in
//   ("remember on this device"). remember=true items live in localStorage, the rest only in sessionStorage (per tab).
// - Max 5 accounts, emails unique case-insensitively, a 401 marks needsLogin (item is kept), items idle > 30 days are pruned.
// - Tokens must never reach UI code or logs: use listForDisplay() / redact().

export const ACCOUNTS_VERSION = 1
export const MAX_ACCOUNTS = 5
export const MAX_IDLE_MS = 30 * 24 * 60 * 60 * 1000
export const ACCOUNTS_KEY = 'accounts'
export const ACCOUNTS_SESSION_KEY = 'accounts-session'

export const ERR = Object.freeze({
    INVALID_EMAIL: 'invalid_email',
    INVALID_TOKEN: 'invalid_token',
    LIMIT: 'limit_reached',
    NOT_FOUND: 'not_found',
    NEEDS_LOGIN: 'needs_login',
})

export const normalizeEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '')
export const isValidEmail = (email) => {
    const e = normalizeEmail(email)
    return e.length >= 3 && e.length <= 254 && /^[^\s@]+@[^\s@]+$/.test(e)
}
export const isValidToken = (token) => typeof token === 'string' && /^\S{8,4096}$/.test(token)

export const emptyState = () => ({v: ACCOUNTS_VERSION, activeEmail: null, items: []})

const ensure = (state) => (state && typeof state === 'object' && Array.isArray(state.items) ? state : emptyState())
const indexOfEmail = (state, email) => state.items.findIndex((it) => it.email === email)
const nowOf = (input) => (input && Number.isFinite(input.now) ? input.now : Date.now())
const fail = (state, error) => ({ok: false, error, state})
const num = (x, d = 0) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : d)

// Adds a new account or refreshes an existing one (new token, clears needsLogin). Never changes the active account,
// so "Add account" cannot overwrite the current session before the new login has succeeded.
export function addAccount(state, input = {}) {
    const st = ensure(state)
    const email = normalizeEmail(input.email)
    if (!isValidEmail(email)) return fail(st, ERR.INVALID_EMAIL)
    if (!isValidToken(input.token)) return fail(st, ERR.INVALID_TOKEN)
    const now = nowOf(input)
    const i = indexOfEmail(st, email)
    if (i >= 0) {
        const prev = st.items[i]
        const next = {
            ...prev,
            token: input.token,
            needsLogin: false,
            lastUsedAt: now,
            remember: typeof input.remember === 'boolean' ? input.remember : prev.remember,
            isAdmin: typeof input.isAdmin === 'boolean' ? input.isAdmin : prev.isAdmin,
        }
        return {ok: true, created: false, state: {...st, items: st.items.map((it, k) => (k === i ? next : it))}}
    }
    if (st.items.length >= MAX_ACCOUNTS) return fail(st, ERR.LIMIT)
    const item = {
        email,
        token: input.token,
        addedAt: now,
        lastUsedAt: now,
        needsLogin: false,
        remember: input.remember === true,
        isAdmin: input.isAdmin === true,
    }
    return {ok: true, created: true, state: {...st, items: [...st.items, item]}}
}

// Makes an existing, usable account the active one. Refuses unknown accounts and accounts that need a new login.
export function setActive(state, email, now = Date.now()) {
    const st = ensure(state)
    const e = normalizeEmail(email)
    const i = indexOfEmail(st, e)
    if (i < 0) return fail(st, ERR.NOT_FOUND)
    if (st.items[i].needsLogin) return fail(st, ERR.NEEDS_LOGIN)
    return {ok: true, state: {...st, activeEmail: e, items: st.items.map((it, k) => (k === i ? {...it, lastUsedAt: now} : it))}}
}

// The active session ended (401 / logout): nobody is active any more. Same state object when already cleared.
export function clearActive(state) {
    const st = ensure(state)
    return st.activeEmail === null ? st : {...st, activeEmail: null}
}

// Plan for "Remove from this device". `revokeToken` is the token to log out on the server (null when it is already
// dead or the account is unknown). `nextActive` is a suggestion only; the caller decides whether to switch.
export function removeAccount(state, email) {
    const st = ensure(state)
    const e = normalizeEmail(email)
    const i = indexOfEmail(st, e)
    if (i < 0) return {state: st, removed: null, wasActive: false, nextActive: null, revokeToken: null}
    const removed = st.items[i]
    const items = st.items.filter((_, k) => k !== i)
    const wasActive = st.activeEmail === e
    const candidates = items.filter((it) => !it.needsLogin).sort((a, b) => b.lastUsedAt - a.lastUsedAt || a.email.localeCompare(b.email))
    return {
        state: {...st, activeEmail: wasActive ? null : st.activeEmail, items},
        removed,
        wasActive,
        nextActive: wasActive && candidates.length ? candidates[0].email : null,
        revokeToken: removed.needsLogin ? null : removed.token,
    }
}

// A 401 for this account: keep the item, just flag it. Returns the same state object when there is nothing to change.
export function markNeedsLogin(state, email) {
    const st = ensure(state)
    const i = indexOfEmail(st, normalizeEmail(email))
    if (i < 0 || st.items[i].needsLogin) return st
    return {...st, items: st.items.map((it, k) => (k === i ? {...it, needsLogin: true} : it))}
}

// Drops items idle for more than maxIdleMs. The active account is never pruned.
export function pruneStale(state, now = Date.now(), maxIdleMs = MAX_IDLE_MS) {
    const st = ensure(state)
    const stale = st.items.filter((it) => it.email !== st.activeEmail && now - it.lastUsedAt > maxIdleMs)
    if (!stale.length) return {state: st, pruned: []}
    return {state: {...st, items: st.items.filter((it) => !stale.includes(it))}, pruned: stale.map((it) => it.email)}
}

// Called at startup/after login with the account the current `token` belongs to, so the active session is always
// represented in the list. A new entry is not remembered (remember=false); a full list is left untouched.
export function syncActive(state, input = {}) {
    const st = ensure(state)
    const email = normalizeEmail(input.email)
    const exists = indexOfEmail(st, email) >= 0
    const added = addAccount(st, {email: input.email, token: input.token, isAdmin: input.isAdmin, now: input.now, remember: exists ? undefined : false})
    if (!added.ok) return added
    return {...added, state: {...added.state, activeEmail: email}}
}

export const activeItem = (state) => {
    const st = ensure(state)
    return st.items.find((it) => it.email === st.activeEmail) || null
}
export const activeToken = (state) => {
    const it = activeItem(state)
    return it && !it.needsLogin ? it.token : null
}
export const needsAdminWarning = ({isAdmin, remember} = {}) => isAdmin === true && remember === true

// Token-free view for the UI: active first, then most recently used.
export function listForDisplay(state) {
    const st = ensure(state)
    return st.items
        .map(({email, needsLogin, remember, isAdmin, addedAt, lastUsedAt}) => ({
            email, isActive: email === st.activeEmail, needsLogin, remember, isAdmin, addedAt, lastUsedAt,
        }))
        .sort((a, b) => Number(b.isActive) - Number(a.isActive) || b.lastUsedAt - a.lastUsedAt || a.email.localeCompare(b.email))
}

// Safe to log.
export function redact(state) {
    const st = ensure(state)
    return {v: st.v, activeEmail: st.activeEmail, items: st.items.map((it) => ({...it, token: '***'}))}
}

// "Sign out all" = every account stored on this device: revoke each live token on the server, then wipe the list.
export function signOutAllPlan(state) {
    const st = ensure(state)
    return {
        revoke: st.items.filter((it) => !it.needsLogin).map(({email, token}) => ({email, token})),
        state: emptyState(),
    }
}

// Turns untrusted data (parsed JSON from storage) into a valid state. Never throws.
export function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object' || raw.v !== ACCOUNTS_VERSION || !Array.isArray(raw.items)) return emptyState()
    const seen = new Set()
    let items = []
    for (const it of raw.items) {
        if (!it || typeof it !== 'object') continue
        const email = normalizeEmail(it.email)
        if (!isValidEmail(email) || !isValidToken(it.token) || seen.has(email)) continue
        seen.add(email)
        const addedAt = num(it.addedAt)
        items.push({
            email,
            token: it.token,
            addedAt,
            lastUsedAt: num(it.lastUsedAt, addedAt),
            needsLogin: it.needsLogin === true,
            remember: it.remember === true,
            isAdmin: it.isAdmin === true,
        })
    }
    const active = normalizeEmail(raw.activeEmail)
    if (items.length > MAX_ACCOUNTS) {
        const keep = new Set(
            [...items]
                .sort((a, b) => Number(b.email === active) - Number(a.email === active) || b.lastUsedAt - a.lastUsedAt || a.email.localeCompare(b.email))
                .slice(0, MAX_ACCOUNTS)
                .map((it) => it.email),
        )
        items = items.filter((it) => keep.has(it.email))
    }
    return {v: ACCOUNTS_VERSION, activeEmail: items.some((it) => it.email === active) ? active : null, items}
}

// ---- persistence (storages are injected; any failure is reported, never thrown) ----

// remember=true items (+ the active pointer) go to localStorage, the others to sessionStorage.
export function splitForStorage(state) {
    const st = ensure(state)
    return {
        persistent: {v: ACCOUNTS_VERSION, activeEmail: st.activeEmail, items: st.items.filter((it) => it.remember)},
        session: {v: ACCOUNTS_VERSION, activeEmail: null, items: st.items.filter((it) => !it.remember)},
    }
}

export function mergeStored(persistentRaw, sessionRaw) {
    const p = sanitizeState(persistentRaw)
    const s = sanitizeState(sessionRaw)
    const items = p.items.map((it) => ({...it, remember: true}))
    for (const it of s.items) if (!items.some((x) => x.email === it.email)) items.push({...it, remember: false})
    const active = persistentRaw && typeof persistentRaw === 'object' ? persistentRaw.activeEmail : null
    return sanitizeState({v: ACCOUNTS_VERSION, activeEmail: active, items})
}

const readJson = (storage, key, errors, label) => {
    if (!storage || typeof storage.getItem !== 'function') return null
    try {
        const raw = storage.getItem(key)
        return raw == null ? null : JSON.parse(raw)
    } catch (e) {
        errors.push(`${label}:read`)
        return null
    }
}

const writeJson = (storage, key, value, errors, label) => {
    if (!storage) return
    try {
        if (value == null) storage.removeItem(key)
        else storage.setItem(key, JSON.stringify(value))
    } catch (e) {
        errors.push(`${label}:write`)
    }
}

export function loadAccounts({local, session} = {}) {
    const errors = []
    const state = mergeStored(readJson(local, ACCOUNTS_KEY, errors, 'local'), readJson(session, ACCOUNTS_SESSION_KEY, errors, 'session'))
    return {state, errors}
}

export function saveAccounts(state, {local, session} = {}) {
    const errors = []
    const parts = splitForStorage(state)
    writeJson(local, ACCOUNTS_KEY, parts.persistent.items.length || parts.persistent.activeEmail ? parts.persistent : null, errors, 'local')
    writeJson(session, ACCOUNTS_SESSION_KEY, parts.session.items.length ? parts.session : null, errors, 'session')
    return {errors}
}

// The raw "who is active" pointer stored in localStorage, WITHOUT checking it against the items of this tab.
// Needed for tab consistency: another tab may have switched to an account that lives only in ITS sessionStorage,
// which sanitizeState() would turn into null here. Returns '' when unknown/corrupt.
export function readStoredActive({local} = {}) {
    try {
        if (!local || typeof local.getItem !== 'function') return ''
        const raw = local.getItem(ACCOUNTS_KEY)
        if (raw == null) return ''
        const obj = JSON.parse(raw)
        return obj && typeof obj === 'object' ? normalizeEmail(obj.activeEmail) : ''
    } catch (e) {
        return ''
    }
}
