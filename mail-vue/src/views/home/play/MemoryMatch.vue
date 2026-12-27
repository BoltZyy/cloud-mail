<template>
  <div class="game">
    <h4 class="game-title">{{ t('playMemoryTitle') }}</h4>
    <p class="game-hint">{{ t('playMemoryHint') }}</p>
    <ul class="mem-grid">
      <li v-for="(card, i) in state.cards" :key="card.id">
        <button type="button" class="mem-card" :class="{'is-open': card.open || card.matched, 'is-matched': card.matched}"
                :disabled="card.matched || state.locked" :aria-label="cardLabel(card, i)" @click="pick(i)">
          <span aria-hidden="true">{{ card.open || card.matched ? card.value : '' }}</span>
        </button>
      </li>
    </ul>
    <div class="game-row">
      <span class="game-stat">{{ t('playMoves', {count: state.moves}) }}</span>
      <span v-if="best !== null" class="game-stat">{{ t('playBest', {count: best}) }}</span>
      <button type="button" class="pub-btn game-btn" @click="restart">{{ t('playRestart') }}</button>
    </div>
    <p v-if="done" class="game-result" role="status">{{ t('playMemoryDone', {count: state.moves}) }}</p>
  </div>
</template>

<script setup>
import {computed, onBeforeUnmount, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {fhStorage} from '@/utils/fh-storage.js'
import * as L from '@/views/home/play/play-logic.js'

const {t} = useI18n()
const best = ref(L.parseMemoryBest(fhStorage.get(L.KEY_MEMORY_BEST, null)))
const state = ref(L.newMemory(Math.random))
const done = computed(() => L.memoryDone(state.value))
let hideTimer = null

function cardLabel(card, i) {
  return card.open || card.matched ? t('playCardOpen', {value: card.value}) : t('playCardHidden', {n: i + 1})
}

function pick(i) {
  state.value = L.flipMemory(state.value, i)
  if (state.value.locked && hideTimer === null) {
    hideTimer = setTimeout(() => {
      hideTimer = null
      state.value = L.hideMemory(state.value)
    }, 800)
  }
  if (L.memoryDone(state.value)) {
    const next = L.betterBest(best.value, state.value.moves)
    if (next !== best.value) {
      best.value = next
      fhStorage.set(L.KEY_MEMORY_BEST, next)
    }
  }
}

function restart() {
  clearTimeout(hideTimer)
  hideTimer = null
  state.value = L.newMemory(Math.random)
}

onBeforeUnmount(() => clearTimeout(hideTimer))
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

.game-hint,
.game-stat {
  margin: 0;
  font-size: 13px;
  color: var(--pub-subtle);
}

.game-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.game-btn {
  min-height: 40px;
  font-size: 14px;
}

.game-result {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--pub-strong);
}

.mem-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mem-card {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 1;
  min-height: 44px;
  padding: 0;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-strong);
  font: inherit;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.mem-card.is-open {
  background: var(--pub-surface-elevated);
  border-color: var(--pub-border-strong);
}

.mem-card.is-matched {
  background: var(--pub-accent-soft);
  border-color: var(--pub-accent-text);
  color: var(--pub-accent-text);
}

.mem-card:disabled {
  cursor: default;
}

.mem-card:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}
</style>
