<template>
  <div class="pub">
    <PublicNavbar />
    <main class="pub-main">
      <router-view />
    </main>
    <PublicFooter />
    <LiteHint />
  </div>
</template>

<script setup>
import {onBeforeUnmount, onMounted} from 'vue'
import './frostfall.css'
import {disableFrost, enableFrost} from '@/layout/public/frostfall.js'
import PublicNavbar from '@/layout/public/navbar.vue'
import PublicFooter from '@/layout/public/footer.vue'
import LiteHint from '@/layout/public/lite-hint.vue'

// Lets the Frostfall tokens and the Element Plus bridge reach teleported UI (dialogs, popovers) while this layout is shown.
onMounted(() => enableFrost(document.documentElement))
onBeforeUnmount(() => disableFrost(document.documentElement))
</script>

<!--
  Public layout: separate from the authenticated mail layout (@/layout/index.vue).
  Everything is namespaced under .pub / .pub-* so nothing leaks into the mail app.
  Light is the default; dark reuses the app's existing html.dark class.
-->
<style>
.pub {
  /* palette tokens: ./frostfall.css */
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
  background-color: var(--pub-bg);
  background-image: var(--pub-page-grad);
  color: var(--pub-text);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

/* One soft glow behind the top of the page. The only other page-level gradient is --pub-page-grad (dark theme only). */
.pub::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 560px;
  background: radial-gradient(60% 70% at 50% 0%, var(--pub-glow), transparent 72%);
  pointer-events: none;
}

.pub a {
  color: inherit;
  text-decoration: none;
}

.pub h1, .pub h2, .pub h3, .pub p {
  margin: 0;
}

.pub h1,
.pub h2,
.pub h3 {
  color: var(--pub-heading);
}

.pub *:focus-visible {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.pub-main {
  position: relative;
}

/* ---------- shared building blocks ---------- */
.pub-section {
  position: relative;
  max-width: 1080px;
  margin: 0 auto;
  padding: 72px 20px;
  scroll-margin-top: 88px;
}

.pub-eyebrow {
  display: inline-block;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--pub-accent-text);
}

.pub-h2 {
  font-size: clamp(24px, 4.5vw, 34px);
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.pub-lead {
  max-width: 540px;
  margin-top: 12px;
  font-size: 16px;
  color: var(--pub-subtle);
}

.pub-badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 6px;
  background: var(--pub-accent-soft);
  color: var(--pub-accent-text);
  font-size: 12px;
  font-weight: 600;
}

/* Primary call to action: the only pill-shaped button on the page */
.pub-pill {
  -webkit-appearance: none;
  appearance: none;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 22px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.pub-pill:hover {
  transform: translateY(-1px);
}

.pub-pill:active {
  transform: scale(0.98);
}

.pub-pill-primary {
  background: var(--pub-accent);
  color: var(--pub-on-accent) !important;
}

.pub-pill-primary:hover {
  background: var(--pub-accent-hover);
}

/* Secondary buttons: controlled radius, not a pill */
.pub-btn {
  -webkit-appearance: none;
  appearance: none;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 18px;
  border: 1px solid var(--pub-border);
  border-radius: 12px;
  background: var(--pub-control);
  color: var(--pub-text);
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.pub-btn:hover {
  background: var(--pub-surface-elevated);
}

.pub-btn:active {
  background: var(--pub-accent-soft);
}

.pub-btn[disabled] {
  opacity: 0.55;
  cursor: not-allowed;
}

.pub-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font: inherit;
  -webkit-appearance: none;
  appearance: none;
  color: var(--pub-text);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.pub-icon-btn:hover {
  background: var(--pub-accent-soft);
}

/* one-time entrance only; nothing on the page animates continuously */
.pub-rise {
  animation: pub-rise 0.5s ease both;
}

@keyframes pub-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 760px) {
  .pub-section {
    padding: 56px 16px;
  }
}

/* room for the floating bottom navigation so it never covers the footer or the last section */
@media (max-width: 820px) {
  .pub {
    padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .pub *, .pub *::before, .pub *::after {
    animation: none !important;
    transition: none !important;
  }
}
</style>
