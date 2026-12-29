<template>
  <section id="confession" class="pub-section cs" aria-labelledby="cs-title">
    <div class="cs-inner">
      <h2 id="cs-title" class="pub-h2">{{ tx('title') }}</h2>
      <p class="pub-lead">{{ tx('lead') }}</p>
      <ConfessionWall/>
      <ConfessionAdmin v-if="showAdmin"/>
    </div>
  </section>
</template>

<script setup>
import {computed} from 'vue'
import {useI18n} from 'vue-i18n'
import {useUserStore} from '@/store/user.js'
import ConfessionWall from '@/views/home/confession/ConfessionWall.vue'
import ConfessionAdmin from '@/views/home/confession/ConfessionAdmin.vue'
import {canModerate} from '@/views/home/confession/confession-logic.js'
import {confessionText} from '@/views/home/confession/confession-i18n.js'

const {locale} = useI18n()
const userStore = useUserStore()
const lang = computed(() => (locale.value === 'id' ? 'id' : 'en'))
const tx = (key) => confessionText(key, lang.value)
// Only shown when the signed-in user may moderate. The server still checks every call.
const showAdmin = computed(() => canModerate(userStore.user?.permKeys))
</script>

<style scoped>
.cs-inner { display: grid; gap: 16px; min-width: 0; }
</style>
