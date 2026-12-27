<template>
  <section id="secret-box" class="secret pub-section" aria-labelledby="secret-title">
    <div class="secret-intro">
      <span class="pub-eyebrow">{{ t('secretEyebrow') }}</span>
      <h2 id="secret-title" class="pub-h2">{{ t('secretTitle') }}</h2>
      <p class="pub-lead">{{ t('secretLead') }}</p>
    </div>

    <div class="secret-main">
      <form class="note" @submit.prevent="drop">
        <div class="note-top">
          <label class="note-label" for="secret-input">{{ t('secretLabel') }}</label>
          <span class="note-count" :class="{'is-near': draft.length > MAX_LEN - 40}">{{ draft.length }}/{{ MAX_LEN }}</span>
        </div>
        <textarea id="secret-input" v-model="draft" class="note-input" rows="4" :maxlength="MAX_LEN"
                  :placeholder="t('secretPlaceholder')" :aria-describedby="'secret-local'"/>
        <fieldset class="tags">
          <legend class="visually-hidden">{{ t('secretTagLegend') }}</legend>
          <button v-for="tag in TAGS" :key="tag" type="button" class="tag" :class="{'is-on': pickedTag === tag}"
                  :aria-pressed="pickedTag === tag" @click="toggleTag(tag)">{{ t('secretTag_' + tag) }}</button>
        </fieldset>
        <div class="note-foot">
          <p v-if="message" class="note-msg" role="status">{{ message }}</p>
          <button type="submit" class="pub-btn note-drop" :disabled="!draft.trim()">{{ t('secretDrop') }}</button>
        </div>
      </form>

      <div class="sealed">
        <div class="sealed-head">
          <h3 class="sealed-title">{{ t('secretSealedTitle') }}</h3>
          <span class="sealed-count">{{ notes.length }}</span>
        </div>
        <p id="secret-local" class="sealed-note">{{ t('secretLocal') }}</p>

        <ul v-if="notes.length" class="sealed-list">
          <li v-for="n in notes" :key="n.id" class="sealed-item" :class="{'is-open': isOpen(n.id)}">
            <button v-if="!isOpen(n.id)" type="button" class="cover" :aria-expanded="false" :aria-controls="'sealed-' + n.id"
                    @click="openNote(n.id)">
              <span class="cover-label">{{ t('secretSealed') }}</span>
              <span class="cover-hint">{{ t('secretTapToOpen') }}</span>
            </button>
            <div v-else :id="'sealed-' + n.id" class="opened">
              <p v-if="n.tag" class="opened-tag">{{ t('secretTag_' + n.tag) }}</p>
              <p class="opened-text">{{ n.text }}</p>
              <div class="opened-actions">
                <button type="button" class="pub-btn act" @click="copyNote(n)">{{ t('secretCopy') }}</button>
                <button type="button" class="pub-btn act" :aria-expanded="true" :aria-controls="'sealed-' + n.id"
                        @click="closeNote(n.id)">{{ t('secretLock') }}</button>
                <button v-if="confirmId !== n.id" type="button" class="pub-btn act act-danger" @click="askRemove(n.id)">{{ t('secretDelete') }}</button>
                <span v-else class="confirm">
                  <button type="button" class="pub-btn act act-danger" @click="removeNote(n.id)">{{ t('secretDeleteYes') }}</button>
                  <button type="button" class="pub-btn act" @click="confirmId = null">{{ t('secretCancel') }}</button>
                </span>
              </div>
            </div>
          </li>
        </ul>
        <p v-else class="sealed-empty">{{ t('secretEmpty') }}</p>

        <p v-if="copyMsg" class="note-msg" role="status">{{ copyMsg }}</p>

        <div v-if="notes.length" class="sealed-clear">
          <button v-if="!confirmAll" type="button" class="pub-btn act" @click="confirmAll = true">{{ t('secretClearAll') }}</button>
          <span v-else class="confirm">
            <span class="confirm-text">{{ t('secretClearAsk') }}</span>
            <button type="button" class="pub-btn act act-danger" @click="clearAll">{{ t('secretDeleteYes') }}</button>
            <button type="button" class="pub-btn act" @click="confirmAll = false">{{ t('secretCancel') }}</button>
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import {onBeforeUnmount, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {fhStorage} from '@/utils/fh-storage.js'
import * as S from '@/views/home/secret/secret-logic.js'

const {t} = useI18n()
const MAX_LEN = S.MAX_NOTE_LEN
const TAGS = S.TAGS

const notes = ref(S.parseNotes(fhStorage.get(S.KEY_SECRET_NOTES, [])))
const draft = ref('')
const pickedTag = ref(null)
const message = ref('')
const copyMsg = ref('')
const openIds = ref([])
const confirmId = ref(null)
const confirmAll = ref(false)
let msgTimer = null

const isOpen = (id) => openIds.value.includes(id)

function say(text, into = message) {
  into.value = text
  clearTimeout(msgTimer)
  msgTimer = setTimeout(() => { into.value = '' }, 4000)
}

function persist() {
  fhStorage.set(S.KEY_SECRET_NOTES, notes.value)
}

function toggleTag(tag) {
  pickedTag.value = pickedTag.value === tag ? null : tag
}

function drop() {
  const r = S.addNote(notes.value, draft.value, pickedTag.value, Date.now())
  if (r.error) {
    say(t(r.error === 'empty' ? 'secretErrEmpty' : 'secretErrLong'))
    return
  }
  notes.value = r.list
  openIds.value = [...openIds.value, r.id]
  draft.value = ''
  pickedTag.value = null
  say(t('secretDropped'))
  persist()
}

function openNote(id) {
  if (!isOpen(id)) openIds.value = [...openIds.value, id]
}

function closeNote(id) {
  openIds.value = openIds.value.filter((x) => x !== id)
  if (confirmId.value === id) confirmId.value = null
}

function askRemove(id) {
  confirmId.value = id
}

function removeNote(id) {
  notes.value = S.removeNote(notes.value, id)
  openIds.value = openIds.value.filter((x) => x !== id)
  confirmId.value = null
  persist()
}

function clearAll() {
  notes.value = []
  openIds.value = []
  confirmAll.value = false
  confirmId.value = null
  persist()
}

async function copyNote(n) {
  const text = S.formatForCopy(n, t('secretCopyFooter'))
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard')
    await navigator.clipboard.writeText(text)
    say(t('secretCopied'), copyMsg)
  } catch (e) {
    say(t('secretCopyFailed'), copyMsg)
  }
}

