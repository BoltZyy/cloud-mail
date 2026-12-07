// Pure helpers for the navigation (no Vue imports, so they are easy to test).

// ids: section ids in page order, tops: matching getBoundingClientRect().top values (null = element missing).
// The active section is the last one whose top has passed `line`; at the very bottom of the page the last one wins.
export function pickActive(ids, tops, line, fallback, atBottom) {
    if (atBottom && ids.length) return ids[ids.length - 1]
    let current = fallback
    ids.forEach((id, i) => {
        if (tops[i] !== null && tops[i] !== undefined && tops[i] <= line) current = id
    })
    return current
}

const NON_TEXT_INPUTS = ['button', 'checkbox', 'radio', 'submit', 'reset', 'range', 'file', 'color', 'image']

// True for elements that can bring up the on-screen keyboard.
export function isTextField(el) {
    if (!el || !el.tagName || el.disabled) return false
    const tag = el.tagName
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true
    if (tag === 'INPUT') return !NON_TEXT_INPUTS.includes((el.type || 'text').toLowerCase())
    return !!el.isContentEditable
}

// The visual viewport shrinks a lot when the keyboard opens. A pinch-zoom also shrinks it, hence the scale check.
export function isKeyboardOpen({innerHeight, viewportHeight, scale}, threshold = 150) {
    return (scale || 1) <= 1.01 && innerHeight - viewportHeight > threshold
}
