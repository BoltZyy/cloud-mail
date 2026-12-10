// Lite Mode hint: "Scrolling feels heavy? Switch to a lighter look."
// Pure logic (no Vue, no DOM): storage with fallbacks, eligibility, the jank meter and the scroll sampler.
// The composable (use-lite-hint.js) only wires browser events to these functions.

// ---------------------------------------------------------------------------------------------
// Rollout. ENABLED after calibration on a real phone: healthy scrolling (58-61 fps, 0% jank) never triggers, and
// ?liteHint=stress showed the whole path (measure -> trigger -> prompt) working end to end.
// Kill switch for everyone: set this back to false (the hint then does nothing and attaches nothing).
// Per device: ?liteHint=off. The thresholds in METER were calibrated on a single device; adjust them with
// ?liteHint=log on more phones if needed.
// ---------------------------------------------------------------------------------------------
export const ROLLOUT_ENABLED = true

export const STORAGE_KEY = 'appearance-hint'          // {v:1, choice, at} - separate from the 'appearance' state
export const DEBUG_KEY = 'appearance-hint-debug'      // log | on | show | off
export const SESSION_KEY = 'appearance-hint-session'  // "dismissed for this session"
export const DAY_MS = 24 * 60 * 60 * 1000
export const SNOOZE_MS = 30 * DAY_MS
export const AUTO_DISMISS_MS = 15000
export const DONE_DISMISS_MS = 8000

// Provisional thresholds: a first guess, to be calibrated with the debug overlay.
export const METER = {
    warmupMs: 2000,        // ignore scrolling right after load (hydration, first paint)
    idleMs: 150,           // a scroll burst ends this long after the last scroll event
    minBurstMs: 600,       // shorter bursts say nothing
    minFrames: 20,
    gapMs: 250,            // a longer gap between frames is a stall (tab switch, GC), not jank
    jankDeltaMs: 34,       // a frame slower than this is below ~30 fps
    badRatio: 0.25,        // >= 25% janky frames ...
    badP90Ms: 40,          // ... or 10% of frames at 40 ms or worse = a bad burst
    cappedMedianMin: 30,   // a steady ~30 fps is a capped display / power saver, not our rendering
    cappedMedianMax: 37,
    cappedSpreadMs: 6,
    window: 4,             // judge the last 4 valid bursts
    totalFramesMin: 90,
    required: 2,           // bad bursts needed ...
    requiredLowSpec: 1,    // ... or 1 when static hints also say "low spec" (hints never trigger on their own)
}

// stress mode (debug only): every frame during a scroll burst is held up by this long, to imitate a slow phone
export const STRESS_BLOCK_MS = 45
// a resize is only treated as a disturbance when it is not just the mobile browser's toolbar sliding in or out
export const RESIZE_DISRUPT_PX = 150

const PARAM = 'liteHint'
const PARAM_VALUES = ['log', 'on', 'show', 'stress', 'off', 'reset', 'clear']
const DEBUG_VALUES = ['log', 'on', 'show', 'stress', 'off']
const CHOICES = ['accepted', 'snoozed', 'never']

// ?liteHint=log|on|show|off|reset|clear  (handy on a phone, where there is no console)
export function parseHintParam(search) {
    const raw = typeof search === 'string' ? search : ''
    const params = new URLSearchParams(raw.startsWith('?') ? raw.slice(1) : raw)
    const value = params.get(PARAM)
    if (!PARAM_VALUES.includes(value)) return {value: null, cleanSearch: raw}
    params.delete(PARAM)
    const rest = params.toString()
    return {value, cleanSearch: rest ? `?${rest}` : ''}
}

