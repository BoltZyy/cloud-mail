function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function scrollToSection(id) {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start'})
}

export function scrollToTop() {
    window.scrollTo({top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth'})
}

// Exact scroll position for a section, honouring its CSS scroll-margin-top and clamped to what the page
// can actually reach. Short sections at the bottom therefore resolve to the maximum scroll.
export function getSectionTarget(id) {
    const el = document.getElementById(id)
    if (!el) return null
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    const doc = document.documentElement
    const max = Math.max(0, doc.scrollHeight - window.innerHeight)
    const y = el.getBoundingClientRect().top + window.scrollY - margin
    return Math.min(max, Math.max(0, Math.round(y)))
}

export function scrollToY(y) {
    window.scrollTo({top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth'})
}
