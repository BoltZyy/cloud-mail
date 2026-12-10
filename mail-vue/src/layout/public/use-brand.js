import {computed} from 'vue'
import {useSettingStore} from '@/store/setting.js'
import {resolveBrandName} from '@/layout/public/brand.js'

export function useBrandName() {
    const settingStore = useSettingStore()
    return computed(() => resolveBrandName(settingStore.settings.title))
}
