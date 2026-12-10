<template>
  <footer class="pub-footer">
    <div class="pub-footer-inner">
      <div class="pub-footer-brand">
        <p class="pub-footer-name">{{ brand }}</p>
        <p class="pub-footer-tagline">Your little corner of the internet.</p>
      </div>

      <nav class="pub-footer-links" aria-label="Footer">
        <a v-for="link in navLinks" :key="link.id" :href="'#' + link.id" @click.prevent="scrollToSection(link.id)">
          {{ link.label }}
        </a>
        <router-link :to="hasToken ? '/inbox' : '/login'">{{ hasToken ? 'Open inbox' : 'Sign in' }}</router-link>
      </nav>
    </div>
    <p class="pub-footer-copy">© {{ year }} {{ brand }}</p>
  </footer>
</template>

<script setup>
import {navLinks} from '@/layout/public/nav-links.js'
import {scrollToSection} from '@/layout/public/scroll.js'
import {useHasToken} from '@/layout/public/use-has-token.js'
import {useBrandName} from '@/layout/public/use-brand.js'

const hasToken = useHasToken()
const brand = useBrandName()
const year = new Date().getFullYear()
</script>

<style scoped>
.pub-footer {
  position: relative;
  max-width: 1080px;
  margin: 0 auto;
  padding: 40px 20px calc(40px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid var(--pub-border);
}

.pub-footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}

.pub-footer-name {
  font-weight: 700;
}

.pub-footer-tagline {
  margin-top: 4px;
  font-size: 14px;
  color: var(--pub-muted);
}

.pub-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.pub-footer-links a {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 14px;
  color: var(--pub-muted);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.pub-footer-links a:hover {
  background: var(--pub-accent-soft);
  color: var(--pub-text);
}

.pub-footer-copy {
  margin-top: 28px;
  font-size: 13px;
  color: var(--pub-muted);
}

@media (max-width: 760px) {
  .pub-footer {
    padding-left: 16px;
    padding-right: 16px;
  }
}
</style>
