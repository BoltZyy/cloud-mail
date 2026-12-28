<template>
  <section id="community" class="community pub-section" aria-labelledby="community-title">
    <div class="community-inner">
      <span class="pub-eyebrow">{{ t('communityEyebrow') }}</span>
      <div class="community-body">
        <h2 id="community-title" class="pub-h2">{{ t('communityTitle') }}</h2>
        <p class="pub-lead">{{ t('communityLead') }}</p>
        <p class="community-status" :class="'is-' + status">
          <span class="status-dot" aria-hidden="true"/>
          {{ status === 'open' ? t('communityStatusOpen') : t('communityStatusBuilding') }}
        </p>

        <div class="community-grid">
          <section class="c-block" aria-labelledby="c-rules">
            <h3 id="c-rules" class="c-title">{{ t('communityRules') }}</h3>
            <ol class="c-rules">
              <li v-for="(rule, i) in rules" :key="i">{{ pickText(rule, lang) }}</li>
            </ol>
          </section>

          <section class="c-block" aria-labelledby="c-channels">
            <h3 id="c-channels" class="c-title">{{ t('communityChannels') }}</h3>
            <ul v-if="channels.length" class="c-channels">
              <li v-for="ch in channels" :key="ch.id">
                <a class="c-channel" :href="ch.href" target="_blank" rel="noopener noreferrer">
                  <span class="c-channel-name">{{ pickText(ch.label, lang) }}</span>
                  <span v-if="ch.description" class="c-channel-desc">{{ pickText(ch.description, lang) }}</span>
                </a>
              </li>
            </ul>
            <p v-else class="c-empty">{{ t('communityChannelsEmpty') }}</p>
          </section>

          <section v-if="latest.length" class="c-block" aria-labelledby="c-news">
            <h3 id="c-news" class="c-title">{{ t('annLatest') }}</h3>
            <ul class="community-news-list">
              <li v-for="item in latest" :key="item.id">
                <router-link class="community-news-link" :to="{name: 'announcements', hash: '#' + item.id}">
                  <span class="community-news-name">{{ pickText(item.title, lang) }}</span>
                  <span class="community-news-meta">
                    <span v-if="item.pinned" class="pub-badge">{{ t('annPinned') }}</span>
                    <span v-if="isNewItem(item)" class="pub-badge community-new">{{ t('annNew') }}</span>
                    <time :datetime="item.date">{{ formatDay(item.date, lang) }}</time>
                  </span>
                </router-link>
              </li>
            </ul>
            <router-link class="pub-btn c-all" :to="{name: 'announcements'}">{{ t('annAll') }}</router-link>
          </section>

          <section class="c-block c-guest" aria-labelledby="c-guest">
            <h3 id="c-guest" class="c-title">{{ t('communityGuestbook') }}</h3>
            <p class="c-note">{{ t('communityGuestbookNote') }}</p>
            <form class="guest-form" @submit.prevent="sign">
              <label class="visually-hidden" for="guest-name">{{ t('communityNameLabel') }}</label>
              <input id="guest-name" v-model="name" class="guest-input" type="text" maxlength="24" autocomplete="off"
                     :placeholder="t('communityNameLabel')">
              <label class="visually-hidden" for="guest-msg">{{ t('communityMessageLabel') }}</label>
              <textarea id="guest-msg" v-model="message" class="guest-input guest-msg" rows="2" maxlength="120"
                        :placeholder="t('communityMessageLabel')"/>
              <div class="guest-foot">
                <span class="guest-status" role="status">{{ feedback }}</span>
                <button type="submit" class="pub-btn guest-btn" :disabled="!message.trim()">{{ t('communitySign') }}</button>
              </div>
            </form>
            <ul v-if="entries.length" class="guest-list">
              <li v-for="e in entries" :key="e.id" class="guest-item">
                <span class="guest-who">{{ e.name || t('communityAnon') }}</span>
                <span class="guest-said">{{ e.message }}</span>
              </li>
            </ul>
            <p v-else class="c-note">{{ t('communityGuestbookEmpty') }}</p>
          </section>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import {computed, ref} from 'vue'
