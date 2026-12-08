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

// ---------------------------------------------------------------------------------------------
// Section tracker. After a click the chosen tab is "pinned": scroll updates cannot pull the active
// tab back while the page is still travelling there, and once it has arrived the pin holds until
// the user scrolls away from the landing spot. This matters for short sections near the bottom of
// the page (e.g. Community), which can never be scrolled to the top of the screen: the page stops at
// its maximum scroll, and without the pin the detection could jump to the previous section.
// ---------------------------------------------------------------------------------------------

export const PIN_RELEASE_PX = 24

// pin: {id, settled, y} | null. Returns the pinned id while the pin holds, otherwise releases it.
export function applyPin(pin, scrollY) {
    if (!pin) return {pin: null, id: null}
    if (!pin.settled) return {pin, id: pin.id}
    if (Math.abs(scrollY - pin.y) <= PIN_RELEASE_PX) return {pin, id: pin.id}
    return {pin: null, id: null}
}

// env: {ids, fallback, idleMs, capMs, getY(), getLine(), getTops(), atBottom(), setActive(id), setTimer(fn, ms), clearTimer(handle)}
export function createTracker(env) {
    let pin = null
    let idleTimer = null
    let capTimer = null

    function clearTimers() {
        if (idleTimer !== null) env.clearTimer(idleTimer)
        if (capTimer !== null) env.clearTimer(capTimer)
        idleTimer = null
        capTimer = null
    }

    function settle() {
        clearTimers()
        if (pin) {
            pin.settled = true
            pin.y = env.getY()
        }
    }

    function restartIdle() {
        if (idleTimer !== null) env.clearTimer(idleTimer)
        idleTimer = env.setTimer(settle, env.idleMs)
    }

    function compute() {
        const held = applyPin(pin, env.getY())
        pin = held.pin
        if (held.id) {
            env.setActive(held.id)
            return
        }
        env.setActive(pickActive(env.ids, env.getTops(), env.getLine(), env.fallback, env.atBottom()))
    }

    return {
        compute,
        // a tab was clicked; the page is about to scroll (or is already at the target)
        select(id) {
            clearTimers()
            pin = {id, settled: false, y: 0}
            env.setActive(id)
            restartIdle()
            capTimer = env.setTimer(settle, env.capMs)
        },
        // true while the page is still travelling to a clicked tab
        get travelling() {
            return !!pin && !pin.settled
        },
        onScroll() {
            if (pin && !pin.settled) restartIdle()
            else compute()
        },
        // wheel / touch / keyboard scrolling by the user cancels a pending pin
        onUserInput() {
            if (pin && !pin.settled) {
                clearTimers()
                pin = null
                compute()
            }
        },
        destroy() {
            clearTimers()
            pin = null
        },
    }
}

// ---------------------------------------------------------------------------------------------
// Layout cache. Reading section positions (getBoundingClientRect / scrollHeight) forces layout, so it is
// done once and reused for every scroll frame; per frame only arithmetic against window.scrollY remains.
// read() -> {tops: absolute document Y per section (null = element missing), docHeight, viewportHeight}.
// A read with a missing section is only kept for retryMs (the route component may not be mounted yet).
// ---------------------------------------------------------------------------------------------
export function createLayoutCache(read, {now = () => Date.now(), retryMs = 250} = {}) {
    let data = null
    let readAt = 0
    let complete = false
    return {
        invalidate() {
            data = null
        },
        get() {
            if (data && (complete || now() - readAt < retryMs)) return data
            data = read()
            readAt = now()
            complete = data.tops.every(t => t !== null)
            return data
        },
    }
}
