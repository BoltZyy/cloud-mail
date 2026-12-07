import {onBeforeUnmount, onMounted, ref} from 'vue'
import {pickActive} from '@/layout/public/nav-logic.js'

// Tracks which homepage section is in view. After a click, select() sets the active item
// immediately and ignores scroll updates for a moment so the indicator does not flicker
// through the sections the page scrolls past.
export function useActiveSection(sectionIds, fallback = 'home') {
    const active = ref(fallback)
    let frame = 0
    let lockTimer = 0
    let locked = false

    function compute() {
        frame = 0
        if (locked) return
        const line = window.innerHeight * 0.4
        const tops = sectionIds.map(id => {
            const el = document.getElementById(id)
            return el ? el.getBoundingClientRect().top : null
        })
        const doc = document.documentElement
        const scrollable = doc.scrollHeight > window.innerHeight + 10
        const atBottom = scrollable && window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 4
        active.value = pickActive(sectionIds, tops, line, fallback, atBottom)
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(compute)
    }

    function select(id) {
        active.value = id
        locked = true
        clearTimeout(lockTimer)
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        lockTimer = setTimeout(() => {
            locked = false
            compute()
        }, reduce ? 80 : 900)
    }

    onMounted(() => {
        window.addEventListener('scroll', schedule, {passive: true})
        window.addEventListener('resize', schedule)
        compute()
    })

    onBeforeUnmount(() => {
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
        cancelAnimationFrame(frame)
        clearTimeout(lockTimer)
    })

    return {active, select}
}
