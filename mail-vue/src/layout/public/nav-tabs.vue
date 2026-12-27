<template>
  <div ref="rootEl" class="tabs" :class="[`tabs--${variant}`, {'is-measured': measured, 'is-ready': ready}]">
    <span v-show="hasActive" class="tabs-indicator" :style="{transform: `translateX(${x}px)`, width: `${w}px`}" aria-hidden="true"/>
    <ul class="tabs-list">
      <li v-for="item in items" :key="item.id">
        <a :ref="el => setTab(item.id, el)" class="tab" :class="{'is-active': item.id === modelValue}"
           :href="'#' + item.id" :aria-current="item.id === modelValue ? 'true' : undefined"
           @click.prevent="emit('select', item.id)">
          <svg v-if="variant === 'bottom'" class="tab-icon" viewBox="0 0 24 24" width="22" height="22" fill="none"
               stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
               aria-hidden="true">
            <path v-for="d in item.icon" :key="d" :d="d"/>
          </svg>
          <span class="tab-label">{{ item.label }}</span>
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import {computed, nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue'

const props = defineProps({
  items: {type: Array, required: true},
  modelValue: {type: String, default: ''},
  variant: {type: String, default: 'top'},
})
const emit = defineEmits(['select'])

// On a page that is not the homepage nothing is active: the indicator is hidden instead of sitting under a stale tab.
const hasActive = computed(() => props.items.some(item => item.id === props.modelValue))

const rootEl = ref(null)
const tabEls = {}
const x = ref(0)
const w = ref(0)
const measured = ref(false)
const ready = ref(false)
let observer = null

function setTab(id, el) {
  if (el) tabEls[id] = el
}

// Places the indicator under the active item. A hidden instance (display: none) has no width,
// so it is skipped and measured again by the ResizeObserver once it becomes visible.
function measure() {
  const el = tabEls[props.modelValue]
  if (!el || !el.offsetWidth) return
  x.value = el.offsetLeft
  w.value = el.offsetWidth
  if (!measured.value) {
    measured.value = true
    // the first placement must not animate
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ready.value = true
    }))
  }
}

watch(() => props.modelValue, () => nextTick(measure))

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && rootEl.value) {
    observer = new ResizeObserver(measure)
    observer.observe(rootEl.value)
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure)
})

onBeforeUnmount(() => observer && observer.disconnect())
</script>

<style scoped>
.tabs {
  position: relative;
}

.tabs-list {
  position: relative;
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tabs-indicator {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 0;
  background: var(--glass-lens-bg);
  box-shadow: var(--glass-lens-shadow);
  opacity: 0;
  pointer-events: none;
}

.tabs.is-measured .tabs-indicator {
  opacity: 1;
}

.tabs.is-ready .tabs-indicator {
  transition: transform 0.35s cubic-bezier(0.3, 0.9, 0.3, 1), width 0.35s cubic-bezier(0.3, 0.9, 0.3, 1);
}

.tab {
  position: relative;
  display: flex;
  align-items: center;
  color: var(--pub-subtle);
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.tab:hover,
.tab.is-active {
  color: var(--pub-text);
}

/* ----- top bar (desktop) ----- */
.tabs--top .tabs-indicator {
  border-radius: 999px;
}

.tabs--top .tabs-list {
  gap: 2px;
}

.tabs--top .tab {
  height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 14px;
}

/* ----- bottom bar (mobile) ----- */
.tabs--bottom .tabs-indicator {
  border-radius: 999px;
}

.tabs--bottom li {
  flex: 1;
  min-width: 0;
}

.tabs--bottom .tab {
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  height: 52px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 1.2;
}

.tabs--bottom .tab.is-active {
  font-weight: 600;
}

@media (max-width: 340px) {
  .tabs--bottom .tab {
    font-size: 10px;
  }
}

.tabs--bottom .tab-icon {
  color: inherit;
  transition: color 0.2s ease;
}

.tabs--bottom .tab.is-active .tab-icon {
  color: var(--pub-accent-text);
}

.tab-label {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
