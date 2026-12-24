// Maps controller error codes to i18n keys (pure, no Vue). `context` = 'add' | 'switch' | 'remove' | 'stale'.
// Codes in SILENT never show a toast (the UI already reacts: dialog stays open, login prompt opens, user cancelled...).
export const ERROR_MESSAGE_KEYS = Object.freeze({
    invalid_email: 'notEmailMsg',
    empty_password: 'emptyPwdMsg',
    network: 'networkErrorMsg',
    limit_reached: 'accountsLimit',
    same_account: 'accountsSameAccount',
    userinfo_failed: 'accountsAddFailed',
    stale: 'accountsStaleBlocked',
    needs_login: 'accountsNeedsLoginMsg',
    not_found: 'accountsNotFound',
    storage_failed: 'accountsSwitchFailed',
    commit_failed: 'accountsSwitchFailed',
})

const SILENT = Object.freeze({
    add: ['busy', 'admin_confirm_required', 'cancelled'],
    switch: ['busy', 'cancelled', 'needs_login'],
    remove: ['busy', 'cancelled'],
})

const FALLBACK = Object.freeze({add: 'accountsAddFailed', switch: 'accountsSwitchFailed', remove: 'accountsSwitchFailed'})

// -> null (stay silent) | {text} (server message, shown as is) | {key, params}
export function describeError(result, context = 'add', {max = 5} = {}) {
    if (!result || result.ok) return null
    const code = result.error
    if ((SILENT[context] || SILENT.add).includes(code)) return null
    if (code === 'login_failed') return result.message ? {text: result.message} : {key: 'accountsAddFailed'}
    const key = ERROR_MESSAGE_KEYS[code] || FALLBACK[context] || FALLBACK.add
    return {key, params: key === 'accountsLimit' ? {max} : undefined}
}
