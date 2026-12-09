// Lite Mode hint: "Scrolling feels heavy? Switch to a lighter look."
// Pure logic (no Vue, no DOM): storage with fallbacks, eligibility, the jank meter and the scroll sampler.
// The composable (use-lite-hint.js) only wires browser events to these functions.

// ---------------------------------------------------------------------------------------------
// Rollout. The hint is DORMANT for everyone until the thresholds below have been calibrated on real phones.
// Calibrate with the hidden debug flag (see resolveMode), then flip this to true.
// ---------------------------------------------------------------------------------------------
export const ROLLOUT_ENABLED = false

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

const PARAM = 'liteHint'
const PARAM_VALUES = ['log', 'on', 'show', 'off', 'reset', 'clear']
const DEBUG_VALUES = ['log', 'on', 'show', 'off']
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

// log  : measure + console + overlay, never prompts (calibration)
// on   : same, and the prompt may appear on this device
// show : show the prompt right away (to look at the UI)
// off  : disabled
// none : follows ROLLOUT_ENABLED, silent
export function resolveMode(debugValue, rollout = ROLLOUT_ENABLED) {
    switch (debugValue) {
        case 'off':
            return {measure: false, log: false, overlay: false, allowPrompt: false, forceShow: false, measureAlways: false}
        case 'log':
            return {measure: true, log: true, overlay: true, allowPrompt: false, forceShow: false, measureAlways: true}
        case 'on':
            return {measure: true, log: true, overlay: true, allowPrompt: true, forceShow: false, measureAlways: true}
        case 'show':
            return {measure: true, log: true, overlay: true, allowPrompt: true, forceShow: true, measureAlways: true}
        default:
            return {measure: !!rollout, log: false, overlay: false, allowPrompt: !!rollout, forceShow: false, measureAlways: false}
    }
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
            if (disturbed) return {valid: false, reason: 'disturbed'}
            if (b.gaps > 1) return {valid: false, reason: 'stalls'}
            const duration = b.first !== null && b.last !== null ? b.last - b.first : 0
            if (duration < config.minBurstMs) return {valid: false, reason: 'short'}
            const deltas = b.deltas.slice(1) // the first interval is start-up
            if (deltas.length < config.minFrames) return {valid: false, reason: 'few-frames'}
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
    let disturbed = false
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
        env.onEnd(env.meter.endBurst({disturbed: disturbed || early}))
    }

    return {
        onScroll() {
            if (env.isHidden()) return
            if (idleTimer !== null) env.clearTimer(idleTimer)
            idleTimer = env.setTimer(end, env.idleMs)
            if (!bursting) {
                bursting = true
                disturbed = false
                startedAt = env.now()
                env.meter.startBurst()
                rafId = env.raf(tick)
            }
        },
        // resize / tab hidden during a burst: the numbers would mean nothing
        disturb() {
            if (bursting) disturbed = true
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
    if (!result.valid) return `burst ignored: ${result.reason}`
    const s = result.summary
    return `burst ${result.verdict}: ${s.frames} frames, ${s.fps.toFixed(0)} fps, jank ${(s.jankRatio * 100).toFixed(0)}%, p90 ${s.p90.toFixed(0)} ms`
}
