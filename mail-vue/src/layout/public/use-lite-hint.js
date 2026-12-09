import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import {useAppearanceStore} from '@/store/appearance.js'
import {useQuickSettings} from '@/layout/public/use-quick-settings.js'
import {useKeyboardOpen} from '@/layout/public/use-keyboard-open.js'
import {
    AUTO_DISMISS_MS,
    DONE_DISMISS_MS,
    METER,
    STORAGE_KEY,
    checkEligibility,
    createBurstSampler,
    createDecisionActions,
    createHintStorage,
    createJankMeter,
    formatBurstLine,
    isSuppressed,
    lowSpecHint,
    parseHintParam,
    resolveMode,
} from '@/layout/public/lite-hint-logic.js'

// Wires browser events to lite-hint-logic.js. While the feature is dormant (rollout off, no debug flag) nothing
// is listening at all: no scroll handler, no requestAnimationFrame.
export function useLiteHint() {
    const store = useAppearanceStore()
    const {open: quickSettingsOpen, openFrom} = useQuickSettings()
    const keyboardOpen = useKeyboardOpen()

    const phase = ref('idle') // 'idle' | 'ask' | 'done'
    const debugLines = ref([])
    // hidden while the Android keyboard is up (same signal as the dock) and while Quick Settings is open
    const visible = computed(() => phase.value !== 'idle' && !keyboardOpen.value && !quickSettingsOpen.value)

    let storage = null
    let mode = null
    let actions = null
    let meter = null
    let sampler = null
    let measuring = false
    let shownOnce = false
    let dismissTimer = 0
    let burstLines = []
    let modeName = 'rollout'

    const safe = fn => {
        try {
            return fn()
        } catch (e) {
            return undefined
        }
    }

    function signals() {
        const n = navigator
        return {deviceMemory: n.deviceMemory, hardwareConcurrency: n.hardwareConcurrency, saveData: !!(n.connection && n.connection.saveData)}
    }

    function eligibility() {
        return checkEligibility({
            decision: storage.readDecision(),
            now: Date.now(),
            preset: store.glass.preset,
            reduceTransparency: store.reduceTransparency,
            osReduceTransparency: !!safe(() => window.matchMedia('(prefers-reduced-transparency: reduce)').matches),
            blur: store.glass.blur,
            visible: document.visibilityState === 'visible',
            sessionDismissed: storage.sessionDismissed(),
        })
    }

    // calibration aid: a small on-screen readout (a phone has no console) plus console output
    function refreshDebug() {
        if (!mode.overlay) return
        const s = signals()
        const required = lowSpecHint(s) ? METER.requiredLowSpec : METER.required
        debugLines.value = [
            `lite-hint mode=${modeName} preset=${store.glass.preset} blur=${store.glass.blur} rtp=${store.reduceTransparency}`,
            `eligible=${eligibility().reason} mem=${s.deviceMemory ?? '?'} cores=${s.hardwareConcurrency ?? '?'} save=${s.saveData}`,
            `bad=${meter ? meter.badCount() : 0}/${METER.window} frames=${meter ? meter.totalFrames : 0} need=${required}`,
            ...burstLines,
        ]
    }

    function log(line) {
        if (!mode.log) return
        console.log('[lite-hint]', line)
        burstLines = [...burstLines, line].slice(-3)
        refreshDebug()
    }

    function clearDismissTimer() {
        clearTimeout(dismissTimer)
        dismissTimer = 0
    }

    function onScroll() {
        sampler.onScroll()
    }

    function disturb() {
        sampler.disturb()
    }

    function startMeasuring() {
        if (measuring) return
        measuring = true
        meter = createJankMeter()
        sampler = createBurstSampler({
            raf: cb => requestAnimationFrame(cb),
            caf: id => cancelAnimationFrame(id),
            setTimer: (fn, ms) => setTimeout(fn, ms),
            clearTimer: handle => clearTimeout(handle),
            now: () => performance.now(),
            isHidden: () => document.hidden,
            meter,
            loadedAt: 0, // performance.now() counts from page load
            idleMs: METER.idleMs,
            warmupMs: METER.warmupMs,
            onEnd,
        })
        window.addEventListener('scroll', onScroll, {passive: true})
        window.addEventListener('resize', disturb)
        document.addEventListener('visibilitychange', disturb)
        refreshDebug()
    }

    function stopMeasuring() {
        if (!measuring) return
        measuring = false
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', disturb)
        document.removeEventListener('visibilitychange', disturb)
        sampler.stop()
    }

    function onEnd(result) {
        log(formatBurstLine(result))
        if (!result.valid || shownOnce || !mode.allowPrompt) return
        const required = lowSpecHint(signals()) ? METER.requiredLowSpec : METER.required
        if (!meter.shouldPrompt(required)) return
        const e = eligibility()
        if (e.ok) show()
        else log(`prompt blocked: ${e.reason}`)
    }

    function show() {
        if (shownOnce) return
        shownOnce = true
        stopMeasuring()
        phase.value = 'ask'
        clearDismissTimer()
        // ignored for 15 s = hidden for this session only; no decision is stored
        dismissTimer = setTimeout(() => {
            storage.dismissForSession()
            phase.value = 'idle'
        }, AUTO_DISMISS_MS)
    }

    function close() {
        clearDismissTimer()
        phase.value = 'idle'
    }

    function accept() {
        clearDismissTimer()
        actions.accept()
        phase.value = 'done'
        dismissTimer = setTimeout(close, DONE_DISMISS_MS)
    }

    const snooze = () => {
        actions.snooze()
        close()
    }
    const never = () => {
        actions.never()
        close()
    }
    const undo = () => {
        actions.undo()
        close()
    }

    function adjust() {
        close()
        const trigger = [...document.querySelectorAll('[data-qs-trigger]')].find(el => el.offsetParent !== null)
        openFrom(trigger || null)
    }

    function onKeyDown(e) {
        if (e.key !== 'Escape' || quickSettingsOpen.value) return
        if (phase.value === 'ask') {
            storage.dismissForSession()
            close()
        } else if (phase.value === 'done') close()
    }

    // another tab answered: stop asking here too
    function onStorage(e) {
        if (e.key === STORAGE_KEY && phase.value === 'ask' && isSuppressed(storage.readDecision(), Date.now())) close()
    }

    watch(phase, value => {
        if (value === 'idle') document.removeEventListener('keydown', onKeyDown)
        else document.addEventListener('keydown', onKeyDown)
    })

    // the user changed the look themselves (Quick Settings, Settings): stop asking
    watch(() => [store.glass.preset, store.reduceTransparency, store.glass.blur], () => {
        if (!mode || !mode.measure) return
        const e = eligibility()
        if (phase.value === 'ask' && !e.ok && e.reason !== 'hidden') close()
        if (!e.ok && measuring && !mode.measureAlways) stopMeasuring()
        refreshDebug()
    })

    onMounted(() => {
        storage = createHintStorage({
            local: safe(() => window.localStorage),
            session: safe(() => window.sessionStorage),
        })
        // ?liteHint=log|on|show|off|reset|clear, handy on a phone without a console
        const param = parseHintParam(location.search)
        if (param.value) {
            storage.applyParam(param.value)
            history.replaceState(history.state, '', location.pathname + param.cleanSearch + location.hash)
        }
        const debugValue = storage.readDebug()
        mode = resolveMode(debugValue)
        modeName = debugValue || 'rollout'
        actions = createDecisionActions({applyPreset: name => store.applyPreset(name), storage})
        if (!mode.measure) return // dormant: nothing is attached

        window.addEventListener('storage', onStorage)
        if (mode.measureAlways || eligibility().ok) startMeasuring()
        else refreshDebug()
        if (mode.forceShow) setTimeout(show, 800)
    })

    onBeforeUnmount(() => {
        clearDismissTimer()
        stopMeasuring()
        window.removeEventListener('storage', onStorage)
        document.removeEventListener('keydown', onKeyDown)
    })

    return {phase, visible, debugLines, accept, snooze, never, undo, adjust}
}
