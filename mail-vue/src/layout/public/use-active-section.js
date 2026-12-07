import {onBeforeUnmount, onMounted, ref} from 'vue'
import {createTracker} from '@/layout/public/nav-logic.js'

// Tracks which homepage section is in view (see createTracker in nav-logic.js for the click/pin rules).
export function useActiveSection(sectionIds, fallback = 'home') {
    const active = ref(fallback)
    let frame = 0

    const tracker = createTracker({
        ids: sectionIds,
        fallback,
        idleMs: 160,
        capMs: 2000,
        getY: () => window.scrollY,
        // a section counts once its top passes this line (kept small so short, adjacent sections switch cleanly)
        getLine: () => Math.min(window.innerHeight * 0.4, 160),
        getTops: () => sectionIds.map(id => {
            const el = document.getElementById(id)
            return el ? el.getBoundingClientRect().top : null
        }),
        atBottom: () => {
            const doc = document.documentElement
            const scrollable = doc.scrollHeight > window.innerHeight + 10
            return scrollable && window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 4
        },
        setActive: id => {
            active.value = id
        },
        setTimer: (fn, ms) => setTimeout(fn, ms),
        clearTimer: handle => clearTimeout(handle),
    })

    function onScroll() {
        if (tracker.travelling) {
            tracker.onScroll()
            return
        }
        if (!frame) {
            frame = requestAnimationFrame(() => {
                frame = 0
                tracker.onScroll()
            })
        }
    }

    function onResize() {
        if (!frame) {
            frame = requestAnimationFrame(() => {
                frame = 0
                tracker.compute()
            })
        }
    }

    function onKey(e) {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) tracker.onUserInput()
    }

    const onInput = () => tracker.onUserInput()

    onMounted(() => {
        window.addEventListener('scroll', onScroll, {passive: true})
        window.addEventListener('resize', onResize)
        window.addEventListener('wheel', onInput, {passive: true})
        window.addEventListener('touchstart', onInput, {passive: true})
        window.addEventListener('keydown', onKey)
        tracker.compute()
    })

    onBeforeUnmount(() => {
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('wheel', onInput)
        window.removeEventListener('touchstart', onInput)
        window.removeEventListener('keydown', onKey)
        cancelAnimationFrame(frame)
        tracker.destroy()
    })

    return {active, select: id => tracker.select(id)}
}
