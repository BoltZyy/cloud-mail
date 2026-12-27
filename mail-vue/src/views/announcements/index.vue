<template>
  <section class="ann pub-section" aria-labelledby="ann-title">
    <header class="ann-head pub-rise">
      <span class="pub-eyebrow">{{ t('annEyebrow') }}</span>
      <h1 id="ann-title" class="pub-h2">{{ t('annTitle') }}</h1>
      <p class="pub-lead">{{ t('annLead') }}</p>
    </header>

    <div v-if="published.length" class="ann-tools">
      <label class="ann-search">
        <svg class="ann-search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7"/>
          <path d="m20 20-3.5-3.5"/>
        </svg>
        <input v-model="query" class="ann-input" type="search" autocomplete="off" enterkeyhint="search"
               :aria-label="t('annSearchLabel')" :placeholder="t('annSearchPlaceholder')">
      </label>

      <div class="ann-chips" role="group" :aria-label="t('annFilterLabel')">
        <button v-for="f in FILTERS" :key="f" type="button" class="ann-chip" :class="{'is-on': filter === f}"
                :aria-pressed="filter === f" @click="setFilter(f)">
          {{ categoryLabel(f) }}
          <span class="ann-count">{{ counts[f] }}</span>
        </button>
      </div>

      <div class="ann-bar">
        <p class="ann-status" role="status" aria-live="polite">{{ t('annResults', {count: visible.length, total: published.length}) }}</p>
        <button v-if="newTotal > 0" type="button" class="pub-btn ann-markall" @click="markAllRead">
          {{ t('annMarkAll') }}
        </button>
      </div>
    </div>

    <ul v-if="visible.length" class="ann-list">
      <li v-for="item in visible" :key="item.id">
        <article :id="'ann-' + item.id" class="ann-card" :class="{'is-pinned': item.pinned}">
          <div class="ann-meta">
            <span v-if="item.pinned" class="pub-badge">{{ t('annPinned') }}</span>
            <span v-if="isNewItem(item)" class="pub-badge ann-new">{{ t('annNew') }}</span>
            <span class="ann-cat">{{ categoryLabel(item.category) }}</span>
            <time class="ann-date" :datetime="item.date">{{ formatDay(item.date, lang) }}</time>
          </div>
          <h2 class="ann-card-title">{{ pick(item.title) }}</h2>
          <p class="ann-summary">{{ pick(item.summary) }}</p>
          <div v-if="open === item.id" :id="'ann-body-' + item.id" class="ann-body">
            <p v-for="(para, i) in paragraphs(pick(item.content))" :key="i">{{ para }}</p>
          </div>
          <button type="button" class="ann-toggle" :aria-expanded="open === item.id" :aria-controls="'ann-body-' + item.id"
                  @click="toggle(item)">
            {{ open === item.id ? t('annShowLess') : t('annReadMore') }}
          </button>
        </article>
      </li>
    </ul>

    <div v-else class="ann-empty">
      <p>{{ published.length ? t('annNoMatch') : t('annEmpty') }}</p>
      <button v-if="published.length" type="button" class="pub-btn" @click="clearFilters">{{ t('annClear') }}</button>
    </div>
  </section>
</template>

