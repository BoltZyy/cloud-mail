import {onBeforeUnmount, onMounted, ref} from 'vue'
import {createLayoutCache, createTracker} from '@/layout/public/nav-logic.js'

// Tracks which homepage section is in view (see createTracker in nav-logic.js for the click/pin rules).
// Performance: section positions are measured once (and again only when something resizes), so a scroll
// frame does no layout reads, just arithmetic against window.scrollY.
export function useActiveSection(sectionIds, fallback = 'home') {
    const active = ref(fallback)
    let frame = 0
    let observer = null
    const observed = new Set()

    // Re-measure when a section or the page changes size (fonts, responsive layout, content).
    function observe() {
        if (typeof ResizeObserver === 'undefined') return
        if (!observer) observer = new ResizeObserver(() => cache.invalidate())
        const targets = [...sectionIds.map(id => document.getElementById(id)), document.querySelector('.pub')]
        for (const el of targets) {
            if (el && !observed.has(el)) {
                observed.add(el)
                observer.observe(el)
            }
        }
    }

    const cache = createLayoutCache(() => {
        const y = window.scrollY
        observe()
        return {
            tops: sectionIds.map(id => {
                const el = document.getElementById(id)
                return el ? el.getBoundingClientRect().top + y : null
            }),
            docHeight: document.documentElement.scrollHeight,
            viewportHeight: window.innerHeight,
        }
    })

    const tracker = createTracker({
        ids: sectionIds,
        fallback,
        idleMs: 160,
        capMs: 2000,
        getY: () => window.scrollY,
        // a section counts once its top passes this line (kept small so short, adjacent sections switch cleanly)
        getLine: () => Math.min(cache.get().viewportHeight * 0.4, 160),
        getTops: () => {
            const y = window.scrollY
            return cache.get().tops.map(top => (top === null ? null : top - y))
        },
        atBottom: () => {
            const m = cache.get()
            const y = window.scrollY
            return m.docHeight > m.viewportHeight + 10 && y > 0 && y + m.viewportHeight >= m.docHeight - 4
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
        cache.invalidate()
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
        if (observer) observer.disconnect()
        tracker.destroy()
    })

    // the homepage sections were just (re)mounted after a route change: measure again and recompute
    function refresh() {
        cache.invalidate()
        tracker.compute()
    }

    return {active, select: id => tracker.select(id), refresh}
}
