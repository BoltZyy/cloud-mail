<template>
  <section id="mail" class="mail pub-section" aria-labelledby="mail-title">
    <div class="mail-intro">
      <span class="pub-eyebrow">Mail</span>
      <h2 id="mail-title" class="pub-h2">Your inbox, ready when you are.</h2>
      <p class="pub-lead">Sign in to read your mail, keep the good ones starred, and tweak things your way.</p>
      <router-link class="pub-btn mail-link" :to="hasToken ? '/inbox' : '/login'">
        {{ hasToken ? 'Go to your inbox' : 'Sign in' }}
      </router-link>
    </div>

    <ul class="mail-rows">
      <li v-for="item in items" :key="item.title" class="mail-row">
        <h3 class="row-title">{{ item.title }}</h3>
        <p class="row-text">{{ item.text }}</p>
      </li>
    </ul>
  </section>
</template>

<script setup>
import {useHasToken} from '@/layout/public/use-has-token.js'

const hasToken = useHasToken()

const items = [
  {title: 'Inbox', text: 'A calm place for everything that arrives.'},
  {title: 'Starred', text: 'Keep the messages that matter within reach.'},
  {title: 'Settings', text: 'Make it feel like yours: theme, language and more.'},
]
</script>

<style scoped>
.mail {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: 56px;
}

.mail-link {
  margin-top: 24px;
}

.mail-rows {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--pub-border);
}

.mail-row {
  padding: 20px 0;
  border-bottom: 1px solid var(--pub-border);
}

.row-title {
  font-size: 17px;
  font-weight: 600;
}

.row-text {
  margin-top: 4px;
  color: var(--pub-subtle);
}

@media (max-width: 820px) {
  .mail {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }
}
</style>
