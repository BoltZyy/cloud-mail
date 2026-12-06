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
