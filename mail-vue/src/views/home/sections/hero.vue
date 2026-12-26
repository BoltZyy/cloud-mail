<template>
  <section class="hero pub-section" aria-labelledby="hero-title">
    <div class="hero-copy pub-rise">
      <p class="hero-id">
        <span class="hero-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="4"/>
            <path d="m4 8 8 6 8-6"/>
          </svg>
        </span>
        {{ brand }}
      </p>
      <h1 id="hero-title" class="hero-title">Mail, with room to play.</h1>
      <p class="hero-tagline">Your little corner of the internet.</p>
      <p class="hero-lead">
        A personal inbox, a playground of small things, and a quiet community, all in one calm place.
      </p>
      <router-link class="pub-pill pub-pill-primary hero-cta" :to="hasToken ? '/inbox' : '/login'">
        Open Mail
      </router-link>
    </div>

    <!-- small static visual, desktop only -->
    <div class="hero-art" aria-hidden="true">
      <span class="art-card art-back"/>
      <span class="art-card art-mid"/>
      <span class="art-card art-front">
        <svg viewBox="0 0 24 24" width="52" height="52" fill="none" stroke="currentColor" stroke-width="1.4"
             stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="4"/>
          <path d="m4 8 8 6 8-6"/>
        </svg>
      </span>
    </div>
  </section>
</template>

<script setup>
import {useHasToken} from '@/layout/public/use-has-token.js'
import {useBrandName} from '@/layout/public/use-brand.js'

const hasToken = useHasToken()
const brand = useBrandName()
</script>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  align-items: center;
  gap: 48px;
  padding-top: calc(150px + env(safe-area-inset-top, 0px));
  padding-bottom: 80px;
}

.hero-id {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
}

.hero-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.hero-title {
  margin-top: 20px;
  font-size: clamp(34px, 6.5vw, 56px);
  line-height: 1.08;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.hero-tagline {
  margin-top: 14px;
  font-size: 18px;
  font-weight: 500;
  color: var(--pub-accent-text);
}

.hero-lead {
  max-width: 500px;
  margin-top: 12px;
  font-size: 16px;
  color: var(--pub-subtle);
}

.hero-cta {
  margin-top: 28px;
}

/* three stacked cards: static, no animation */
.hero-art {
  position: relative;
  width: 260px;
  height: 220px;
}

.art-card {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 180px;
  height: 128px;
  margin: -64px 0 0 -90px;
  border-radius: 24px;
}

.art-back {
  background: var(--pub-accent-soft);
  transform: translate(-14px, -14px) rotate(-9deg);
}

.art-mid {
  background: var(--pub-surface-elevated);
  transform: translate(10px, -4px) rotate(5deg);
}

.art-front {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--pub-border);
  background: var(--pub-card);
  box-shadow: var(--pub-shadow);
  color: var(--pub-accent-text);
  transform: translate(0, 10px);
}

@media (max-width: 820px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    padding-top: calc(120px + env(safe-area-inset-top, 0px));
    padding-bottom: 32px;
  }

  .hero-art {
    display: none;
  }
}
</style>
