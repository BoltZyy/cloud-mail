import { defineStore } from 'pinia'
import { readThemePref, resolveDark } from '@/utils/theme-pref.js'

const safeStorage = () => {
    try {
        return window.localStorage
    } catch (e) {
        return null
    }
}

export const useUiStore = defineStore('ui', {
    state: () => ({
        asideShow: window.innerWidth > 1024,
        accountShow: false,
        backgroundLoading: true,
        changeNotice: 0,
        writerRef: null,
        changePreview: 0,
        previewData: {},
        key: 0,
        // dark unless the user explicitly chose the light theme (key 'theme-pref'); index.html applies the same rule pre-paint
        dark: resolveDark(readThemePref(safeStorage())),
        asideCount: {
            email: 0,
            send: 0,
            sysEmail: 0
        }
    }),
    actions: {
        showNotice() {
            this.changeNotice ++
        },
        previewNotice(data) {
            this.previewData = data
            this.changePreview ++
        }
    },
    persist: {
        // new key on purpose: the old 'ui' key also held an implicit dark: false that must not override the new default
        key: 'ui-state',
        pick: ['accountShow'],
    },
})
