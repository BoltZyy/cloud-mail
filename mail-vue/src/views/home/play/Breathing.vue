<template>
  <div class="game">
    <h4 class="game-title">{{ t('playBreathTitle') }}</h4>
    <div class="breath" :class="'is-' + phase.name" aria-hidden="true"/>
    <p class="breath-text" role="status" aria-live="polite">{{ text }}</p>
    <div class="game-row">
      <button type="button" class="pub-btn game-btn" @click="toggle">{{ running ? t('playBreathStop') : t('playBreathStart') }}</button>
    </div>
  </div>
</template>

<script setup>
import {computed, onBeforeUnmount, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import * as L from '@/views/home/play/play-logic.js'

const {t} = useI18n()
const running = ref(false)
const elapsed = ref(0)
const phase = ref(L.breathPhase(0))
let startedAt = 0
let tick = null

const text = computed(() => {
  if (phase.value.done) return t('playBreathDone')
  if (!running.value) return ''
  const key = {inhale: 'playBreathIn', hold: 'playBreathHold', exhale: 'playBreathOut'}[phase.value.name]
  return `${t(key)} · ${t('playBreathSeconds', {count: phase.value.left})}`
})

function stop() {
  clearInterval(tick)
  tick = null
  running.value = false
}

function toggle() {
  if (running.value) {
    stop()
    return
  }
  startedAt = Date.now()
  elapsed.value = 0
  phase.value = L.breathPhase(0)
  running.value = true
  tick = setInterval(() => {
    elapsed.value = Date.now() - startedAt
    phase.value = L.breathPhase(elapsed.value)
    if (phase.value.done) stop()
  }, 250)
}

onBeforeUnmount(stop)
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

.breath {
  width: 72px;
  height: 72px;
  margin: 4px auto;
  border-radius: 50%;
  border: 2px solid var(--pub-accent-text);
  background: var(--pub-accent-soft);
  transform: scale(0.7);
  transition: transform 4s ease-in-out;
}

/* one transition per phase change, never a loop; reduced motion turns it into an instant change */
.breath.is-inhale {
  transform: scale(1);
}

.breath.is-hold {
  transform: scale(1);
}

.breath.is-exhale {
  transform: scale(0.7);
  transition-duration: 6s;
}

.breath-text {
  margin: 0;
  min-height: 1.5em;
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  color: var(--pub-strong);
}

.game-row {
  display: flex;
  justify-content: center;
}

.game-btn {
  min-height: 44px;
  font-size: 14px;
}

@media (prefers-reduced-motion: reduce) {
  .breath {
    transition: none;
  }
}
</style>
