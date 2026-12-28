<template>
  <div class="tool">
    <h4 class="tool-title">{{ t('playOveliaTitle') }}</h4>
    <p class="tool-text">{{ t('playOveliaLead') }}</p>
    <input v-model="question" class="tool-input" type="text" :maxlength="MAX_QUESTION" autocomplete="off"
           :aria-label="t('playOveliaInput')" :placeholder="t('playOveliaInput')" @keyup.enter="send">
    <button type="button" class="pub-btn tool-btn" @click="send">{{ t('playOveliaAsk') }}</button>
    <p class="tool-text" aria-live="polite">{{ answer }}</p>
  </div>
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {ask, MAX_QUESTION} from '@/views/home/play/ovelia-logic.js'
import {ovelia} from '@/views/home/play/ovelia.js'

const {t, locale} = useI18n()
const question = ref('')
const reply = ref('')
const empty = ref(false)
const answer = computed(() => (empty.value ? t('playOveliaEmpty') : reply.value))

function send() {
  const result = ask(question.value, locale.value, ovelia, Math.random, reply.value)
  empty.value = !!result.error
  if (!result.error) reply.value = result.reply
}

// an answer in the old language would be confusing after a switch
watch(locale, () => {
  reply.value = ''
  empty.value = false
})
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
