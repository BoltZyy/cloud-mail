<template>
  <!-- Desktop: floating top bar. Mobile: compact top bar (logo, theme, CTA); navigation moves to the bottom dock. -->
  <header class="pub-nav-wrap">
    <nav class="pub-nav" aria-label="Main">
      <router-link to="/" class="pub-brand" @click="goHome">
        <span class="pub-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="4"/>
            <path d="m4 8 8 6 8-6"/>
          </svg>
        </span>
        <span class="pub-brand-name">{{ brand }}</span>
      </router-link>

      <NavTabs class="pub-nav-tabs" variant="top" :items="navItems" :model-value="activeTab" @select="go"/>

      <div class="pub-nav-actions">
        <router-link :to="{name: 'announcements'}" class="pub-icon-btn pub-nav-bell" :class="{'is-current': onAnnouncements}"
                     :aria-label="bellLabel" :aria-current="onAnnouncements ? 'page' : undefined">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
          </svg>
          <span v-if="newTotal > 0" class="pub-bell-dot" aria-hidden="true"/>
        </router-link>
        <button type="button" class="pub-icon-btn pub-nav-qs" data-qs-trigger :aria-label="t('appearanceTitle')"
                aria-haspopup="dialog" :aria-expanded="qsOpen" aria-controls="pub-quick-settings"
                @click="onQuickSettings">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 7h8M18 7h2M4 17h2M12 17h8"/>
            <circle cx="15" cy="7" r="2.5"/>
            <circle cx="9" cy="17" r="2.5"/>
          </svg>
        </button>
        <button type="button" class="pub-icon-btn"
                :aria-label="uiStore.dark ? 'Switch to light mode' : 'Switch to dark mode'" @click="toggleTheme">
          <svg v-if="uiStore.dark" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
               stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>
          </svg>
        </button>

        <router-link class="pub-pill pub-pill-primary pub-nav-cta" :to="hasToken ? '/inbox' : '/login'">
          Open Mail
        </router-link>
      </div>
    </nav>
  </header>

  <!-- Mobile only: floating bottom navigation. Hidden while a text field is focused / the keyboard is open. -->
  <nav class="pub-dock" :class="{'is-hidden': dockHidden}" aria-label="Sections">
    <div class="pub-dock-row">
      <div class="pub-dock-bar">
        <NavTabs variant="bottom" :items="navItems" :model-value="activeTab" @select="go"/>
      </div>
      <button type="button" class="pub-dock-action" data-qs-trigger :aria-label="t('appearanceTitle')"
              aria-haspopup="dialog" :aria-expanded="qsOpen" aria-controls="pub-quick-settings"
              @click="onQuickSettings">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"
             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 7h8M18 7h2M4 17h2M12 17h8"/>
          <circle cx="15" cy="7" r="2.5"/>
          <circle cx="9" cy="17" r="2.5"/>
        </svg>
      </button>
    </div>
  </nav>

  <QuickSettings :keyboard-open="dockHidden"/>
</template>

<script setup>
import {computed, nextTick, watch} from 'vue'
import {useI18n} from 'vue-i18n'
import {useRoute, useRouter} from 'vue-router'
import NavTabs from '@/layout/public/nav-tabs.vue'
import QuickSettings from '@/layout/public/quick-settings.vue'
import {useQuickSettings} from '@/layout/public/use-quick-settings.js'
import {navItems, sectionIds} from '@/layout/public/nav-items.js'
import {useKeyboardOpen} from '@/layout/public/use-keyboard-open.js'
import {getSectionTarget, scrollToY} from '@/layout/public/scroll.js'
import {useActiveSection} from '@/layout/public/use-active-section.js'
import {useTheme} from '@/layout/public/use-theme.js'
import {useHasToken} from '@/layout/public/use-has-token.js'
import {useBrandName} from '@/layout/public/use-brand.js'
import {activeTabFor, isHomeRoute, planTabClick} from '@/layout/public/nav-route-logic.js'
import {useAnnouncements} from '@/views/announcements/use-announcements.js'

const {uiStore, toggleTheme} = useTheme()
const hasToken = useHasToken()
const brand = useBrandName()
const {t} = useI18n()
const {open: qsOpen, toggle: toggleQuickSettings} = useQuickSettings()

function onQuickSettings(e) {
  toggleQuickSettings(e.currentTarget)
}
const route = useRoute()
const router = useRouter()
const {newTotal} = useAnnouncements()
const {active, select, refresh} = useActiveSection(sectionIds, 'home')

const onAnnouncements = computed(() => route.name === 'announcements')
const bellLabel = computed(() => (newTotal.value > 0 ? t('annBellNew', {count: newTotal.value}) : t('annBell')))
// the tabs are homepage sections: nothing is highlighted on other pages
const activeTab = computed(() => activeTabFor(route.name, active.value))

// Pins the tab as active and scrolls to its exact (reachable) position, so a short section
// near the bottom, like Community, stays selected even though it cannot reach the top of the screen.
function scrollToTab(id) {
  const y = id === 'home' ? 0 : getSectionTarget(id)
  if (y === null) return
  select(id)
  scrollToY(y)
}

// A tab picked on another public page (e.g. /announcements) first shows the homepage, then scrolls (see onRouteChange).
let pendingTab = null

