<template>
  <section class="hero pub-section" aria-labelledby="hero-title">
    <div class="hero-copy pub-rise">
      <span class="pub-eyebrow">Mail · Playground · Community</span>
      <h1 id="hero-title" class="hero-title">Your little corner of the internet.</h1>
      <p class="pub-lead">
        A cozy place for your mail, a few small games, and a quiet community. Come in, stay as long as you like.
      </p>
      <div class="hero-actions">
        <router-link class="pub-pill pub-pill-primary" :to="hasToken ? '/inbox' : '/login'">
          {{ hasToken ? 'Open inbox' : 'Sign in' }}
        </router-link>
        <button type="button" class="pub-pill pub-pill-ghost" @click="scrollToSection('mail')">Take a look</button>
      </div>
    </div>

    <div class="hero-visual pub-rise" aria-hidden="true">
      <div class="mock">
        <div class="mock-bar"><i/><i/><i/></div>
        <div v-for="n in 3" :key="n" class="mock-row">
          <span class="mock-avatar"/>
          <span class="mock-lines"><i/><i/></span>
        </div>
      </div>
      <span class="chip chip-a">New mail</span>
      <span class="chip chip-b">Secret Box</span>
    </div>
  </section>
</template>

<script setup>
import {scrollToSection} from '@/layout/public/scroll.js'
import {useHasToken} from '@/layout/public/use-has-token.js'

const hasToken = useHasToken()
</script>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  align-items: center;
  gap: 40px;
  padding-top: calc(140px + env(safe-area-inset-top, 0px));
  padding-bottom: 56px;
}

.hero-title {
  font-size: clamp(36px, 8vw, 60px);
  line-height: 1.05;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.hero-visual {
  position: relative;
  padding: 24px 12px;
  animation-delay: 0.12s;
}

.mock {
  padding: 18px;
  border: 1px solid var(--pub-border);
  border-radius: 28px;
  background: var(--pub-surface);
  box-shadow: var(--pub-shadow-lg);
  animation: float 7s ease-in-out infinite;
}

.mock-bar {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
}

.mock-bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--pub-accent-soft);
}

.mock-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 18px;
}

.mock-bar + .mock-row {
  background: var(--pub-accent-soft);
}

.mock-avatar {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--pub-accent);
  opacity: 0.85;
}

.mock-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mock-lines i {
  height: 8px;
  border-radius: 999px;
  background: var(--pub-surface-2);
}

.mock-lines i:last-child {
  width: 60%;
}

.chip {
  position: absolute;
  padding: 8px 14px;
  border: 1px solid var(--pub-border);
  border-radius: 999px;
  background: var(--pub-glass);
  box-shadow: var(--pub-shadow);
  font-size: 13px;
  font-weight: 600;
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  animation: float 6s ease-in-out infinite;
}

.chip-a {
  top: 0;
  right: 0;
  animation-delay: -2s;
}

.chip-b {
  bottom: 0;
  left: 0;
  animation-delay: -4s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    padding-top: calc(112px + env(safe-area-inset-top, 0px));
    padding-bottom: 24px;
  }
}
</style>
