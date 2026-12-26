<template>
  <Transition name="lh">
    <div v-if="visible" class="lh" role="status" aria-live="polite">
      <template v-if="phase === 'ask'">
        <p class="lh-text">{{ t('liteHintMessage') }}</p>
        <div class="lh-actions">
          <button type="button" class="pub-btn lh-primary" @click="accept">{{ t('liteHintYes') }}</button>
          <button type="button" class="pub-btn" @click="snooze">{{ t('liteHintNo') }}</button>
          <button type="button" class="lh-link" @click="never">{{ t('liteHintNever') }}</button>
        </div>
      </template>
      <template v-else>
        <p class="lh-text">{{ t('liteHintDone') }}</p>
        <div class="lh-actions">
          <button type="button" class="pub-btn" @click="undo">{{ t('liteHintUndo') }}</button>
          <button type="button" class="pub-btn" @click="adjust">{{ t('liteHintAdjust') }}</button>
        </div>
      </template>
    </div>
  </Transition>
  <!-- calibration readout: only exists when the hidden debug flag is set -->
  <pre v-if="debugLines.length" class="lh-debug" aria-hidden="true">{{ debugLines.join('\n') }}</pre>
</template>

<script setup>
import {useI18n} from 'vue-i18n'
import {useLiteHint} from '@/layout/public/use-lite-hint.js'

const {t} = useI18n()
const {phase, visible, debugLines, accept, snooze, never, undo, adjust} = useLiteHint()
</script>

<!--
  A solid, non-modal snackbar: no backdrop filter and no glass tokens, so it adds no compositing cost.
  It sits above the dock (same 88px offset as the page padding and the Quick Settings sheet) and never moves the page.
-->
<style scoped>
.lh {
  position: fixed;
  z-index: 49;
  left: 0;
  right: 0;
  bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  margin: 0 auto;
  width: min(420px, calc(100% - 24px));
  display: grid;
  gap: 10px;
  padding: 14px 16px;
  border: 1px solid var(--pub-border);
  border-radius: 18px;
  background: var(--pub-surface-card);
  box-shadow: var(--pub-shadow);
  color: var(--pub-text);
}

/* slide only */
.lh-enter-active,
.lh-leave-active {
  transition: transform 0.2s ease;
}

.lh-enter-from,
.lh-leave-to {
  transform: translateY(8px);
}

.lh-text {
  font-size: 14px;
  line-height: 1.45;
}

.lh-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.lh-primary {
  border-color: transparent;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.lh-primary:hover {
  background: var(--pub-accent-hover);
  filter: brightness(1.05);
}

/* the dark hover colour is an exact palette value, so no extra brightness boost there */
.dark .lh-primary:hover {
  filter: none;
}

.lh-link {
  min-height: 44px;
  padding: 0 8px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--pub-subtle);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
}

.lh-link:hover {
  color: var(--pub-text);
}

.lh-debug {
  position: fixed;
  z-index: 60;
  left: 8px;
  top: calc(76px + env(safe-area-inset-top, 0px));
  max-width: calc(100% - 16px);
  margin: 0;
  padding: 6px 8px;
  border: 1px solid var(--pub-border);
  border-radius: 8px;
  background: var(--pub-surface-card);
  color: var(--pub-text);
  font: 11px/1.35 ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: pre-wrap;
  pointer-events: none;
}

@media (min-width: 821px) {
  .lh {
    bottom: 24px;
  }
}
</style>
