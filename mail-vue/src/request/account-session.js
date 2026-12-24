import http from '@/axios/index.js';

// Requests for the Multi-Account Switcher, made on behalf of ANOTHER stored account (this file is separate from
// request/account.js, which holds the mailbox-account API). `authToken` makes the axios interceptor send that token
// instead of the active one and keeps a 401 from ending the active session; `noMsg` keeps errors out of the UI.
export function userInfoWithToken(token) {
    return http.get('/my/loginUserInfo', {authToken: token, noMsg: true})
}

export function logoutWithToken(token) {
    return http.delete('/logout', {authToken: token, noMsg: true})
}

// Login for "Add account". `noMsg` so that a failed attempt can never touch the active session and the dialog shows the
// server message itself; resolves with {token}.
export function loginForAdd(email, password, token) {
    return http.post('/login', {email, password, token}, {noMsg: true})
}