// log    : measure + console + overlay, never prompts (calibration)
// on     : same, and the prompt may appear on this device
// stress : like "on", but frames are artificially slowed during scrolling, to watch the whole path
//          (measure -> trigger -> prompt) work on a phone that is actually fast
// show   : show the prompt right away (to look at the UI)
// off    : disabled
// none   : follows ROLLOUT_ENABLED, silent
export function resolveMode(debugValue, rollout = ROLLOUT_ENABLED) {
    switch (debugValue) {
        case 'off':
            return {measure: false, log: false, overlay: false, allowPrompt: false, forceShow: false, measureAlways: false, stress: false}
        case 'log':
            return {measure: true, log: true, overlay: true, allowPrompt: false, forceShow: false, measureAlways: true, stress: false}
        case 'on':
            return {measure: true, log: true, overlay: true, allowPrompt: true, forceShow: false, measureAlways: true, stress: false}
        case 'stress':
            return {measure: true, log: true, overlay: true, allowPrompt: true, forceShow: false, measureAlways: true, stress: true}
        case 'show':
            return {measure: true, log: true, overlay: true, allowPrompt: true, forceShow: true, measureAlways: true, stress: false}
        default:
            return {measure: !!rollout, log: false, overlay: false, allowPrompt: !!rollout, forceShow: false, measureAlways: false, stress: false}
    }
}

// Android Chrome resizes the viewport (and fires `resize`) when the address bar slides away while scrolling.
// That is not a reason to throw the burst away: only a width change (rotation, window resize) or a big height
// change (on-screen keyboard) disturbs the measurement. prev/next: {w, h}.
export function classifyResize(prev, next, threshold = RESIZE_DISRUPT_PX) {
    const dw = next.w - prev.w
    const dh = next.h - prev.h
    const sign = n => (n > 0 ? `+${n}` : `${n}`)
    if (dw !== 0) return {disruptive: true, label: `resize w${sign(dw)}`}
    if (Math.abs(dh) > threshold) return {disruptive: true, label: `resize h${sign(dh)}`}
    return {disruptive: false, label: `h${sign(dh)}`}
}

// ---------------------------------------------------------------------------------------------
// Storage: localStorage -> sessionStorage -> memory. Any of them may throw (private mode, quota, blocked).
// ---------------------------------------------------------------------------------------------
export function createHintStorage({local, session, now = () => Date.now()} = {}) {
    const memory = new Map()
    const sessionMemory = new Map()
    const attempt = fn => {
        try {
            return {ok: true, value: fn()}
        } catch (e) {
            return {ok: false}
        }
    }

    function get(key) {
        for (const store of [local, session]) {
            if (!store) continue
            const r = attempt(() => store.getItem(key))
            if (r.ok && r.value !== null && r.value !== undefined) return r.value
        }
        return memory.has(key) ? memory.get(key) : null
    }

    function set(key, value) {
        for (const store of [local, session]) {
            if (!store) continue
            if (attempt(() => store.setItem(key, value)).ok) {
                memory.delete(key)
                return
            }
        }
        memory.set(key, value)
    }

    function remove(key) {
        for (const store of [local, session]) if (store) attempt(() => store.removeItem(key))
        memory.delete(key)
    }

    return {
        // a stored decision; anything unreadable or malformed counts as "no decision yet"
        readDecision() {
            const raw = get(STORAGE_KEY)
            if (!raw) return null
            const parsed = attempt(() => JSON.parse(raw))
            const d = parsed.ok ? parsed.value : null
            if (d && d.v === 1 && CHOICES.includes(d.choice) && Number.isFinite(d.at)) return {choice: d.choice, at: d.at}
            return null
        },
        writeDecision(choice, at = now()) {
            set(STORAGE_KEY, JSON.stringify({v: 1, choice, at}))
        },
        clearDecision() {
            remove(STORAGE_KEY)
        },
        readDebug() {
            const v = get(DEBUG_KEY)
            return DEBUG_VALUES.includes(v) ? v : null
        },
        writeDebug(value) {
            if (DEBUG_VALUES.includes(value)) set(DEBUG_KEY, value)
        },
        clearDebug() {
            remove(DEBUG_KEY)
        },
        // "dismissed for this session" lives in sessionStorage only (never in localStorage)
        sessionDismissed() {
            if (session) {
                const r = attempt(() => session.getItem(SESSION_KEY))
                if (r.ok && r.value === '1') return true
            }
            return sessionMemory.get(SESSION_KEY) === '1'
        },
        dismissForSession() {
            if (session && attempt(() => session.setItem(SESSION_KEY, '1')).ok) return
            sessionMemory.set(SESSION_KEY, '1')
        },
        clearSession() {
            if (session) attempt(() => session.removeItem(SESSION_KEY))
            sessionMemory.delete(SESSION_KEY)
        },
        // applies a parsed ?liteHint= value; returns nothing, the caller re-reads readDebug()
        applyParam(value) {
            if (value === 'reset') {
                this.clearDecision()
                this.clearSession()
            } else if (value === 'clear') {
                this.clearDebug()
            } else {
                this.writeDebug(value)
            }
        },
    }
}

