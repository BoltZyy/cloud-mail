<template>
  <section id="mail" class="pub-section" aria-labelledby="mail-title">
    <span class="pub-eyebrow">Mail</span>
    <h2 id="mail-title" class="pub-h2">Your inbox, ready when you are.</h2>
    <p class="pub-lead">Sign in to read your mail, keep the good ones starred, and tweak things your way.</p>

    <div class="pub-grid">
      <article v-for="item in items" :key="item.title" class="pub-card">
        <h3 class="item-title">{{ item.title }}</h3>
        <p class="item-text">{{ item.text }}</p>
      </article>
    </div>

    <div class="access">
      <router-link class="pub-pill pub-pill-primary" :to="hasToken ? '/inbox' : '/login'">
        {{ hasToken ? 'Open inbox' : 'Sign in to your mail' }}
      </router-link>
    </div>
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
.item-title {
  font-size: 18px;
  font-weight: 600;
}

.item-text {
  margin-top: 6px;
  color: var(--pub-muted);
}

.access {
  margin-top: 28px;
}
</style>
