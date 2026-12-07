<template>
  <div class="pub">
    <PublicNavbar />
    <main class="pub-main">
      <router-view />
    </main>
    <PublicFooter />
  </div>
</template>

<script setup>
import PublicNavbar from '@/layout/public/navbar.vue'
import PublicFooter from '@/layout/public/footer.vue'
</script>

<!--
  Public layout: separate from the authenticated mail layout (@/layout/index.vue).
  Everything is namespaced under .pub / .pub-* so nothing leaks into the mail app.
  Light is the default; dark reuses the app's existing html.dark class.
-->
<style>
.pub {
  --pub-bg: #F6F4FB;
  --pub-surface: #FFFFFF;
  --pub-surface-2: #EFEBFB;
  --pub-text: #1B1A3A;
  --pub-muted: #66658A;
  --pub-accent: #6C5CE7;
  --pub-accent-text: #FFFFFF;
  --pub-accent-soft: #E7E2FF;
  --pub-border: rgba(27, 26, 58, 0.09);
  --pub-glass: var(--glass-bg);
  --pub-glow: rgba(124, 108, 240, 0.16);
  --pub-shadow: 0 1px 2px rgba(27, 26, 58, 0.04), 0 8px 24px rgba(27, 26, 58, 0.07);
  --pub-shadow-lg: 0 2px 4px rgba(27, 26, 58, 0.04), 0 24px 48px rgba(27, 26, 58, 0.12);
  --pub-radius: 24px;

  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
  background: var(--pub-bg);
  color: var(--pub-text);
  font-size: 16px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

.dark .pub {
  --pub-bg: #0B0F24;
  --pub-surface: #131936;
  --pub-surface-2: #1B2250;
  --pub-text: #EEEBFF;
  --pub-muted: #9C9FC8;
  --pub-accent: #B8A9FF;
  --pub-accent-text: #14122E;
  --pub-accent-soft: rgba(184, 169, 255, 0.14);
  --pub-border: rgba(184, 169, 255, 0.14);
  --pub-glow: rgba(184, 169, 255, 0.12);
  --pub-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.35);
  --pub-shadow-lg: 0 2px 4px rgba(0, 0, 0, 0.3), 0 24px 48px rgba(0, 0, 0, 0.5);
}

/* One soft glow behind the top of the page. No other page-level gradients. */
.pub::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 640px;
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

.pub *:focus-visible {
  outline: 2px solid var(--pub-accent);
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
  margin-bottom: 12px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--pub-accent);
}

.pub-h2 {
  font-size: clamp(26px, 5vw, 38px);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.pub-lead {
  max-width: 560px;
  margin-top: 12px;
  font-size: 17px;
  color: var(--pub-muted);
}

.pub-card {
  padding: 28px;
  border: 1px solid var(--pub-border);
  border-radius: var(--pub-radius);
  background: var(--pub-surface);
  box-shadow: var(--pub-shadow);
}

.pub-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.pub-badge {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--pub-accent-soft);
  color: var(--pub-accent);
  font-size: 12px;
  font-weight: 600;
}

.pub-pill {
  -webkit-appearance: none;
  appearance: none;
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: 999px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.pub-pill:hover {
  transform: translateY(-1px);
}

.pub-pill:active {
  transform: scale(0.98);
}

.pub-pill-primary {
  background: var(--pub-accent);
  color: var(--pub-accent-text) !important;
  box-shadow: 0 6px 16px -8px var(--pub-accent);
}

.pub-pill-ghost {
  background: var(--pub-surface);
  color: var(--pub-text);
  border-color: var(--pub-border);
}

.pub-pill[disabled] {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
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

.pub-rise {
  animation: pub-rise 0.6s ease both;
}

@keyframes pub-rise {
  from {
    opacity: 0;
    transform: translateY(12px);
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

  .pub-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .pub-card {
    padding: 22px;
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
