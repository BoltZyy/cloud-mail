import {ref, onBeforeUnmount} from 'vue'
import {reloadTurnstileScript} from '@/utils/turnstile-script.js'
import {useSettingStore} from '@/store/setting.js'

// One Turnstile widget per form. A token is single use: consume() takes it and resets the widget,
// so every submit needs a fresh check.
export function useTurnstile() {
    const settingStore = useSettingStore()
    const token = ref('')
    const failed = ref(false)
    let api = null
    let widgetId = null

    function dispose() {
        if (widgetId !== null && api) api.remove(widgetId)
        widgetId = null
        token.value = ''
    }

    // Returns 'ok' when the widget is shown, 'unavailable' when no site key is configured.
    async function mount(container) {
        const siteKey = settingStore.settings?.siteKey
        if (!siteKey || !container) return 'unavailable'
        api = api || (await reloadTurnstileScript())
        dispose()
        failed.value = false
        widgetId = api.render(container, {
            sitekey: siteKey,
            size: 'flexible',
            callback: (value) => { token.value = value; failed.value = false },
            'expired-callback': () => { token.value = '' },
            'error-callback': () => { token.value = ''; failed.value = true; return true },
        })
        return 'ok'
    }

    // Returns the current token and clears it. The widget is reset so the next submit gets a new one.
    function consume() {
        const value = token.value
        token.value = ''
        if (widgetId !== null && api) api.reset(widgetId)
        return value
    }

    onBeforeUnmount(dispose)
    return {token, failed, mount, consume, dispose}
}
