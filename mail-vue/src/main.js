import {createApp} from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import '@/layout/public/appearance.css';
import { init } from '@/init/init.js';
import { createPinia } from 'pinia';
import piniaPersistedState from 'pinia-plugin-persistedstate';
import 'element-plus/theme-chalk/dark/css-vars.css';
import 'nprogress/nprogress.css';
import perm from "@/perm/perm.js";
import { initAppearance } from '@/store/appearance.js';
const pinia = createPinia().use(piniaPersistedState)
import i18n from "@/i18n/index.js";
import { useSettingStore } from '@/store/setting.js';
import { resolveLang } from '@/utils/lang.js';
const app = createApp(App).use(pinia)
initAppearance()
// before init(): a first visit follows the browser, and a saved 'zh' falls back to English
const settingStore = useSettingStore()
settingStore.lang = resolveLang(settingStore.lang, navigator.language)
await init()
app.use(router).use(i18n).directive('perm',perm)
app.config.devtools = true;

app.mount('#app');