function go(id) {
  const plan = planTabClick(route.name, id)
  if (plan.type === 'scroll') {
    scrollToTab(plan.id)
    return
  }
  pendingTab = plan.id
  router.push({name: 'home'}).then(failure => {
    if (failure) pendingTab = null
  })
}

// On the homepage the brand scrolls to the top; elsewhere its router-link does the navigation.
function goHome() {
  if (isHomeRoute(route.name)) go('home')
}

// A page change starts at the top, the section tracker measures the new page, and a pending tab scrolls into place.
async function onRouteChange(name, previous) {
  if (!previous || name === previous) return
  window.scrollTo({top: 0, behavior: 'auto'})
  await nextTick()
  refresh()
  const id = pendingTab
  pendingTab = null
  if (id && isHomeRoute(name)) scrollToTab(id)
}

watch(() => route.name, onRouteChange)

// Keep the dock out of the way of forms and the Android keyboard (shared signal, see use-keyboard-open.js).
const dockHidden = useKeyboardOpen()
</script>

<!--
  Glass look comes only from the shared --glass-* tokens (layout/public/appearance.css):
  background, border, shadow and backdrop filter. Reduce Transparency is handled by the tokens.
-->
<style scoped>
.pub-nav-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  display: flex;
  justify-content: center;
  padding: calc(12px + env(safe-area-inset-top, 0px)) 12px 0;
  pointer-events: none;
}

.pub-nav {
  pointer-events: auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  width: min(960px, 100%);
  height: 56px;
  padding: 0 8px 0 16px;
  border: 1px solid var(--glass-border-color);
  border-radius: 999px;
  background: var(--glass-fill);
  box-shadow: var(--glass-shadow-effect);
  -webkit-backdrop-filter: var(--glass-backdrop);
  backdrop-filter: var(--glass-backdrop);
}

.pub-brand {
  justify-self: start;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.pub-brand-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pub-brand-mark {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--pub-accent);
  color: var(--pub-on-accent);
}

.pub-nav-actions {
  justify-self: end;
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
}

.pub-nav-qs[aria-expanded="true"],
.pub-dock-action[aria-expanded="true"] {
  color: var(--pub-accent-text);
}

.pub-nav-cta {
  height: 40px;
  padding: 0 18px;
  font-size: 14px;
}

.pub-nav-bell {
  position: relative;
  text-decoration: none;
}

.pub-nav-bell.is-current {
  background: var(--pub-accent-soft);
  color: var(--pub-accent-text);
}

/* a plain dot with a ring in the bar colour so it stays visible on glass; the button label carries the count */
.pub-bell-dot {
  position: absolute;
  top: 11px;
  right: 12px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--pub-accent);
  box-shadow: 0 0 0 2px var(--glass-solid);
}

/* ---------- bottom dock (mobile) ---------- */
.pub-dock {
  display: none;
}

@media (max-width: 820px) {
  .pub-nav {
    display: flex;
    justify-content: space-between;
    padding-left: 14px;
  }

  .pub-nav-tabs,
  .pub-nav-qs {
    display: none;
  }

  .pub-dock {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    z-index: 50;
    display: flex;
    justify-content: center;
    padding: 0 12px;
    pointer-events: none;
    transition: transform 0.25s ease, visibility 0s;
  }

  /* Slides fully off-screen, then drops out of rendering. No opacity here: a fading ancestor would turn
     the dock into a backdrop root and force an offscreen group while the glass animates. */
  .pub-dock.is-hidden {
    transform: translateY(calc(100% + 24px));
    visibility: hidden;
    transition: transform 0.25s ease, visibility 0s linear 0.25s;
  }

  /* tab capsule + a separate round button (like the accessory next to Apple Music's tab bar) */
  .pub-dock-row {
    display: flex;
    align-items: stretch;
    gap: 8px;
    width: min(420px, 100%);
  }

  .pub-dock-bar {
    pointer-events: auto;
    flex: 1;
    min-width: 0;
    padding: 6px;
    border: 1px solid var(--glass-border-color);
    border-radius: 999px;
    background: var(--glass-fill);
    box-shadow: var(--glass-shadow-effect);
    -webkit-backdrop-filter: var(--glass-backdrop);
    backdrop-filter: var(--glass-backdrop);
  }

  /* same height as the capsule: 6 + 52 + 6 + 2px border */
  .pub-dock-action {
    pointer-events: auto;
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 66px;
    padding: 0;
    border: 1px solid var(--glass-border-color);
    border-radius: 999px;
    background: var(--glass-fill);
    box-shadow: var(--glass-shadow-effect);
    -webkit-backdrop-filter: var(--glass-backdrop);
    backdrop-filter: var(--glass-backdrop);
    color: var(--pub-text);
    font: inherit;
    -webkit-appearance: none;
    appearance: none;
    cursor: pointer;
    transition: transform 0.2s ease;
  }

  .pub-dock-action:active {
    transform: scale(0.96);
  }
}

/* no backdrop-filter support: fall back to a solid surface (kept last so it wins over the rules above) */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .pub-nav,
  .pub-dock-bar,
  .pub-dock-action {
    background: var(--glass-solid);
  }
}
</style>
