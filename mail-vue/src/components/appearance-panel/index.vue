<template>
  <div class="appearance" :class="{'is-muted': store.reduceTransparency}">
    <p class="appearance-hint">{{ t('appearanceHint') }}</p>

    <!-- live preview: a glass capsule over a colourful backdrop, drawn only with the shared --glass-* tokens -->
    <div class="preview" aria-hidden="true">
      <div class="preview-backdrop"><i/><i/><i/><i/></div>
      <div class="preview-bar glass-surface">
        <span class="preview-item is-active"/>
        <span class="preview-item"/>
        <span class="preview-item"/>
      </div>
    </div>

    <div class="group-head">
      <span :id="`${uid}-preset`" class="group-title">{{ t('glassPreset') }}</span>
      <span v-if="store.glass.preset === 'custom'" class="custom-badge">{{ t(PRESET_LABEL_KEYS.custom) }}</span>
    </div>
    <div class="presets" role="radiogroup" :aria-labelledby="`${uid}-preset`">
      <label v-for="name in presetNames" :key="name" class="preset" :class="{'is-selected': store.glass.preset === name}">
        <input type="radio" :name="`${uid}-preset-group`" :value="name" :checked="store.glass.preset === name"
               @change="store.applyPreset(name)">
        <span class="preset-name">{{ t(PRESET_LABEL_KEYS[name]) }}</span>
        <span class="preset-desc">{{ t(PRESET_DESC_KEYS[name]) }}</span>
      </label>
    </div>

    <div v-for="field in GLASS_FIELDS" :key="field.key" class="slider-row">
      <div class="slider-head">
        <span>{{ t(field.label) }}</span>
        <span class="slider-value">{{ formatGlassValue(field.key, draft[field.key]) }}</span>
      </div>
      <el-slider
          :model-value="draft[field.key]"
          :min="sliderMin(field.key, draft)"
          :max="GLASS_RANGES[field.key].max"
          :step="GLASS_RANGES[field.key].step"
          :show-tooltip="false"
          :aria-label="t(field.label)"
          @input="value => onInput(field.key, value)"
          @change="value => onCommit(field.key, value)"
      />
    </div>
    <p v-if="draft.blur <= NO_BLUR_MAX" class="note">{{ t('glassNoBlurNote') }}</p>

    <div class="switch-row">
      <div>
        <div class="row-title">{{ t('reduceTransparency') }}</div>
        <div class="row-desc">{{ t('reduceTransparencyDesc') }}</div>
      </div>
      <el-switch :model-value="store.reduceTransparency" :aria-label="t('reduceTransparency')"
                 @change="value => store.setReduceTransparency(value)"/>
    </div>
    <p v-if="store.reduceTransparency" class="note">{{ t('reduceTransparencyOn') }}</p>

    <el-button class="reset-btn" @click="store.reset()">{{ t('resetAppearance') }}</el-button>
  </div>
</template>

<script setup>
import {onBeforeUnmount, reactive, useId, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {useAppearanceStore} from '@/store/appearance.js'
import {
  GLASS_FIELDS,
  GLASS_RANGES,
  NO_BLUR_MAX,
  PRESETS,
  PRESET_DESC_KEYS,
  PRESET_LABEL_KEYS,
  applyAppearance,
  formatGlassValue,
  normalizeGlass,
  sliderMin,
} from '@/layout/public/appearance.js'

const {t} = useI18n()
const store = useAppearanceStore()
const uid = useId()
const presetNames = Object.keys(PRESETS)

// While a slider is being dragged only this draft changes and is applied to <html> for the live preview.
// Nothing is saved until the drag ends (change), so one drag costs one localStorage write, not one per frame.
const draft = reactive({...store.glass})
watch(() => store.glass, glass => Object.assign(draft, glass), {deep: true})

function onInput(key, value) {
  Object.assign(draft, normalizeGlass({...draft, [key]: value, preset: 'custom'}))
  applyAppearance(document.documentElement, {glass: draft, reduceTransparency: store.reduceTransparency})
}

function onCommit(key, value) {
  store.setGlass(key, value)
}

// leave <html> exactly as the saved state says, even if a drag was interrupted
onBeforeUnmount(() => applyAppearance(document.documentElement, store.$state))
</script>

<style scoped lang="scss">
.appearance {
  display: grid;
  gap: 18px;
  width: 100%;
  max-width: 520px;
  font-size: 14px;
}

.appearance-hint,
.note,
.row-desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--regular-text-color);
}

/* preview */
.preview {
  position: relative;
  height: 124px;
  overflow: hidden;
  border: 1px solid var(--el-border-color);
  border-radius: 12px;
  background: var(--el-fill-color-light);
}

.preview-backdrop i {
  position: absolute;
  display: block;

  &:nth-child(1) {
    left: 8%;
    top: 14%;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--el-color-primary);
  }

  &:nth-child(2) {
    left: 34%;
    top: 22%;
    width: 120px;
    height: 14px;
    border-radius: 7px;
    background: var(--el-color-success);
  }

  &:nth-child(3) {
    right: 12%;
    top: 12%;
    width: 72px;
    height: 72px;
    border-radius: 18px;
    background: var(--el-color-warning);
  }

  &:nth-child(4) {
    left: 40%;
    top: 46%;
    width: 150px;
    height: 14px;
    border-radius: 7px;
    background: var(--el-color-danger);
  }
}

.preview-bar {
  position: absolute;
  left: 50%;
  bottom: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px;
  border-radius: 999px;
  transform: translateX(-50%);
}

.preview-item {
  position: relative;
  width: 64px;
  height: 30px;
  border-radius: 999px;

  &::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 50%;
    width: 26px;
    height: 6px;
    border-radius: 3px;
    background: var(--regular-text-color);
    opacity: 0.55;
    transform: translate(-50%, -50%);
  }

  &.is-active {
    background: var(--glass-lens-bg);
    box-shadow: var(--glass-lens-shadow);
  }
}

/* presets (same radio pattern as the theme selector) */
.group-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.group-title,
.row-title {
  font-weight: bold;
}

.custom-badge {
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.presets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: -6px;
}

.preset {
  position: relative;
  display: grid;
  gap: 2px;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  &:hover,
  &.is-selected {
    border-color: var(--el-color-primary);
  }

  &.is-selected {
    box-shadow: 0 0 0 1px var(--el-color-primary);
  }

  &:has(input:focus-visible) {
    outline: 2px solid var(--el-color-primary);
    outline-offset: 3px;
  }
}

.preset-name {
  font-weight: bold;
}

.preset-desc {
  font-size: 12px;
  color: var(--regular-text-color);
}

/* sliders */
.slider-row {
  display: grid;
  gap: 2px;
}

.slider-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-weight: bold;
}

.slider-value {
  font-weight: normal;
  font-variant-numeric: tabular-nums;
  color: var(--regular-text-color);
}

/* reduce transparency */
.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.reset-btn {
  justify-self: start;
}

/* while Reduce Transparency is on, the glass settings are kept but have no visible effect */
.is-muted .presets,
.is-muted .slider-row {
  opacity: 0.55;
}
</style>