export function isSuppressed(decision, nowMs) {
    if (!decision) return false
    if (decision.choice === 'accepted' || decision.choice === 'never') return true
    if (decision.choice === 'snoozed') return nowMs - decision.at < SNOOZE_MS
    return false
}

// May the prompt be shown right now? Returns {ok, reason}.
export function checkEligibility(ctx) {
    if (isSuppressed(ctx.decision, ctx.now)) return {ok: false, reason: 'decision'}
    if (ctx.sessionDismissed) return {ok: false, reason: 'session-dismissed'}
    if (ctx.preset !== 'default') return {ok: false, reason: 'preset-not-default'}
    if (ctx.reduceTransparency) return {ok: false, reason: 'reduce-transparency'}
    if (ctx.osReduceTransparency) return {ok: false, reason: 'os-reduce-transparency'}
    if (ctx.blur <= (ctx.noBlurMax ?? 2)) return {ok: false, reason: 'filter-off'}
    if (!ctx.visible) return {ok: false, reason: 'hidden'}
    return {ok: true, reason: 'ok'}
}

// Static hints (Chromium only for deviceMemory). They only lower the bar, they never trigger the prompt alone.
export function lowSpecHint({deviceMemory, hardwareConcurrency, saveData} = {}) {
    if (saveData === true) return true
    if (typeof deviceMemory === 'number' && deviceMemory <= 2) return true
    if (typeof hardwareConcurrency === 'number' && hardwareConcurrency > 0 && hardwareConcurrency <= 4) return true
    return false
}

// ---------------------------------------------------------------------------------------------
// Jank meter
// ---------------------------------------------------------------------------------------------
function percentile(sorted, p) {
    if (!sorted.length) return 0
    const i = Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))
    return sorted[i]
}

export function summarizeBurst(deltas, config = METER) {
    const sorted = [...deltas].sort((a, b) => a - b)
    const frames = sorted.length
    const sum = sorted.reduce((a, b) => a + b, 0)
    const avg = frames ? sum / frames : 0
    const median = percentile(sorted, 0.5)
    const p10 = percentile(sorted, 0.1)
    const p90 = percentile(sorted, 0.9)
    const janky = sorted.filter(d => d > config.jankDeltaMs).length
    const spread = p90 - p10
    return {
        frames,
        avgMs: avg,
        fps: avg ? 1000 / avg : 0,
        median,
        p90,
        spread,
        jankRatio: frames ? janky / frames : 0,
        capped: median >= config.cappedMedianMin && median <= config.cappedMedianMax && spread < config.cappedSpreadMs,
    }
}

export function classifyBurst(summary, config = METER) {
    if (summary.capped) return 'capped'
    if (summary.jankRatio >= config.badRatio || summary.p90 >= config.badP90Ms) return 'bad'
    return 'good'
}

