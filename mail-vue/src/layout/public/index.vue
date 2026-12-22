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
import PublicNavbar from '@/layout/public/navbar.vue'
import PublicFooter from '@/layout/public/footer.vue'
import LiteHint from '@/layout/public/lite-hint.vue'
</script>

<!--
  Public layout: separate from the authenticated mail layout (@/layout/index.vue).
  Everything is namespaced under .pub / .pub-* so nothing leaks into the mail app.
  Light is the default; dark reuses the app's existing html.dark class.
-->
<style>
.pub {
  /* light: warm white, soft grey, charcoal ink, muted lavender */
  --pub-bg: #F7F6F2;
  --pub-surface: #FFFFFF;
  --pub-surface-2: #EFEDE8;
  --pub-text: #1E1D24;
  --pub-muted: #66657A;
  --pub-accent: #6454C8;
  --pub-accent-text: #FFFFFF;
  --pub-accent-soft: #ECE9FA;
  --pub-ghost: #FFFFFF;
  --pub-dim: #66657A;
  --pub-btn: #6454C8;
  --pub-btn-hover: #6454C8;
  --pub-btn-text: #FFFFFF;
  --pub-border: rgba(30, 29, 36, 0.1);
  --pub-glow: rgba(100, 84, 200, 0.1);
  --pub-page-grad: none;
  --pub-card: var(--pub-surface);
  --pub-shadow: 0 1px 2px rgba(30, 29, 36, 0.05), 0 6px 18px rgba(30, 29, 36, 0.06);
  --pub-note-bg: #FFFDF8;
  --pub-note-border: rgba(30, 29, 36, 0.12);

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

.dark .pub {
  /* dark: near-black, charcoal surfaces, soft white, restrained lavender */
  /* layered charcoal: page < card < elevated (hover, active item, floating dock); ghost = secondary button */
  --pub-bg: #161618;
  --pub-surface: #202124;
  --pub-surface-2: #2B2D31;
  --pub-ghost: #26272B;
  --pub-border: #313338;
  --pub-text: #F2F3F5;
  --pub-muted: #B5BAC1;
  --pub-dim: #80848E;
  /* accent = links, sub-headings, focus ring, small accents; --pub-btn* = filled primary buttons */
  --pub-accent: #3B82F6;
  --pub-accent-text: #FFFFFF;
  --pub-accent-soft: rgba(59, 130, 246, 0.14);
  --pub-btn: #0051C3;
  --pub-btn-hover: #0A62DF;
  --pub-btn-text: #FFFFFF;
  /* a little depth: the page fades from a slightly lifted charcoal (still darker than the cards) into the base colour,
     with one soft blue glow at the top; cards get a faint top light. Static, no animation. */
  --pub-glow: rgba(59, 130, 246, 0.09);
  --pub-page-grad: linear-gradient(180deg, #1C1D21 0px, #161618 640px);
  --pub-card: linear-gradient(180deg, #242529 0%, #202124 60%);
  --pub-shadow: 0 1px 2px rgba(0, 0, 0, 0.35), 0 6px 18px rgba(0, 0, 0, 0.35);
  --pub-note-bg: #1B1C1F;
  --pub-note-border: rgba(242, 243, 245, 0.12);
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
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--pub-accent);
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
  color: var(--pub-muted);
}

.pub-badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 6px;
  background: var(--pub-accent-soft);
  color: var(--pub-accent);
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
  background: var(--pub-btn);
  color: var(--pub-btn-text) !important;
}

.pub-pill-primary:hover {
  background: var(--pub-btn-hover);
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
  background: var(--pub-ghost);
  color: var(--pub-text);
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.pub-btn:hover {
  background: var(--pub-surface-2);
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
