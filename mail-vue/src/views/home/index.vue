<template>
  <div class="home">
    <HomeHero />
    <HomeMailAccess />
    <HomePlayground />
    <HomeSecretBox />
    <HomeCommunity />
    <HomeConfession />
  </div>
</template>

<script setup>
import HomeHero from '@/views/home/sections/hero.vue'
import HomeMailAccess from '@/views/home/sections/mail-access.vue'
import HomePlayground from '@/views/home/sections/playground.vue'
import HomeSecretBox from '@/views/home/sections/secret-box.vue'
import HomeCommunity from '@/views/home/sections/community.vue'
import HomeConfession from '@/views/home/sections/confession.vue'
</script>
