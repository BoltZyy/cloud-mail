<template>
  <div class="tool">
    <h4 class="tool-title">{{ t('playDuoTitle') }}</h4>
    <input v-model="first" class="tool-input" type="text" :maxlength="MAX_NAME" autocomplete="off"
           :aria-label="t('playDuoFirst')" :placeholder="t('playDuoFirst')" @input="clear">
    <input v-model="second" class="tool-input" type="text" :maxlength="MAX_NAME" autocomplete="off"
           :aria-label="t('playDuoSecond')" :placeholder="t('playDuoSecond')" @input="clear" @keyup.enter="check">
    <button type="button" class="pub-btn tool-btn" @click="check">{{ t('playDuoCheck') }}</button>
    <p class="tool-text" aria-live="polite">
      <template v-if="error">{{ t('playDuoEmpty') }}</template>
      <template v-else-if="score !== null">
        {{ t('playDuoScore', {score}) }}
        <span v-if="move">{{ t(move === 'up' ? 'playWentUp' : 'playWentDown') }}</span>
      </template>
    </p>
    <button v-if="score !== null" type="button" class="pub-btn tool-btn" @click="reroll">{{ t('playReroll') }}</button>
  </div>
</template>

<script setup>
import {ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {MAX_NAME, rerollDuo, startDuo, trend} from '@/views/home/play/tools-logic.js'

const {t} = useI18n()
const first = ref('')
const second = ref('')
const score = ref(null)
const move = ref(null)
const error = ref(false)

function clear() {
  score.value = null
  move.value = null
  error.value = false
}

function check() {
  clear()
  const result = startDuo(first.value, second.value)
  if (result.error) error.value = true
  else score.value = result.score
}

function reroll() {
  const previous = score.value
  score.value = rerollDuo(Math.random, previous)
  move.value = trend(previous, score.value)
}
</script>

<style scoped>
.tool {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.tool-title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--pub-heading);
}

.tool-text {
  margin: 0;
  min-height: 1.5em;
  font-size: 14px;
  line-height: 1.45;
  color: var(--pub-strong);
  overflow-wrap: anywhere;
}

.tool-input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  font: inherit;
  font-size: 16px;
}

.tool-btn {
  justify-self: start;
  min-height: 44px;
  font-size: 14px;
}
</style>
