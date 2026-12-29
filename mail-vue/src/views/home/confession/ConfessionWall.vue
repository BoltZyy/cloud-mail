<template>
  <div class="cw">
    <form class="cw-form" novalidate @submit.prevent="submit">
      <label class="cw-label" for="cw-body">{{ tx('writeLabel') }}</label>
      <textarea id="cw-body" v-model="draft" class="cw-input cw-textarea" rows="4" maxlength="2000"
                :placeholder="tx('placeholder')" :aria-describedby="'cw-count'"/>
      <p id="cw-count" class="cw-meta">{{ tx('charCount', {count: chars}) }}</p>

      <fieldset class="cw-fieldset">
        <legend class="cw-legend">{{ tx('tagLegend') }}</legend>
        <div class="cw-chips">
          <button v-for="t in TAGS" :key="t" type="button" class="cw-chip" :aria-pressed="tag === t"
                  @click="tag = tag === t ? null : t">{{ tx('tags.' + t) }}</button>
        </div>
      </fieldset>

      <div ref="formTurnstile" class="cw-turnstile"/>
      <p class="cw-meta">{{ tx('verify') }}</p>

      <p class="cw-alert" role="status" aria-live="polite">{{ formMessage }}</p>
      <button type="submit" class="pub-btn cw-btn" :disabled="busy || !siteReady">
        {{ busy ? tx('posting') : tx('send') }}
      </button>
    </form>

    <div class="cw-filters">
      <div class="cw-chips" role="group" :aria-label="tx('all')">
        <button type="button" class="cw-chip" :aria-pressed="!activeTag" @click="setTag(null)">{{ tx('all') }}</button>
        <button v-for="t in TAGS" :key="t" type="button" class="cw-chip" :aria-pressed="activeTag === t" @click="setTag(t)">
          {{ tx('tags.' + t) }}
        </button>
      </div>
      <form class="cw-search" role="search" @submit.prevent="reload">
        <label class="cw-sr" for="cw-q">{{ tx('search') }}</label>
        <input id="cw-q" v-model="search" class="cw-input" type="search" maxlength="60" :placeholder="tx('search')">
        <button type="submit" class="pub-btn cw-btn">{{ tx('searchBtn') }}</button>
      </form>
    </div>

    <p v-if="loadFailed" class="cw-alert" role="alert">{{ tx('loadError') }}</p>
    <p v-else-if="loading && !items.length" class="cw-meta">{{ tx('loading') }}</p>
    <p v-else-if="!items.length" class="cw-meta">{{ tx('empty') }}</p>

    <ul class="cw-list">
      <li v-for="item in items" :key="item.id" class="cw-card">
        <p class="cw-tag">{{ tx('tags.' + item.tag) }} · <time :datetime="isoDate(item.createdAt)">{{ dateLabel(item.createdAt) }}</time></p>
        <p class="cw-body">{{ item.body }}</p>
        <button type="button" class="cw-link" :aria-expanded="reportingId === item.id" @click="toggleReport(item)">
          {{ tx('report') }}
        </button>

        <div v-if="reportingId === item.id" class="cw-report">
          <fieldset class="cw-fieldset">
            <legend class="cw-legend">{{ tx('reportLegend') }}</legend>
            <label v-for="r in REASONS" :key="r" class="cw-radio">
              <input type="radio" :name="'cw-reason-' + item.id" :value="r" v-model="reason"> {{ tx('reasons.' + r) }}
            </label>
          </fieldset>
          <div :ref="setReportTurnstile" class="cw-turnstile"/>
          <p class="cw-alert" role="status" aria-live="polite">{{ reportMessage }}</p>
          <div class="cw-row">
            <button type="button" class="pub-btn cw-btn" :disabled="reportBusy" @click="sendReport(item)">{{ tx('reportSend') }}</button>
            <button type="button" class="cw-link" @click="closeReport">{{ tx('cancel') }}</button>
          </div>
        </div>
      </li>
    </ul>

    <button v-if="nextCursor" type="button" class="pub-btn cw-btn" :disabled="loading" @click="loadMore">
      {{ loading ? tx('loading') : tx('loadMore') }}
    </button>
  </div>
</template>

