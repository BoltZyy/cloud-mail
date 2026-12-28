<template>
  <div class="tool">
    <h4 class="tool-title">{{ t('playMeterTitle') }}</h4>
    <p class="tool-text">{{ t('playMeterHint') }}</p>
    <div v-for="(meter, id) in METERS" :key="id" class="tool">
      <p class="tool-text" aria-live="polite">
        {{ t('playMeter_' + id) }}:
        <strong v-if="values[id] !== undefined">{{ values[id] }}{{ meter.unit }}</strong>
        <span v-if="moves[id]">{{ t(moves[id] === 'up' ? 'playWentUp' : 'playWentDown') }}</span>
      </p>
      <button type="button" class="pub-btn tool-btn" @click="roll(id)">
        {{ t(values[id] === undefined ? 'playRoll' : 'playReroll') }} {{ t('playMeter_' + id) }}
      </button>
    </div>
  </div>
</template>

<script setup>
import {reactive} from 'vue'
import {useI18n} from 'vue-i18n'
import {METERS, rollMeter, trend} from '@/views/home/play/tools-logic.js'

const {t} = useI18n()
const values = reactive({})
const moves = reactive({})

function roll(id) {
  const previous = values[id] ?? null
  values[id] = rollMeter(id, Math.random, previous)
  moves[id] = trend(previous, values[id])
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
