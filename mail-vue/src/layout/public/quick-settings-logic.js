// Pure helpers for the Appearance Quick Settings sheet (no Vue imports, easy to test).

// Open/close state. Remembers which trigger opened the sheet so focus can go back to it.
export function createQuickSettingsState() {
    let open = false
    let trigger = null
    return {
        get isOpen() {
            return open
        },
        get trigger() {
            return trigger
        },
        open(el) {
            open = true
            trigger = el || null
        },
        // returns the element focus should return to (or null)
        close() {
            const t = trigger
            open = false
            trigger = null
            return t
        },
        // returns {open, restore}: restore is the trigger to focus after closing
        toggle(el) {
            if (open) return {open: false, restore: this.close()}
            this.open(el)
            return {open: true, restore: null}
        },
    }
}

// A tap/click outside the sheet and outside every trigger closes it.
export function isOutsideTap(target, sheetEl, triggerEls = []) {
    if (!target) return false
    if (sheetEl && sheetEl.contains(target)) return false
    if (triggerEls.some(el => el && el.contains(target))) return false
    return true
}
