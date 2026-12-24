import {reactive, ref} from 'vue'
import i18n from '@/i18n/index.js'
import {createAccountsController} from '@/utils/accounts-controller.js'
import {createAccountSync, createTabId} from '@/utils/account-sync.js'
import {onSessionEnded} from '@/utils/auth-events.js'
import {clearSessionCache} from '@/utils/clear-session-cache.js'
import {describeError} from '@/utils/account-messages.js'
import {loginForAdd, userInfoWithToken, logoutWithToken} from '@/request/account-session.js'
import {useUserStore} from '@/store/user.js'
import {useUiStore} from '@/store/ui.js'

// Vue glue for the Multi-Account Switcher: a singleton controller wired to the real app (axios, router-less navigation,
// composer, Pinia stores) plus the reactive state the components read. All logic lives in accounts-controller.js.
const t = (...args) => i18n.global.t(...args)

const emptyView = () => ({
    version: 0, accounts: [], count: 0, max: 5, canAdd: true, activeEmail: null, currentEmail: '', phase: 'idle',
    stale: false, staleReason: null, holdReload: false, closing: false, switching: false, pendingAdmin: null,
})

export const accountsView = ref(emptyView())
export const addDialog = reactive({open: false, email: '', relogin: false})

let ctrl = null
let sync = null
let unsubscribe = null

const storageOf = (name) => {
    try { return window[name] } catch (e) { return null }
}

function getController() {
    if (ctrl) return ctrl
    const userStore = useUserStore()
    const uiStore = useUiStore()
    sync = createAccountSync({
        env: {win: window, doc: document, BroadcastChannel: window.BroadcastChannel},
        tabId: createTabId(),
        onCheck: () => ctrl && ctrl.check(),
        onList: (m) => ctrl && ctrl.onRemote(m),
    })
    ctrl = createAccountsController({
        storage: {local: storageOf('localStorage'), session: storageOf('sessionStorage')},
        now: () => Date.now(),
        api: {login: loginForAdd, userInfo: userInfoWithToken, logout: logoutWithToken},
        session: {
            getToken: () => localStorage.getItem('token'),
            setToken: (token) => localStorage.setItem('token', token),
            removeToken: () => localStorage.removeItem('token'),
        },
        clearCache: () => clearSessionCache(),
        composer: {
            isOpen: () => !!(uiStore.writerRef && uiStore.writerRef.isOpen && uiStore.writerRef.isOpen()),
            requestClose: async () => (uiStore.writerRef && uiStore.writerRef.requestClose ? !!(await uiStore.writerRef.requestClose()) : true),
        },
        navigate: {
            reload: (path) => (path ? window.location.replace(path) : window.location.reload()),
            toLogin: () => window.location.replace('/login'),
        },
        broadcast: {post: (message) => sync.post(message)},
        loadedEmail: () => (userStore.user && userStore.user.email) || '',
        ui: {openLogin: (email) => openAddDialog({email, relogin: true})},
        onChange: () => { accountsView.value = ctrl.snapshot() },
    })
    unsubscribe = onSessionEnded((reason) => ctrl.sessionEnded(reason))
    ctrl.load()
    return ctrl
}

function toast(result, context) {
    const d = describeError(result, context, {max: accountsView.value.max})
    if (!d) return
    ElMessage({message: d.text || t(d.key, d.params || {}), type: 'error', plain: true, grouping: true})
}

export function openAddDialog({email = '', relogin = false} = {}) {
    addDialog.email = email
    addDialog.relogin = relogin
    addDialog.open = true
}

export async function closeAddDialog() {
    if (ctrl && accountsView.value.pendingAdmin) await ctrl.cancelPendingAdd()
    addDialog.open = false
}

export async function addAccount(form) {
    const r = await getController().addAccount(form)
    if (r.ok) {
        addDialog.open = false
        ElMessage({message: t(r.relogin ? 'accountsReloginDone' : 'accountsAdded'), type: 'success', plain: true, grouping: true})
        if (r.storageWarning) ElMessage({message: t('accountsStorageWarning'), type: 'warning', plain: true, grouping: true})
    } else {
        toast(r, 'add')
    }
    return r
}

export async function confirmPendingAdd() {
    const r = await getController().confirmPendingAdd()
    if (r.ok) {
        addDialog.open = false
        ElMessage({message: t('accountsAdded'), type: 'success', plain: true, grouping: true})
    } else {
        toast(r, 'add')
    }
    return r
}

export const cancelPendingAdd = () => getController().cancelPendingAdd()

export async function switchTo(email) {
    const r = await getController().switchTo(email)
    if (!r.ok) toast(r, 'switch')
    return r
}

export async function removeFromDevice(email) {
    const r = await getController().removeFromDevice(email)
    if (!r.ok) toast(r, 'remove')
    else if (r.revokeFailed) ElMessage({message: t('accountsRemoveRevokeFailed'), type: 'warning', plain: true, grouping: true})
    return r
}

export async function signOutAll() {
    const r = await getController().signOutAll()
    if (!r.ok) toast(r, 'remove')
    return r
}

export const acknowledgeStale = () => getController().acknowledgeStale()

// Called from the private layout's setup (before its children run): creates the controller, registers the
// session-ended listener (so a 401 from a child's first request is recorded) and makes sure the running session's
// account is in the list. It must NOT be called from init.js: main.js has a top-level await on init(), and anything
// awaited there that (transitively) imports the entry chunk can never settle, which leaves the splash screen forever.
export function prepareAccounts(user) {
    try {
        const c = getController()
        if (user && user.email) c.syncCurrent({email: user.email, isAdmin: user.type === 0})
        return true
    } catch (e) {
        return false // the multi-account feature must never stop the mailbox from rendering
    }
}

// The private layout starts/stops the cross-tab watchers once it is mounted.
export function startWatching() {
    try {
        getController()
        sync.start()
        ctrl.check()
    } catch (e) {
        // same rule: never block the app
    }
}

export function stopWatching() {
    if (sync) sync.stop()
}

export function disposeAccounts() {
    stopWatching()
    if (unsubscribe) unsubscribe()
    unsubscribe = null
    ctrl = null
    sync = null
}
