<template>
  <div class="game">
    <h4 class="game-title">{{ t('playReactionTitle') }}</h4>
    <button type="button" class="reaction" :class="'is-' + state.phase" @click="tap">
      {{ label }}
    </button>
    <div class="game-row">
      <span v-if="best !== null" class="game-stat">{{ t('playReactionBest', {ms: best}) }}</span>
    </div>
  </div>
</template>

<script setup>
import {computed, onBeforeUnmount, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {fhStorage} from '@/utils/fh-storage.js'
import * as L from '@/views/home/play/play-logic.js'

const {t} = useI18n()
const best = ref(L.parseReactionBest(fhStorage.get(L.KEY_REACTION_BEST, null)))
const state = ref(L.reactionIdle())
let timer = null

const label = computed(() => {
  switch (state.value.phase) {
    case 'waiting': return t('playReactionWait')
    case 'ready': return t('playReactionTap')
    case 'early': return t('playReactionEarly')
    case 'result': return t('playReactionResult', {ms: state.value.ms})
    default: return t('playReactionStart')
  }
})

function clear() {
  clearTimeout(timer)
  timer = null
}

function tap() {
  const now = Date.now()
  const r = L.reactionTap(state.value, now, Math.random)
  if (r.cancel) clear()
  if (r.schedule) {
    clear()
    timer = setTimeout(() => {
      timer = null
      state.value = L.reactionReady(state.value, Date.now())
    }, r.schedule)
  }
  state.value = r.state
  if (r.result !== undefined) {
    const next = L.betterBest(best.value, r.result)
    if (next !== best.value) {
      best.value = next
      fhStorage.set(L.KEY_REACTION_BEST, next)
    }
  }
}

onBeforeUnmount(clear)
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

.game-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.game-stat {
  font-size: 13px;
  color: var(--pub-subtle);
}

.reaction {
  width: 100%;
  min-height: 96px;
  padding: 16px;
  border: 1px solid var(--pub-border-input);
  border-radius: 16px;
  background: var(--pub-control);
  color: var(--pub-strong);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  overflow-wrap: anywhere;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.reaction.is-waiting {
  background: var(--pub-input);
  color: var(--pub-subtle);
}

.reaction.is-ready {
  background: var(--pub-accent);
  border-color: transparent;
  color: var(--pub-on-accent);
}

.reaction.is-early {
  border-color: var(--pub-danger);
  color: var(--pub-danger);
}

.reaction:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}
</style>
