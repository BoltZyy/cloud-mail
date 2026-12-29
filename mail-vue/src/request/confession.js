import http from '@/axios/index.js'

// Public: anonymous read, Turnstile-protected writes (the body field is `token`).
export function listConfessions(params) {
    return http.get('/confession/list', {params})
}

export function addConfession({body, tag, token}) {
    return http.post('/confession/add', {body, tag, token}, {noMsg: true})
}

export function reportConfession({id, reason, token}) {
    return http.post('/confession/report', {id, reason, token}, {noMsg: true})
}

// Moderation: admin only. Errors use the normal interceptor (401 ends the session, 403 shows a message).
export function adminListConfessions() {
    return http.get('/confession/admin/list')
}

export function adminHideConfession(id) {
    return http.post('/confession/admin/hide', {id})
}

export function adminRestoreConfession(id) {
    return http.post('/confession/admin/restore', {id})
}

export function adminDeleteConfession(id) {
    return http.post('/confession/admin/delete', {id})
}
