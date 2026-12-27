import {createRouter, createWebHistory} from 'vue-router'
import NProgress from 'nprogress';
import {useUiStore} from "@/store/ui.js";
import {useSettingStore} from "@/store/setting.js";
import {useUserStore} from "@/store/user.js";
import {routeAllowed} from "@/perm/perm-logic.js";
import {removePermRoutes} from "@/perm/perm.js";
import {cvtR2Url} from "@/utils/convert.js";
import {shouldClearOnNavigation} from "@/utils/session-cleanup.js";
import {clearSessionCache} from "@/utils/clear-session-cache.js";

const routes = [
    {
        // Public area (no login required). Add future public pages
        // (playground, community, ...) as children with meta.public = true.
        path: '/',
        name: 'public-layout',
        component: () => import('@/layout/public/index.vue'),
        children: [
            {
                path: '',
                name: 'home',
                component: () => import('@/views/home/index.vue'),
                meta: {
                    title: 'home',
                    name: 'home',
                    public: true
                }
            },
            {
                path: '/announcements',
                name: 'announcements',
                component: () => import('@/views/announcements/index.vue'),
                meta: {
                    title: 'announcements',
                    name: 'announcements',
                    public: true
                }
            }
        ]
    },
    {
        // Private mail app. The name 'layout' is kept on purpose: init.js, login and
        // permission routes call router.addRoute('layout', ...) / replace({name: 'layout'}).
        // Children use absolute paths (/inbox, /starred, ...), so only the parent
        // path moved off '/'. Visiting it redirects to /inbox.
        path: '/_private',
        name: 'layout',
        redirect: '/inbox',
        component: () => import('@/layout/index.vue'),
        children: [
            {
                path: '/inbox',
                name: 'email',
                component: () => import('@/views/email/index.vue'),
                meta: {
                    title: 'inbox',
                    name: 'email',
                    menu: true
                }
            },
            {
                path: '/:mailbox(inbox|starred|sent|all-mail)/messages',
                name: 'content',
                component: () => import('@/views/content/index.vue'),
                meta: {
                    title: 'message',
                    name: 'content',
                    menu: false
                }
            },
            {
                path: '/settings',
                name: 'setting',
                component: () => import('@/views/setting/index.vue'),
                meta: {
                    title: 'settings',
                    name: 'setting',
                    menu: true
                }
            },
            {
                path: '/starred',
                name: 'star',
                component: () => import('@/views/star/index.vue'),
                meta: {
                    title: 'starred',
                    name: 'star',
                    menu: true
                }
            },
        ]

    },
    {
        path: '/messages',
        redirect: '/inbox/messages'
    },
    {
        path: '/login',
        name: 'login',
        component: () => import('@/views/login/index.vue')
    },
    {
        path: '/test',
        name: 'test',
        component: () => import('@/views/test/index.vue')
    },
    {
        path: '/:pathMatch(.*)*',
        name: '404',
        component: () => import('@/views/404/index.vue')
    }
]


const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

NProgress.configure({
    showSpinner: false,   // 不显示旋转图标
    trickleSpeed: 50,    // 自动递增速度
    minimum: 0.1          // 最小百分比
});

let timer
let first = true

router.beforeEach((to, from, next) => {

    if (timer) {
        clearTimeout(timer)
    }

    if (!first) {
        timer = setTimeout(() => {
            NProgress.start()
        }, 100)
    }

    const token = localStorage.getItem('token')
    const isPublic = to.meta.public === true

    if (!token && !isPublic && !to.path.startsWith('/login')) {
        return next({name: 'login'})
    }

    if (!token && to.path.startsWith('/login')) {
        loadBackground(next)
        return
    }

    if (token && to.path.startsWith('/login')) {
        // Coming from a cold start or the public homepage -> go to the mailbox
        // (same result as before, when '/' redirected to /inbox).
        if (!from.matched.length || from.meta.public) {
            return next({name: 'layout'})
        }
        return next(from.path)
    }

    next()

})

function loadBackground(next) {

    const settingStore = useSettingStore();

    if (settingStore.settings.background) {

        const src = cvtR2Url(settingStore.settings.background);

        const img = new Image();
        img.src = src;

        img.onload = () => {
            next()
        };

        img.onerror = () => {
            console.warn("背景图片加载失败:", img.src);
            next()
        };

        setTimeout(() => {
            console.warn("背景加载超时，已放行");
            next()
        }, 3000)

    } else {
        next()
    }

}

// Defence in depth: a route registered for a permission is only reachable while the signed-in user holds it
// (the server still answers 403 to the data requests; this stops the page itself from opening).
router.beforeEach((to) => {
    if (!to.meta || !to.meta.perm) return true
    const user = useUserStore().user
    return routeAllowed(to.meta.perm, user && user.permKeys) ? true : {path: '/inbox', replace: true}
})

router.afterEach((to) => {

    clearTimeout(timer)
    if (first) {
        removeLoading()
    } else {
        NProgress.done();
    }

    const uiStore = useUiStore()
    if (to.meta.menu) {
        if (['content', 'email', 'send'].includes(to.meta.name)) {
            uiStore.accountShow = window.innerWidth > 767;
        } else {
            uiStore.accountShow = false
        }
    }

    if (window.innerWidth < 1025) {
        uiStore.asideShow = false
    }

    first = false
})

// Session ended (landed on /login without a token): drop the per-account caches that are persisted
// globally per browser (store `email` -> contentData, store `writer` -> sendRecipientRecord).
router.afterEach((to, from, failure) => {
    if (shouldClearOnNavigation({
        toPath: to.path,
        hasToken: !!localStorage.getItem('token'),
        failed: !!failure,
    })) {
        clearSessionCache()
        removePermRoutes(router)
    }
})

function removeLoading() {
    const doc = document.getElementById('loading-first');
    if (!doc) {
        return;
    }

    doc.remove()
}

export default router
