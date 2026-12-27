<template>
  <section id="community" class="community pub-section" aria-labelledby="community-title">
    <div class="community-inner">
      <span class="pub-eyebrow">Community</span>
      <div class="community-body">
        <h2 id="community-title" class="pub-h2">A small, friendly neighborhood.</h2>
        <p class="pub-lead">Meet other people who like cozy corners of the internet. We're still building it.</p>
        <span class="pub-badge community-badge">Soon</span>

        <div v-if="latest.length" class="community-news">
          <h3 class="community-news-title">{{ t('annLatest') }}</h3>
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
          <router-link class="pub-btn community-news-all" :to="{name: 'announcements'}">{{ t('annAll') }}</router-link>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useAnnouncements} from '@/views/announcements/use-announcements.js'
import {formatDay, pickText} from '@/views/announcements/announcements-logic.js'

const {t, locale} = useI18n()
const {published, isNewItem} = useAnnouncements()
const lang = computed(() => (locale.value === 'zh' ? 'zh' : 'en'))
// pinned first, then the newest (the list is already sorted that way)
const latest = computed(() => published.value.slice(0, 3))
</script>

<style scoped>
.community {
  padding-top: 40px;
  padding-bottom: 56px;
}

.community-inner {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 24px;
  padding-top: 32px;
  border-top: 1px solid var(--pub-border);
}

.community-inner .pub-eyebrow {
  margin: 0;
}

.community-badge {
  margin-top: 16px;
}

.community-news {
  margin-top: 28px;
}

.community-news-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 650;
  color: var(--pub-heading);
}

.community-news-list {
  display: grid;
  gap: 8px;
  margin: 0 0 14px;
  padding: 0;
  list-style: none;
}

.community-news-link {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
  padding: 12px 14px;
  border: 1px solid var(--pub-border-card);
  border-radius: 12px;
  background: var(--pub-card);
  color: var(--pub-text);
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.community-news-link:hover {
  background: var(--pub-surface-elevated);
}

.community-news-link:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.community-news-name {
  min-width: 0;
  font-weight: 600;
  color: var(--pub-strong);
  overflow-wrap: anywhere;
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

.community-news-all {
  text-decoration: none;
}

@media (max-width: 820px) {
  .community {
    padding-top: 24px;
    padding-bottom: 40px;
  }

  .community-inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding-top: 24px;
  }
}
</style>