import {useI18n} from 'vue-i18n'
import {useAnnouncements} from '@/views/announcements/use-announcements.js'
import {formatDay, pickText} from '@/views/announcements/announcements-logic.js'
import {fhStorage} from '@/utils/fh-storage.js'
import {community} from '@/views/home/community/community.js'
import * as C from '@/views/home/community/community-logic.js'

const {t, locale} = useI18n()
const {published, isNewItem} = useAnnouncements()
const lang = computed(() => (locale.value === 'id' ? 'id' : 'en'))
const latest = computed(() => published.value.slice(0, 3))

const status = C.normalizeStatus(community.status)
const rules = community.rules
const channels = C.normalizeChannels(community.channels).items

const entries = ref(C.parseGuestbook(fhStorage.get(C.KEY_GUESTBOOK, [])))
const name = ref('')
const message = ref('')
const feedback = ref('')

const ERRORS = {empty: 'communityErrEmpty', long: 'communityErrLong', nameLong: 'communityErrName'}

function sign() {
  const r = C.addEntry(entries.value, {name: name.value, message: message.value}, Date.now())
  if (r.error) {
    feedback.value = t(ERRORS[r.error])
    return
  }
  entries.value = r.list
  fhStorage.set(C.KEY_GUESTBOOK, entries.value)
  message.value = ''
  feedback.value = t('communitySigned')
}
</script>

<style scoped>
.community {
  min-width: 0;
}

.community-body {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.community-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--pub-subtle);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--pub-dim);
}

.community-status.is-open .status-dot {
  background: var(--pub-positive);
}

.community-grid {
  display: grid;
  gap: 14px;
  margin-top: 12px;
  min-width: 0;
}

.c-block {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding: 18px;
  border: 1px solid var(--pub-border-card);
  border-radius: 20px;
  background: var(--pub-card);
  box-shadow: var(--pub-shadow);
}

.c-title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--pub-heading);
}

.c-rules {
  display: grid;
  gap: 8px;
  margin: 0;
  padding-left: 20px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--pub-text);
}

.c-note,
.c-empty {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--pub-subtle);
}

.c-channels,
.community-news-list,
.guest-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.c-channel,
.community-news-link {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
  min-height: 44px;
  padding: 12px 14px;
  border: 1px solid var(--pub-border-card);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.c-channel:hover,
.community-news-link:hover {
  background: var(--pub-surface-elevated);
}

.c-channel:focus-visible,
.community-news-link:focus-visible,
.guest-input:focus-visible,
.guest-btn:focus-visible,
.c-all:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.c-channel-name,
.community-news-name {
  min-width: 0;
  font-weight: 600;
  color: var(--pub-strong);
  overflow-wrap: anywhere;
}

.c-channel-desc {
  font-size: 13px;
  color: var(--pub-subtle);
}

.community-news-meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--pub-subtle);
}

.community-new {
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.c-all {
  justify-self: start;
  min-height: 40px;
  text-decoration: none;
  font-size: 14px;
}

.guest-form {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.guest-input {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 10px 12px;
  border: 1px solid var(--pub-border-input);
  border-radius: 12px;
  background: var(--pub-input);
  color: var(--pub-text);
  font: inherit;
  font-size: 16px; /* 16px keeps iOS from zooming on focus */
  -webkit-appearance: none;
  appearance: none;
}

.guest-input::placeholder {
  color: var(--pub-dim);
  opacity: 1;
}

.guest-msg {
  resize: vertical;
}

.guest-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.guest-status {
  font-size: 13px;
  color: var(--pub-strong);
}

.guest-btn {
  min-height: 44px;
  font-size: 14px;
}

.guest-btn:disabled {
  opacity: 0.5;
  cursor: default;
}

.guest-item {
  display: grid;
  gap: 2px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--pub-control);
}

.guest-who {
  font-size: 12px;
  font-weight: 600;
  color: var(--pub-subtle);
}

.guest-said {
  font-size: 14px;
  color: var(--pub-text);
  white-space: pre-line;
  overflow-wrap: anywhere;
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

@media (min-width: 720px) {
  .community-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .c-guest {
    grid-column: 1 / -1;
  }
}
</style>
