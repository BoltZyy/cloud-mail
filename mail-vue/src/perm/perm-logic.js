// Pure permission helpers (no Vue / Pinia / router imports) so they can be unit-tested in plain Node.
// The server is the real authority (a request without the permission gets 403); these keep the UI honest
// and stop stale client-side state from exposing pages after the user changed.

// '*' = super admin (only the account whose email equals the Worker's `admin` var gets it).
export function hasPermKey(permKeys, key) {
    return Array.isArray(permKeys) && (permKeys.includes('*') || (typeof key === 'string' && permKeys.includes(key)))
}

// Routes registered for a permission carry meta.perm (see permsToRouter). No meta.perm = public to every signed-in user.
// Fails closed: without a permKeys array a guarded route is never allowed.
export function routeAllowed(metaPerm, permKeys) {
    if (!metaPerm) return true
    const keys = Array.isArray(metaPerm) ? metaPerm : [metaPerm]
    return keys.some((key) => hasPermKey(permKeys, key))
}

export function withPerm(route, perm) {
    return {...route, meta: {...(route.meta || {}), perm}}
}

export function permRouteNames(routerMap) {
    return Object.values(routerMap).flat().map((r) => r.name).filter(Boolean)
}

// Removes the named routes that exist; returns how many were removed.
export function removeRoutesByName(router, names) {
    let removed = 0
    for (const name of names) {
        if (router.hasRoute(name)) {
            router.removeRoute(name)
            removed++
        }
    }
    return removed
}

// ---- user management: protect against locking yourself (or the root admin) out ----
export function isSelfRow(row, me) {
    if (!row || !me) return false
    if (row.userId != null && me.userId != null && row.userId === me.userId) return true
    return !!(row.email && me.email && String(row.email).toLowerCase() === String(me.email).toLowerCase())
}

// Why a ban / unban of `row` must not be offered to `me`: 'admin' (the root admin row, type 0) | 'self' | null.
export function statusChangeBlock(row, me) {
    if (!row) return null
    if (row.type === 0) return 'admin'
    if (isSelfRow(row, me)) return 'self'
    return null
}
