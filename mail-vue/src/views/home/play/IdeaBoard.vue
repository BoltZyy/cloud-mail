<template>
  <div class="ideas">
    <form class="idea-form" @submit.prevent="submit">
      <label class="visually-hidden" for="play-idea-input">{{ t('playIdeaPlaceholder') }}</label>
      <input id="play-idea-input" v-model="draft" class="idea-input" type="text" maxlength="140" autocomplete="off"
             enterkeyhint="send" :placeholder="t('playIdeaPlaceholder')">
      <button type="submit" class="pub-btn idea-add" :disabled="!draft.trim()">{{ t('playIdeaAdd') }}</button>
    </form>
    <p v-if="message" class="idea-msg" role="status">{{ message }}</p>

    <ol v-if="sorted.length" class="idea-list">
      <li v-for="it in sorted" :key="it.id" class="idea-item">
        <span class="idea-text">{{ it.text }}</span>
        <button type="button" class="vote" :class="{'is-on': voted.includes(it.id)}" :aria-pressed="voted.includes(it.id)"
                :aria-label="t('playIdeaVote', {text: it.text})" @click="vote(it.id)">
          <span aria-hidden="true">▲</span>
          <span>{{ it.votes }}</span>
        </button>
      </li>
    </ol>
    <p v-else class="idea-empty">{{ t('playIdeaEmpty') }}</p>
    <p class="idea-note">{{ t('playIdeaLocal') }}</p>
  </div>
</template>

<script setup>
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {fhStorage} from '@/utils/fh-storage.js'
import * as L from '@/views/home/play/play-logic.js'

const {t} = useI18n()
const ideas = ref([])
const voted = ref([])
const draft = ref('')
const message = ref('')

// load once, dropping anything malformed or no longer valid
const savedIdeas = L.parseIdeas(fhStorage.get(L.KEY_IDEAS, []))
ideas.value = savedIdeas
voted.value = L.parseVoted(fhStorage.get(L.KEY_VOTED, []), savedIdeas.map((it) => it.id))

const sorted = computed(() => L.sortIdeas(ideas.value))

function persist() {
  fhStorage.set(L.KEY_IDEAS, ideas.value)
  fhStorage.set(L.KEY_VOTED, voted.value)
}

function submit() {
  const r = L.addIdea(ideas.value, draft.value, Date.now())
  if (r.error) {
    message.value = t({empty: 'playIdeaEmpty', long: 'playIdeaLong', duplicate: 'playIdeaDup'}[r.error])
    return
  }
  ideas.value = r.list
  draft.value = ''
  message.value = ''
  persist()
}

function vote(id) {
  const r = L.toggleVote(ideas.value, voted.value, id)
  ideas.value = r.list
  voted.value = r.voted
  persist()
}
</script>

<style scoped>
.ideas {
  display: grid;
  gap: 10px;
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

.idea-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
}

.idea-input {
  min-width: 0;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-input);
  color: var(--pub-text);
  font: inherit;
  font-size: 16px; /* 16px keeps iOS from zooming on focus */
  -webkit-appearance: none;
  appearance: none;
}

.idea-input::placeholder {
  color: var(--pub-dim);
  opacity: 1;
}

.idea-input:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.idea-add {
  min-height: 44px;
  font-size: 14px;
}

.idea-add:disabled {
  opacity: 0.5;
  cursor: default;
}

.idea-msg {
  margin: 0;
  font-size: 13px;
  color: var(--pub-warning);
}

.idea-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.idea-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--pub-border);
  border-radius: 12px;
  background: var(--pub-control);
}

.idea-text {
  flex: 1;
  min-width: 0;
  font-size: 15px;
  color: var(--pub-text);
  overflow-wrap: anywhere;
}

.vote {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  min-width: 44px;
  min-height: 44px;
  padding: 0 10px;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-surface-card);
  color: var(--pub-subtle);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  font-variant-numeric: tabular-nums;
}

.vote.is-on {
  border-color: transparent;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.idea-empty,
.idea-note {
  margin: 0;
  font-size: 13px;
  color: var(--pub-subtle);
}
</style>