export function createJankMeter(config = METER) {
    let burst = null
    const history = []
    let totalFrames = 0

    return {
        startBurst() {
            burst = {first: null, last: null, deltas: [], gaps: 0}
        },
        // t: the rAF timestamp
        frame(t) {
            if (!burst) return
            if (burst.last === null) burst.first = t
            else if (t - burst.last > config.gapMs) burst.gaps++
            else burst.deltas.push(t - burst.last)
            burst.last = t
        },
        endBurst({disturbed = false} = {}) {
            const b = burst
            burst = null
            if (!b) return {valid: false, reason: 'no-burst'}
            // `disturbed` may be a reason string (e.g. "resize h+320", "tab hidden", "warm-up")
            if (disturbed) return {valid: false, reason: 'disturbed', detail: typeof disturbed === 'string' ? disturbed : ''}
            if (b.gaps > 1) return {valid: false, reason: 'stalls', detail: `${b.gaps} stalls`}
            const duration = b.first !== null && b.last !== null ? b.last - b.first : 0
            if (duration < config.minBurstMs) return {valid: false, reason: 'short', detail: `${Math.round(duration)} ms`}
            const deltas = b.deltas.slice(1) // the first interval is start-up
            if (deltas.length < config.minFrames) return {valid: false, reason: 'few-frames', detail: `${deltas.length} frames`}
            const summary = summarizeBurst(deltas, config)
            const verdict = classifyBurst(summary, config)
            if (verdict !== 'capped') {
                history.push(verdict)
                if (history.length > config.window) history.shift()
                totalFrames += summary.frames
            }
            return {valid: true, verdict, summary}
        },
        badCount() {
            return history.filter(v => v === 'bad').length
        },
        get totalFrames() {
            return totalFrames
        },
        shouldPrompt(required = config.required) {
            return this.badCount() >= required && totalFrames >= config.totalFramesMin
        },
    }
}

// ---------------------------------------------------------------------------------------------
// Burst sampler: requestAnimationFrame runs ONLY while the user is actually scrolling, and stops
// idleMs after the last scroll event. There is no always-on loop.
// env: {raf, caf, setTimer, clearTimer, now, isHidden, meter, loadedAt, idleMs, warmupMs, onEnd(result)}
// ---------------------------------------------------------------------------------------------
export function createBurstSampler(env) {
    let bursting = false
    let rafId = 0
    let idleTimer = null
    let disturbed = ''
    let startedAt = 0

    function tick(t) {
        rafId = 0
        if (!bursting) return
        env.meter.frame(t)
        rafId = env.raf(tick)
    }

    function end() {
        idleTimer = null
        bursting = false
        if (rafId) {
            env.caf(rafId)
            rafId = 0
        }
        const early = startedAt - env.loadedAt < env.warmupMs
        env.onEnd(env.meter.endBurst({disturbed: disturbed || (early ? 'warm-up' : '')}))
    }

    return {
        onScroll() {
            if (env.isHidden()) return
            if (idleTimer !== null) env.clearTimer(idleTimer)
            idleTimer = env.setTimer(end, env.idleMs)
            if (!bursting) {
                bursting = true
                disturbed = ''
                startedAt = env.now()
                env.meter.startBurst()
                rafId = env.raf(tick)
            }
        },
        // resize / tab hidden during a burst: the numbers would mean nothing
        // reason: shown in the debug panel; the first reason of a burst wins
        disturb(reason = 'disturbance') {
            if (bursting && !disturbed) disturbed = reason
        },
        get active() {
            return bursting
        },
        stop() {
            if (idleTimer !== null) env.clearTimer(idleTimer)
            idleTimer = null
            if (rafId) env.caf(rafId)
            rafId = 0
            bursting = false
        },
    }
}

// What to do when a scroll burst has just ended. Pure, so the whole path "frames -> trigger -> prompt" can be tested.
// Returns {action: 'none' | 'show' | 'blocked', reason}.
export function decideAfterBurst({result, shownOnce, allowPrompt, shouldPrompt, eligibility}) {
    if (!result.valid || shownOnce || !allowPrompt || !shouldPrompt) return {action: 'none', reason: ''}
    if (eligibility.ok) return {action: 'show', reason: ''}
    return {action: 'blocked', reason: eligibility.reason}
}

