<template>
  <section id="playground" class="pub-section" aria-labelledby="playground-title">
    <span class="pub-eyebrow">{{ t('playEyebrow') }}</span>
    <h2 id="playground-title" class="pub-h2">{{ t('playTitle') }}</h2>
    <p class="pub-lead">{{ t('playLead') }}</p>
    <p class="play-note">{{ t('playLocalNote') }}</p>

    <div class="play-grid">
      <article class="play-card" aria-labelledby="play-quick">
        <header class="play-head">
          <h3 id="play-quick" class="play-card-title">
            <button type="button" class="play-toggle" :aria-expanded="isOpen('quick')" aria-controls="play-panel-quick"
                    :aria-disabled="isOnly('quick')" @click="toggle('quick')">
              <span class="play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 6h10a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4c-1.5 0-2.2-.8-3-2h-4c-.8 1.2-1.5 2-3 2a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z"/><path d="M7.5 10v4M5.5 12h4"/></svg></span>
              <span class="play-toggle-text">{{ t('playCardQuick') }}</span>
              <svg class="play-chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
          </h3>
        </header>
        <div id="play-panel-quick" v-show="isOpen('quick')" class="play-panel">
          <p class="play-card-text">{{ t('playCardQuickText') }}</p>
          <div class="play-body">
          <MemoryMatch/>
          <ReactionTest/>
        </div>
        </div>
      </article>

      <article class="play-card" aria-labelledby="play-activities">
        <header class="play-head">
          <h3 id="play-activities" class="play-card-title">
            <button type="button" class="play-toggle" :aria-expanded="isOpen('activities')" aria-controls="play-panel-activities"
                    :aria-disabled="isOnly('activities')" @click="toggle('activities')">
              <span class="play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></span>
              <span class="play-toggle-text">{{ t('playCardActivities') }}</span>
              <svg class="play-chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
          </h3>
        </header>
        <div id="play-panel-activities" v-show="isOpen('activities')" class="play-panel">
          <p class="play-card-text">{{ t('playCardActivitiesText') }}</p>
          <div class="play-body">
          <FocusTimer/>
          <Breathing/>
        </div>
        </div>
      </article>

      <article class="play-card" aria-labelledby="play-fun">
        <header class="play-head">
          <h3 id="play-fun" class="play-card-title">
            <button type="button" class="play-toggle" :aria-expanded="isOpen('fun')" aria-controls="play-panel-fun"
                    :aria-disabled="isOnly('fun')" @click="toggle('fun')">
              <span class="play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"/><path d="M8.5 14c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8"/><path d="M9 9.5h.01M15 9.5h.01"/></svg></span>
              <span class="play-toggle-text">{{ t('playCardFun') }}</span>
              <svg class="play-chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
          </h3>
        </header>
        <div id="play-panel-fun" v-show="isOpen('fun')" class="play-panel">
          <p class="play-card-text">{{ t('playCardFunText') }}</p>
          <div class="play-body">
          <FunBox/>
          <FunMeters/>
          <DuoMeter/>
          <AskOvelia/>
        </div>
        </div>
      </article>

      <article class="play-card" aria-labelledby="play-ideas">
        <header class="play-head">
          <h3 id="play-ideas" class="play-card-title">
            <button type="button" class="play-toggle" :aria-expanded="isOpen('ideas')" aria-controls="play-panel-ideas"
                    :aria-disabled="isOnly('ideas')" @click="toggle('ideas')">
              <span class="play-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/><path d="M10 20.5h4"/></svg></span>
              <span class="play-toggle-text">{{ t('playCardIdeas') }}</span>
              <svg class="play-chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
          </h3>
        </header>
        <div id="play-panel-ideas" v-show="isOpen('ideas')" class="play-panel">
          <p class="play-card-text">{{ t('playCardIdeasText') }}</p>
          <div class="play-body">
          <IdeaBoard/>
        </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import {useI18n} from 'vue-i18n'
import MemoryMatch from '@/views/home/play/MemoryMatch.vue'
import ReactionTest from '@/views/home/play/ReactionTest.vue'
import FocusTimer from '@/views/home/play/FocusTimer.vue'
import Breathing from '@/views/home/play/Breathing.vue'
import FunBox from '@/views/home/play/FunBox.vue'
import IdeaBoard from '@/views/home/play/IdeaBoard.vue'
import FunMeters from '@/views/home/play/FunMeters.vue'
import DuoMeter from '@/views/home/play/DuoMeter.vue'
import AskOvelia from '@/views/home/play/AskOvelia.vue'
import {ref} from 'vue'
import {fhStorage} from '@/utils/fh-storage.js'
import {KEY_PLAY_OPEN, parseOpen, toggleCategory} from '@/views/home/play/tools-logic.js'

const {t} = useI18n()
const open = ref(parseOpen(fhStorage.get(KEY_PLAY_OPEN)))
const isOpen = (id) => open.value.includes(id)
const isOnly = (id) => open.value.length === 1 && open.value[0] === id

function toggle(id) {
  open.value = toggleCategory(open.value, id)
  fhStorage.set(KEY_PLAY_OPEN, open.value)
}
</script>

<style scoped>
.play-note {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--pub-subtle);
}

.play-grid {
  display: grid;
  align-items: start;
  gap: 14px;
  margin-top: 26px;
  min-width: 0;
}

.play-card {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding: 18px;
  border: 1px solid var(--pub-border-card);
  border-radius: 20px;
  background: var(--pub-card);
  box-shadow: var(--pub-shadow);
}

.play-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.play-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 13px;
  background: var(--pub-accent-soft);
  color: var(--pub-accent-text);
}

.play-toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.play-toggle[aria-disabled="true"] {
  cursor: default;
}

.play-toggle-text {
  flex: 1;
  min-width: 0;
}

.play-chevron {
  flex: none;
  color: var(--pub-accent-text);
}

.play-toggle[aria-expanded="true"] .play-chevron {
  transform: rotate(180deg);
}

.play-panel {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.play-card-title {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: 17px;
  font-weight: 650;
  color: var(--pub-heading);
}

.play-card-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--pub-subtle);
}

.play-body {
  display: grid;
  gap: 22px;
  padding-top: 14px;
  border-top: 1px solid var(--pub-divider);
  min-width: 0;
}

@media (min-width: 720px) {
  .play-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
}
</style>
