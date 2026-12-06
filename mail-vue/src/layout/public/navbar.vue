<template>
  <header class="pub-nav-wrap">
    <nav class="pub-nav" aria-label="Main">
      <router-link to="/" class="pub-brand" @click="onBrand">
        <span class="pub-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="4"/>
            <path d="m4 8 8 6 8-6"/>
          </svg>
        </span>
        <span class="pub-brand-name">Cloud Mail</span>
      </router-link>

      <ul class="pub-nav-links">
        <li v-for="link in navLinks" :key="link.id">
          <a :href="'#' + link.id" @click.prevent="go(link.id)">{{ link.label }}</a>
        </li>
      </ul>

      <div class="pub-nav-actions">
        <button type="button" class="pub-icon-btn" :aria-label="uiStore.dark ? 'Switch to light mode' : 'Switch to dark mode'"
                @click="toggleTheme">
          <svg v-if="uiStore.dark" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>
          </svg>
        </button>

        <router-link class="pub-pill pub-pill-primary pub-nav-cta" :to="hasToken ? '/inbox' : '/login'">
          {{ hasToken ? 'Open inbox' : 'Sign in' }}
        </router-link>

        <button type="button" class="pub-icon-btn pub-menu-btn" :aria-expanded="open" aria-controls="pub-mobile-menu"
                aria-label="Menu" @click="open = !open">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" aria-hidden="true">
            <path v-if="!open" d="M4 7h16M4 12h16M4 17h16"/>
            <path v-else d="m6 6 12 12M18 6 6 18"/>
          </svg>
        </button>
      </div>

      <div v-show="open" id="pub-mobile-menu" class="pub-mobile-menu">
        <a v-for="link in navLinks" :key="link.id" :href="'#' + link.id" @click.prevent="go(link.id)">
          {{ link.label }}
        </a>
      </div>
    </nav>
  </header>
</template>

<script setup>
import {ref} from 'vue'
import {navLinks} from '@/layout/public/nav-links.js'
import {scrollToSection, scrollToTop} from '@/layout/public/scroll.js'
import {useTheme} from '@/layout/public/use-theme.js'
import {useHasToken} from '@/layout/public/use-has-token.js'

const {uiStore, toggleTheme} = useTheme()
const hasToken = useHasToken()
const open = ref(false)

function go(id) {
  open.value = false
  scrollToSection(id)
}

function onBrand() {
  open.value = false
  scrollToTop()
}
</script>

<style scoped>
.pub-nav-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  display: flex;
  justify-content: center;
  padding: calc(12px + env(safe-area-inset-top, 0px)) 12px 0;
  pointer-events: none;
}

.pub-nav {
  position: relative;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: min(960px, 100%);
  height: 60px;
  padding: 0 8px 0 18px;
  border: 1px solid var(--glass-border-color);
  border-radius: 999px;
  background: var(--glass-bg);
  box-shadow: var(--glass-shadow-effect);
  -webkit-backdrop-filter: var(--glass-backdrop);
  backdrop-filter: var(--glass-backdrop);
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .pub-nav {
    background: var(--glass-solid);
  }
}

.pub-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.pub-brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: var(--pub-accent);
  color: var(--pub-accent-text);
}

.pub-nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pub-nav-links a {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  color: var(--pub-muted);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.pub-nav-links a:hover {
  background: var(--pub-accent-soft);
  color: var(--pub-text);
}

.pub-nav-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pub-nav-cta {
  height: 44px;
  padding: 0 18px;
}

.pub-menu-btn {
  display: none;
}

.pub-mobile-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  padding: 8px;
  border: 1px solid var(--glass-border-color);
  border-radius: 24px;
  background: var(--glass-bg);
  box-shadow: var(--glass-shadow-effect);
  -webkit-backdrop-filter: var(--glass-backdrop);
  backdrop-filter: var(--glass-backdrop);
}

.pub-mobile-menu a {
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 16px;
  border-radius: 16px;
  font-weight: 500;
}

.pub-mobile-menu a:hover {
  background: var(--pub-accent-soft);
}

@media (min-width: 721px) {
  .pub-mobile-menu {
    display: none !important;
  }
}

@media (max-width: 720px) {
  .pub-nav-links {
    display: none;
  }

  .pub-menu-btn {
    display: inline-flex;
  }

  .pub-nav {
    padding-left: 14px;
  }
}
</style>