<script setup>
import {computed, nextTick, onMounted, ref, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {useRoute} from 'vue-router'
import {fhStorage} from '@/utils/fh-storage.js'
import {KEY_FILTER, useAnnouncements} from '@/views/announcements/use-announcements.js'
import {
    FILTERS, categoryCounts, filterAnnouncements, formatDay, idFromHash, normalizeFilter, paragraphs, pickText,
} from '@/views/announcements/announcements-logic.js'

const {t, locale} = useI18n()
const route = useRoute()
const {published, newTotal, isNewItem, markRead, markAllRead} = useAnnouncements()

const lang = computed(() => (locale.value === 'zh' ? 'zh' : 'en'))
const pick = (value) => pickText(value, lang.value)

// Only the category is remembered (a search text is not worth restoring).
const filter = ref(normalizeFilter(fhStorage.get(KEY_FILTER, 'all')))
const query = ref('')
const open = ref(null)

const counts = computed(() => categoryCounts(published.value))
const visible = computed(() => filterAnnouncements(published.value, {category: filter.value, query: query.value}))

const categoryLabel = (f) => t('annCat' + f.charAt(0).toUpperCase() + f.slice(1))

function setFilter(f) {
  filter.value = normalizeFilter(f)
  fhStorage.set(KEY_FILTER, filter.value)
}

function clearFilters() {
  query.value = ''
  setFilter('all')
}

// Opening a post marks it read.
function toggle(item) {
  if (open.value === item.id) {
    open.value = null
    return
  }
  open.value = item.id
  markRead(item.id)
}

// /announcements#some-id opens that post (links from the homepage summary use this)
function openFromHash() {
  const id = idFromHash(route.hash, published.value)
  if (!id) return
  filter.value = 'all'
  query.value = ''
  open.value = id
  markRead(id)
  nextTick(() => {
    const el = document.getElementById('ann-' + id)
    if (!el) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'})
  })
}

onMounted(openFromHash)
watch(() => route.hash, openFromHash)
</script>

<style scoped>
.ann {
  max-width: 760px;
  padding-top: calc(120px + env(safe-area-inset-top, 0px));
}

.ann-head {
  margin-bottom: 28px;
}

.ann-tools {
  display: grid;
  gap: 14px;
  margin-bottom: 22px;
}

.ann-search {
  position: relative;
  display: block;
}

.ann-search-icon {
  position: absolute;
  top: 50%;
  left: 14px;
  transform: translateY(-50%);
  color: var(--pub-dim);
  pointer-events: none;
}

.ann-input {
  width: 100%;
  height: 48px;
  padding: 0 14px 0 42px;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-input);
  color: var(--pub-text);
  font: inherit;
  font-size: 16px; /* 16px keeps iOS from zooming the page on focus */
  -webkit-appearance: none;
  appearance: none;
}

.ann-input::placeholder {
  color: var(--pub-dim);
  opacity: 1;
}

.ann-input:focus-visible,
.ann-chip:focus-visible,
.ann-toggle:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.ann-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ann-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--pub-border);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.ann-chip:hover {
  background: var(--pub-surface-elevated);
}

/* the selected state is a filled chip, so it does not rely on colour alone (aria-pressed says it too) */
.ann-chip.is-on {
  border-color: transparent;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.ann-chip.is-on:hover {
  background: var(--pub-accent-hover);
}

.ann-count {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.ann-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
}

.ann-status {
  font-size: 13px;
  color: var(--pub-subtle);
}

.ann-markall {
  flex: none;
  min-height: 40px;
  font-size: 14px;
}

.ann-list {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ann-card {
  padding: 20px;
  border: 1px solid var(--pub-border-card);
  border-radius: 16px;
  background: var(--pub-card);
  box-shadow: var(--pub-shadow);
  scroll-margin-top: 96px;
}

.ann-card.is-pinned {
  border-color: var(--pub-border-strong);
}

.ann-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.ann-new {
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.ann-cat,
.ann-date {
  font-size: 13px;
  font-weight: 600;
  color: var(--pub-subtle);
}

.ann-date {
  margin-left: auto;
}

.ann-card-title {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--pub-heading);
}

.ann-summary {
  margin: 8px 0 0;
  color: var(--pub-text);
}

.ann-body {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--pub-divider);
}

.ann-body p {
  margin: 0 0 10px;
  color: var(--pub-text);
  overflow-wrap: anywhere;
}

.ann-body p:last-child {
  margin-bottom: 0;
}

.ann-toggle {
  margin-top: 10px;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--pub-link);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.ann-toggle:hover {
  text-decoration: underline;
}

.ann-empty {
  display: grid;
  justify-items: start;
  gap: 14px;
  padding: 24px;
  border: 1px dashed var(--pub-border-strong);
  border-radius: 16px;
  color: var(--pub-subtle);
}

@media (max-width: 820px) {
  .ann {
    padding-top: calc(96px + env(safe-area-inset-top, 0px));
  }

  .ann-card {
    padding: 16px;
  }

  .ann-date {
    margin-left: 0;
    flex-basis: 100%;
  }
}
</style>
