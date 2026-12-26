<template>
  <Transition name="qs">
    <div v-if="open" id="pub-quick-settings" ref="sheetEl" class="qs glass-surface" role="dialog" aria-modal="false"
         :aria-labelledby="`${uid}-title`">
      <div class="qs-head">
        <h2 :id="`${uid}-title`" class="qs-title">{{ t('appearanceTitle') }}</h2>
        <button type="button" class="qs-close" :aria-label="t('quickClose')" @click="close()">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18"/>
          </svg>
        </button>
      </div>

      <div class="qs-label">
        <span :id="`${uid}-preset`">{{ t('glassPreset') }}</span>
        <span v-if="store.glass.preset === 'custom'" class="qs-badge">{{ t(PRESET_LABEL_KEYS.custom) }}</span>
      </div>
      <div class="qs-presets" role="radiogroup" :aria-labelledby="`${uid}-preset`">
        <label v-for="name in presetNames" :key="name" class="qs-preset"
               :class="{'is-selected': store.glass.preset === name}">
          <input type="radio" :name="`${uid}-preset-group`" :value="name" :checked="store.glass.preset === name"
                 @change="store.applyPreset(name)">
          <span>{{ t(PRESET_LABEL_KEYS[name]) }}</span>
        </label>
      </div>

      <label class="qs-switch-row">
        <span class="qs-switch-text">
          <span class="qs-row-title">{{ t('reduceTransparency') }}</span>
          <span class="qs-row-desc">{{ t('reduceTransparencyDesc') }}</span>
        </span>
        <input type="checkbox" role="switch" class="qs-switch" :checked="store.reduceTransparency"
               @change="store.setReduceTransparency($event.target.checked)">
      </label>

      <router-link v-if="hasToken" class="qs-more" to="/settings">{{ t('quickMoreSettings') }}</router-link>
    </div>
  </Transition>
</template>

<script setup>
import {nextTick, onBeforeUnmount, ref, useId, watch} from 'vue'
import {useRoute} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {useAppearanceStore} from '@/store/appearance.js'
import {PRESETS, PRESET_LABEL_KEYS} from '@/layout/public/appearance.js'
import {isOutsideTap} from '@/layout/public/quick-settings-logic.js'
import {useQuickSettings} from '@/layout/public/use-quick-settings.js'
import {useHasToken} from '@/layout/public/use-has-token.js'

// keyboardOpen: the dock hides while the Android keyboard is up; the sheet closes with it.
const props = defineProps({keyboardOpen: {type: Boolean, default: false}})

const {t} = useI18n()
const store = useAppearanceStore()
const route = useRoute()
const hasToken = useHasToken()
const uid = useId()
const presetNames = Object.keys(PRESETS)
const {open, close} = useQuickSettings()
const sheetEl = ref(null)

function onPointerDown(e) {
  const triggers = [...document.querySelectorAll('[data-qs-trigger]')]
  if (isOutsideTap(e.target, sheetEl.value, triggers)) close({restoreFocus: false})
}

function onKeyDown(e) {
  if (e.key === 'Escape') close()
}

function listen(on) {
  const method = on ? 'addEventListener' : 'removeEventListener'
  document[method]('pointerdown', onPointerDown, true)
  document[method]('keydown', onKeyDown)
}

watch(open, async isOpen => {
  listen(isOpen)
  if (isOpen) {
    await nextTick()
    const target = sheetEl.value && (sheetEl.value.querySelector('input[type="radio"]:checked') || sheetEl.value.querySelector('input'))
    if (target) target.focus()
  }
})

// leaving the page or the keyboard opening closes the sheet without moving focus
watch(() => route.fullPath, () => close({restoreFocus: false}))
watch(() => props.keyboardOpen, isOpen => {
  if (isOpen) close({restoreFocus: false})
})

onBeforeUnmount(() => {
  listen(false)
  close({restoreFocus: false})
})
</script>

<!--
  Glass look comes only from the shared --glass-* tokens through the global .glass-surface class (which also
  carries the no-backdrop-filter fallback). The sheet is rendered only while open (v-if), so it costs nothing at rest.
-->
<style scoped>
.qs {
  --qs-shift: 8px;
  position: fixed;
  z-index: 51;
  left: 0;
  right: 0;
  bottom: calc(88px + env(safe-area-inset-bottom, 0px));
  margin: 0 auto;
  width: min(420px, calc(100% - 24px));
  display: grid;
  gap: 14px;
  padding: 14px 16px 16px;
  border-radius: 24px;
  color: var(--pub-text);
}

/* slide only (no opacity): the surface has its own backdrop filter */
.qs-enter-active,
.qs-leave-active {
  transition: transform 0.2s ease;
}

.qs-enter-from,
.qs-leave-to {
  transform: translateY(var(--qs-shift));
}

.qs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.qs-title {
  font-size: 17px;
  font-weight: 650;
}

.qs-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin: -8px -10px -8px 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--pub-text);
  font: inherit;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
}

.qs-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: -6px;
  font-size: 14px;
  font-weight: 600;
}

.qs-badge {
  padding: 1px 8px;
  border-radius: 6px;
  background: var(--pub-accent-soft);
  color: var(--pub-accent-text);
  font-size: 12px;
}

.qs-presets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.qs-preset {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--pub-border);
  border-radius: 14px;
  background: var(--pub-surface-card);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.qs-preset input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.qs-preset.is-selected {
  border-color: var(--pub-accent-text);
  background: var(--pub-accent-soft);
  color: var(--pub-accent-text);
}

.qs-preset:has(input:focus-visible) {
  outline: 2px solid var(--pub-accent-text);
  outline-offset: 2px;
}

.qs-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 44px;
  cursor: pointer;
}

.qs-switch-text {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.qs-row-title {
  font-size: 14px;
  font-weight: 600;
}

.qs-row-desc {
  font-size: 12px;
  line-height: 1.4;
  color: var(--pub-subtle);
}

/* native checkbox drawn as a switch */
.qs-switch {
  position: relative;
  flex: none;
  width: 46px;
  height: 28px;
  margin: 0;
  border: 1px solid var(--pub-border);
  border-radius: 999px;
  background: var(--pub-surface-elevated);
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.qs-switch::before {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--pub-surface-card);
  box-shadow: var(--pub-shadow);
  transition: transform 0.2s ease;
}

.qs-switch:checked {
  background: var(--pub-accent);
  border-color: var(--pub-accent);
}

.qs-switch:checked::before {
  transform: translateX(18px);
}

.qs-more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--pub-accent-text);
}

.qs-more:hover {
  background: var(--pub-accent-soft);
}

/* desktop: a popover under the top bar, aligned to its right edge */
@media (min-width: 821px) {
  .qs {
    --qs-shift: -8px;
    top: calc(12px + 56px + 8px + env(safe-area-inset-top, 0px));
    bottom: auto;
    left: auto;
    right: max(12px, calc((100vw - 960px) / 2 + 8px));
    margin: 0;
    width: 340px;
  }
}
</style>