<script setup>
import {computed, nextTick, onMounted, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {useSettingStore} from '@/store/setting.js'
import {addConfession, listConfessions, reportConfession} from '@/request/confession.js'
import {REASONS, TAGS, buildListQuery, countChars, errorKey, mergePage, validateDraft} from './confession-logic.js'
import {confessionText} from './confession-i18n.js'
import {useTurnstile} from './use-turnstile.js'

const {locale} = useI18n()
const settingStore = useSettingStore()
const lang = computed(() => (locale.value === 'id' ? 'id' : 'en'))
const tx = (key, params) => confessionText(key, lang.value, params)

// Feed
const items = ref([])
const nextCursor = ref(null)
const loading = ref(false)
const loadFailed = ref(false)
const activeTag = ref(null)
const search = ref('')

async function fetchPage(cursor) {
  return listConfessions(buildListQuery({tag: activeTag.value, q: search.value, cursor}))
}

async function reload() {
  loading.value = true
  loadFailed.value = false
  try {
    const page = await fetchPage(null)
    items.value = mergePage([], page.items)
    nextCursor.value = page.nextCursor
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (!nextCursor.value || loading.value) return
  loading.value = true
  try {
    const page = await fetchPage(nextCursor.value)
    items.value = mergePage(items.value, page.items)
    nextCursor.value = page.nextCursor
  } catch {
    loadFailed.value = true
  } finally {
    loading.value = false
  }
}

function setTag(t) {
  activeTag.value = t
  reload()
}

const dateLabel = (sec) => new Date(sec * 1000).toLocaleDateString(lang.value === 'id' ? 'id-ID' : 'en-US', {day: 'numeric', month: 'short', year: 'numeric'})
const isoDate = (sec) => new Date(sec * 1000).toISOString()

// Write form
const draft = ref('')
const tag = ref(null)
const busy = ref(false)
const formMessage = ref('')
const chars = computed(() => countChars(draft.value))
const formForm = useTurnstile()
const formTurnstile = ref(null)
const siteReady = ref(true)

async function mountForm() {
  await nextTick()
  const result = await formForm.mount(formTurnstile.value)
  siteReady.value = result === 'ok'
  if (!siteReady.value) formMessage.value = tx('verifyUnavailable')
}

// Server messages (400 bot check, etc.) are localized by the server, so show them as they come.
function messageFor(err) {
  const key = errorKey(err)
  if (key === 'errGeneric' && err?.message) return err.message
  return tx(key)
}

async function submit() {
  formMessage.value = ''
  const checked = validateDraft(draft.value)
  if (checked.error) {
    formMessage.value = tx({empty: 'errEmpty', long: 'errLong', links: 'errLinks'}[checked.error])
    return
  }
  const token = formForm.consume()
  if (!token) {
    formMessage.value = tx('verifyMissing')
    return
  }
  busy.value = true
  try {
    await addConfession({body: checked.body, tag: tag.value, token})
    draft.value = ''
    tag.value = null
    formMessage.value = tx('posted')
    await reload()
  } catch (err) {
    formMessage.value = messageFor(err)
  } finally {
    busy.value = false
    await mountForm()
  }
}

// Report
const reportingId = ref(null)
const reason = ref(null)
const reportBusy = ref(false)
const reportMessage = ref('')
const reportForm = useTurnstile()
let reportContainer = null
const setReportTurnstile = (el) => { if (el) reportContainer = el }

async function toggleReport(item) {
  if (reportingId.value === item.id) return closeReport()
  reportingId.value = item.id
  reason.value = null
  reportMessage.value = ''
  await nextTick()
  const result = await reportForm.mount(reportContainer)
  if (result !== 'ok') reportMessage.value = tx('verifyUnavailable')
}

function closeReport() {
  reportForm.dispose()
  reportingId.value = null
  reportMessage.value = ''
}

async function sendReport(item) {
  reportMessage.value = ''
  if (!reason.value) {
    reportMessage.value = tx('reasonMissing')
    return
  }
  const token = reportForm.consume()
  if (!token) {
    reportMessage.value = tx('verifyMissing')
    return
  }
  reportBusy.value = true
  try {
    await reportConfession({id: item.id, reason: reason.value, token})
    reportMessage.value = tx('reportDone')
    setTimeout(() => { if (reportingId.value === item.id) closeReport() }, 1500)
  } catch (err) {
    reportMessage.value = messageFor(err)
    await nextTick()
    await reportForm.mount(reportContainer)
  } finally {
    reportBusy.value = false
  }
}

onMounted(() => {
  reload()
  mountForm()
})
</script>

<style scoped>
.cw { display: grid; gap: 16px; min-width: 0; }
.cw-form, .cw-report, .cw-filters, .cw-search { display: grid; gap: 10px; min-width: 0; }
.cw-label, .cw-legend { font-size: 14px; font-weight: 600; color: var(--pub-heading); }
.cw-input {
  box-sizing: border-box; width: 100%; min-width: 0; min-height: 44px; padding: 10px 12px;
  border: 1px solid var(--pub-border-input); border-radius: 12px; background: var(--pub-control);
  color: var(--pub-text); font: inherit; font-size: 16px;
}
.cw-textarea { resize: vertical; min-height: 110px; }
.cw-fieldset { border: 0; margin: 0; padding: 0; min-width: 0; display: grid; gap: 8px; }
.cw-chips, .cw-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.cw-chip {
  min-height: 44px; padding: 0 14px; border: 1px solid var(--pub-border-input); border-radius: 999px;
  background: var(--pub-control); color: var(--pub-text); font: inherit; font-size: 14px; cursor: pointer;
}
.cw-chip[aria-pressed="true"] { color: var(--pub-accent-text); border-color: currentColor; }
.cw-radio { display: flex; align-items: center; gap: 8px; min-height: 44px; font-size: 14px; color: var(--pub-text); }
.cw-btn { min-height: 44px; font-size: 14px; justify-self: start; }
.cw-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.cw-link { min-height: 44px; padding: 0 4px; border: 0; background: none; color: var(--pub-accent-text); font: inherit; font-size: 14px; text-decoration: underline; cursor: pointer; }
.cw-meta { margin: 0; font-size: 13px; color: var(--pub-muted); }
.cw-alert { margin: 0; min-height: 1.4em; font-size: 14px; color: var(--pub-strong); overflow-wrap: anywhere; }
.cw-turnstile { min-height: 65px; }
.cw-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.cw-card { display: grid; gap: 8px; padding: 14px; border: 1px solid var(--pub-border-input); border-radius: 16px; background: var(--pub-control); min-width: 0; }
.cw-tag { margin: 0; font-size: 12px; color: var(--pub-muted); }
.cw-body { margin: 0; font-size: 15px; line-height: 1.5; color: var(--pub-text); white-space: pre-wrap; overflow-wrap: anywhere; }
.cw-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (min-width: 720px) {
  .cw-search { grid-template-columns: 1fr auto; align-items: center; }
}
</style>
