import {computed} from 'vue'
import {useRoute} from 'vue-router'

// The auth token lives in localStorage (see router guard / axios). Reading route.fullPath
// makes the value re-evaluate on every navigation, e.g. after login or logout.
export function useHasToken() {
    const route = useRoute()
    return computed(() => {
        void route.fullPath
        return !!localStorage.getItem('token')
    })
}
