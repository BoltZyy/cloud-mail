<template>
  <div class="game">
    <h4 class="game-title">{{ t('playFocusTitle') }}</h4>
    <div class="chips" role="group" :aria-label="t('playFocusTitle')">
      <button v-for="m in PRESETS" :key="m" type="button" class="chip" :class="{'is-on': s.minutes === m}"
              :aria-pressed="s.minutes === m" :disabled="s.running" @click="choose(m)">
        {{ t('playFocusMinutes', {count: m}) }}
      </button>
    </div>
    <p class="clock" role="timer" aria-live="off">{{ clock }}</p>
    <p v-if="finished" class="game-result" role="status">{{ t('playFocusDone') }}</p>
    <div class="game-row">
      <button type="button" class="pub-btn game-btn" @click="toggle">{{ toggleLabel }}</button>
      <button type="button" class="pub-icon-btn game-btn" :disabled="!started" @click="reset">{{ t('playFocusReset') }}</button>
    </div>
  </div>
</template>

<script setup>
import {computed, onBeforeUnmount, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {fhStorage} from '@/utils/fh-storage.js'
import * as L from '@/views/home/play/play-logic.js'

const {t} = useI18n()
const PRESETS = L.FOCUS_PRESETS
const s = ref(L.focusIdle(L.normalizeFocusMinutes(fhStorage.get(L.KEY_FOCUS_MIN, 25))))
const now = ref(Date.now())
let tick = null

const started = computed(() => s.value.running || s.value.leftMs !== null)
const finished = computed(() => started.value && L.focusDone(s.value, now.value))
const clock = computed(() => L.formatClock(L.focusRemaining(s.value, now.value)))
const toggleLabel = computed(() => {
  if (s.value.running) return t('playFocusPause')
  return started.value ? t('playFocusResume') : t('playFocusStart')
})

function stopTicking() {
  clearInterval(tick)
  tick = null
}

function startTicking() {
  stopTicking()
  tick = setInterval(() => {
    now.value = Date.now()
    if (L.focusDone(s.value, now.value)) {
      s.value = {...s.value, running: false, endAt: null, leftMs: 0}
      stopTicking()
    }
  }, 500)
}

function choose(m) {
  if (s.value.running) return
  s.value = L.focusIdle(m)
  fhStorage.set(L.KEY_FOCUS_MIN, m)
}

function toggle() {
  now.value = Date.now()
  if (s.value.running) {
    s.value = L.focusPause(s.value, now.value)
    stopTicking()
    return
  }
  if (finished.value) s.value = {...s.value, leftMs: null}
  s.value = L.focusResume(s.value, now.value)
  startTicking()
}

function reset() {
  stopTicking()
  s.value = L.focusIdle(s.value.minutes)
  now.value = Date.now()
}

onBeforeUnmount(stopTicking)
</script>

<style scoped>
.game {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.game-title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--pub-heading);
}

.chips,
.game-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--pub-border);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.chip.is-on {
  border-color: transparent;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.chip:disabled {
  cursor: default;
  opacity: 0.6;
}

.clock {
  margin: 0;
  font-size: 40px;
  font-weight: 650;
  line-height: 1.1;
  color: var(--pub-strong);
  font-variant-numeric: tabular-nums;
}

.game-result {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--pub-strong);
}

.game-btn {
  min-height: 44px;
  font-size: 14px;
}

.game-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
