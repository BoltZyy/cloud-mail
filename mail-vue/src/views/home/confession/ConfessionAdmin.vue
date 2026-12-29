<template>
  <section class="ca" aria-labelledby="ca-title">
    <h3 id="ca-title" class="ca-title">{{ tx('adminTitle') }}</h3>
    <p class="ca-meta">{{ tx('adminLead') }}</p>
    <div class="ca-row">
      <button type="button" class="pub-btn ca-btn" :disabled="loading" @click="load">{{ tx('adminRefresh') }}</button>
      <p class="ca-alert" role="status" aria-live="polite">{{ message }}</p>
    </div>

    <p v-if="!rows.length && !loading" class="ca-meta">{{ tx('adminEmpty') }}</p>

    <ul class="ca-list">
      <li v-for="row in rows" :key="row.id" class="ca-card">
        <p class="ca-meta">
          #{{ row.id }} · {{ tx('tags.' + row.tag) }} · {{ tx(row.status === 'hidden' ? 'hidden' : 'visible') }}
          · {{ tx('reports', {count: row.reportCount}) }}
        </p>
        <p class="ca-body">{{ row.body }}</p>
        <div class="ca-row">
          <button type="button" class="pub-btn ca-btn" @click="toggle(row)">
            {{ tx(moderationAction(row.status) === 'restore' ? 'restore' : 'hide') }}
          </button>
          <template v-if="askRemove === row.id">
            <button type="button" class="ca-btn ca-danger" @click="remove(row)">{{ tx('removeYes') }}</button>
            <button type="button" class="ca-link" @click="askRemove = null">{{ tx('cancel') }}</button>
          </template>
          <button v-else type="button" class="ca-link" @click="askRemove = row.id">{{ tx('remove') }}</button>
        </div>
        <p v-if="askRemove === row.id" class="ca-meta">{{ tx('removeAsk') }}</p>
      </li>
    </ul>
  </section>
</template>

<script setup>
import {computed, onMounted, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {adminDeleteConfession, adminHideConfession, adminListConfessions, adminRestoreConfession} from '@/request/confession.js'
import {moderationAction} from './confession-logic.js'
import {confessionText} from './confession-i18n.js'

const {locale} = useI18n()
const lang = computed(() => (locale.value === 'id' ? 'id' : 'en'))
const tx = (key, params) => confessionText(key, lang.value, params)

const rows = ref([])
const loading = ref(false)
const message = ref('')
const askRemove = ref(null)

async function load() {
  loading.value = true
  try {
    rows.value = await adminListConfessions()
  } catch {
    message.value = tx('adminFailed')
  } finally {
    loading.value = false
  }
}

async function toggle(row) {
  message.value = ''
  try {
    if (moderationAction(row.status) === 'restore') await adminRestoreConfession(row.id)
    else await adminHideConfession(row.id)
    message.value = tx('adminDone')
    await load()
  } catch {
    message.value = tx('adminFailed')
  }
}

async function remove(row) {
  message.value = ''
  try {
    await adminDeleteConfession(row.id)
    askRemove.value = null
    message.value = tx('adminDone')
    await load()
  } catch {
    message.value = tx('adminFailed')
  }
}

onMounted(load)
</script>

<style scoped>
.ca { display: grid; gap: 12px; min-width: 0; padding-top: 20px; border-top: 1px solid var(--pub-border-input); }
.ca-title { margin: 0; font-size: 16px; font-weight: 650; color: var(--pub-heading); }
.ca-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.ca-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.ca-card { display: grid; gap: 8px; padding: 12px; border: 1px dashed var(--pub-border-input); border-radius: 14px; min-width: 0; }
.ca-body { margin: 0; font-size: 14px; line-height: 1.5; color: var(--pub-text); white-space: pre-wrap; overflow-wrap: anywhere; }
.ca-meta { margin: 0; font-size: 13px; color: var(--pub-muted); overflow-wrap: anywhere; }
.ca-alert { margin: 0; font-size: 14px; color: var(--pub-strong); }
.ca-btn { min-height: 44px; font-size: 14px; }
.ca-danger { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid currentColor; background: none; color: var(--pub-accent-text); font: inherit; font-size: 14px; cursor: pointer; }
.ca-link { min-height: 44px; padding: 0 4px; border: 0; background: none; color: var(--pub-accent-text); font: inherit; font-size: 14px; text-decoration: underline; cursor: pointer; }
</style>