// ---------------------------------------------------------------------------------------------
// What each button does. Only the appearance preset and the stored decision change; Reduce Transparency is never touched.
// ---------------------------------------------------------------------------------------------
export function createDecisionActions({applyPreset, storage, now = () => Date.now()}) {
    return {
        accept() {
            applyPreset('minimal')
            storage.writeDecision('accepted', now())
        },
        // eligibility guarantees the previous look was the Default preset
        undo() {
            applyPreset('default')
            storage.writeDecision('never', now())
        },
        snooze() {
            storage.writeDecision('snoozed', now())
        },
        never() {
            storage.writeDecision('never', now())
        },
    }
}

export function formatBurstLine(result) {
    if (!result.valid) return `burst ignored: ${result.reason}${result.detail ? ` (${result.detail})` : ''}`
    const s = result.summary
    return `burst ${result.verdict}: ${s.frames} frames, ${s.fps.toFixed(0)} fps, jank ${(s.jankRatio * 100).toFixed(0)}%, p90 ${s.p90.toFixed(0)} ms`
}

// ---------------------------------------------------------------------------------------------
// Debug panel text (only ever built when a debug flag is set)
// ---------------------------------------------------------------------------------------------
const HINTS = {
    'preset-not-default': 'pick the Default preset (Quick Settings) to let the prompt appear',
    'reduce-transparency': 'turn Reduce transparency off',
    'os-reduce-transparency': 'the OS asks for reduced transparency',
    'filter-off': 'blur is already off (Minimal)',
    decision: 'a decision is stored: use ?liteHint=reset',
    'session-dismissed': 'dismissed for this session: reload the tab',
    hidden: 'the tab is not visible',
}

export function blockHint(reason) {
    return HINTS[reason] || ''
}

// One clear status line: where is the pipeline right now?
export function describeStatus(s) {
    if (s.shown) return 'PROMPT SHOWN'
    if (s.forced) return 'FORCED SHOW (?liteHint=show)'
    if (s.triggerReached) {
        if (!s.allowPrompt) return 'TRIGGER REACHED (log mode: no prompt)'
        if (s.eligibility.ok) return 'TRIGGER REACHED -> showing prompt'
        return `TRIGGER REACHED but BLOCKED: ${s.eligibility.reason}`
    }
    if (s.measuring) return s.allowPrompt && !s.eligibility.ok ? `MEASURING (prompt blocked: ${s.eligibility.reason})` : 'MEASURING'
    return 'IDLE'
}

// s: {modeName, stress, allowPrompt, preset, blur, rtp, eligibility, signals, required, badCount, totalFrames,
//     measuring, shown, forced, triggerReached, bursts[], lastIgnored, tolerated{count,last}}
export function buildDebugLines(s, config = METER) {
    const lines = [
        `LITE HINT DEBUG  mode=${s.modeName}${s.stress ? ` (stress +${STRESS_BLOCK_MS} ms/frame)` : ''}`,
        `STATUS: ${describeStatus(s)}`,
        `preset=${s.preset} blur=${s.blur} rtp=${s.rtp} eligible=${s.eligibility.reason}`,
        `trigger: bad ${s.badCount}/${s.required} | frames ${s.totalFrames}/${config.totalFramesMin} | last ${config.window} bursts`,
        `device: mem=${s.signals.deviceMemory ?? '?'} cores=${s.signals.hardwareConcurrency ?? '?'} save=${s.signals.saveData}`,
    ]
    const hint = !s.eligibility.ok && s.allowPrompt ? blockHint(s.eligibility.reason) : ''
    if (hint) lines.push(`hint: ${hint}`)
    for (const b of s.bursts) lines.push(b)
    if (s.lastIgnored) lines.push(s.lastIgnored)
    if (s.tolerated && s.tolerated.count) lines.push(`resizes tolerated: ${s.tolerated.count} (last ${s.tolerated.last})`)
    return lines
}
