<template>
  <div class="game">
    <div class="fun-block">
      <h4 class="game-title">{{ t('playCoin') }}</h4>
      <p class="fun-result" aria-live="polite">{{ coinText }}</p>
      <button type="button" class="pub-btn game-btn" @click="flip">{{ t('playCoin') }}</button>
    </div>

    <div class="fun-block">
      <h4 class="game-title">{{ t('playDice') }}</h4>
      <div class="chips" role="group" :aria-label="t('playDice')">
        <button v-for="n in [1, 2, 3]" :key="n" type="button" class="chip" :class="{'is-on': dice === n}"
                :aria-pressed="dice === n" @click="dice = n">{{ n }}</button>
      </div>
      <p class="fun-result" aria-live="polite">{{ diceText }}</p>
      <button type="button" class="pub-btn game-btn" @click="roll">{{ t('playRoll') }}</button>
    </div>

    <div class="fun-block">
      <h4 class="game-title">{{ t('playPromptTitle') }}</h4>
      <p class="fun-result">{{ prompt }}</p>
    </div>
  </div>
</template>

<script setup>
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import * as L from '@/views/home/play/play-logic.js'

const PROMPT_COUNT = 5
const {t} = useI18n()
const coin = ref(null)
const dice = ref(1)
const rolls = ref([])

const coinText = computed(() => (coin.value ? t(coin.value === 'heads' ? 'playHeads' : 'playTails') : ''))
const diceText = computed(() => rolls.value.join(' · '))
const prompt = computed(() => t('playPrompt' + (L.promptIndex(L.utcDayIndex(Date.now()), PROMPT_COUNT) + 1)))

function flip() {
  coin.value = L.coinFlip(Math.random)
}

function roll() {
  rolls.value = L.rollDice(Math.random, dice.value)
}
</script>

<style scoped>
.game {
  display: grid;
  gap: 18px;
  min-width: 0;
}

.fun-block {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.game-title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--pub-heading);
}

.fun-result {
  margin: 0;
  min-height: 1.5em;
  font-size: 15px;
  color: var(--pub-strong);
  overflow-wrap: anywhere;
}

.chips {
  display: flex;
  gap: 8px;
}

.chip {
  min-width: 44px;
  min-height: 44px;
  border: 1px solid var(--pub-border);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.chip.is-on {
  border-color: transparent;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.game-btn {
  justify-self: start;
  min-height: 44px;
  font-size: 14px;
}
</style>