onBeforeUnmount(() => clearTimeout(msgTimer))
</script>

<style scoped>
.secret {
  display: grid;
  gap: 32px;
  min-width: 0;
}

.secret-main {
  display: grid;
  gap: 24px;
  min-width: 0;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* the writing card: its own shape (one sharp corner), solid, hairline border, no shadow */
.note {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding: 20px 22px 22px;
  border: 1px solid var(--pub-note-border);
  border-radius: 6px 26px 26px 26px;
  background: var(--pub-note-bg);
}

.note-top,
.note-foot,
.sealed-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.note-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--pub-strong);
}

.note-count {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--pub-subtle);
}

.note-count.is-near {
  color: var(--pub-warning);
}

.note-input {
  display: block;
  width: 100%;
  min-height: 112px;
  padding: 12px;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-input);
  color: var(--pub-text);
  font: inherit;
  font-size: 16px; /* 16px keeps iOS from zooming on focus */
  line-height: 1.55;
  resize: vertical;
  -webkit-appearance: none;
  appearance: none;
}

.note-input::placeholder {
  color: var(--pub-dim);
  opacity: 1;
}

.note-input:focus-visible,
.tag:focus-visible,
.cover:focus-visible,
.act:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.tag {
  min-height: 40px;
  padding: 0 12px;
  border: 1px solid var(--pub-border);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.tag.is-on {
  border-color: transparent;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.note-foot {
  justify-content: flex-end;
  flex-wrap: wrap;
}

.note-msg {
  margin: 0;
  margin-right: auto;
  font-size: 13px;
  color: var(--pub-strong);
}

.note-drop {
  min-height: 44px;
  font-size: 14px;
}

.note-drop:disabled {
  opacity: 0.5;
  cursor: default;
}

/* the sealed box: each note is a cover until it is opened */
.sealed {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.sealed-title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  color: var(--pub-heading);
}

.sealed-count {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  color: var(--pub-subtle);
}

.sealed-note,
.sealed-empty {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--pub-subtle);
}

.sealed-list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cover {
  display: grid;
  gap: 2px;
  width: 100%;
  min-height: 64px;
  padding: 14px 16px;
  border: 0;
  border-radius: 14px;
  background: var(--pub-spoiler);
  color: var(--pub-on-spoiler);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.cover-label {
  font-size: 15px;
  font-weight: 650;
}

.cover-hint {
  font-size: 13px;
  opacity: 0.85;
}

.opened {
  display: grid;
  gap: 10px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--pub-border-card);
  border-radius: 14px;
  background: var(--pub-card);
}

.opened-tag {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--pub-accent-text);
}

.opened-text {
  margin: 0;
  white-space: pre-line;
  font-size: 15px;
  line-height: 1.55;
  color: var(--pub-text);
  overflow-wrap: anywhere;
}

.opened-actions,
.confirm,
.sealed-clear {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.act {
  min-height: 40px;
  font-size: 13px;
}

.act-danger {
  color: var(--pub-danger);
}

.confirm-text {
  font-size: 13px;
  color: var(--pub-strong);
}

@media (min-width: 821px) {
  .secret {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
    gap: 56px;
  }
}

@media (max-width: 820px) {
  .note {
    padding: 16px;
  }
}
</style>
