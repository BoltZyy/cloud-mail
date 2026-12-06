<template>
  <section id="playground" class="pub-section" aria-labelledby="playground-title">
    <span class="pub-eyebrow">Playground</span>
    <h2 id="playground-title" class="pub-h2">A little room to play.</h2>
    <p class="pub-lead">Light games and small activities for when you just want a break. Opening soon.</p>

    <div class="pub-grid">
      <article v-for="item in items" :key="item.title" class="pub-card">
        <span class="pub-badge">Soon</span>
        <h3 class="item-title">{{ item.title }}</h3>
        <p class="item-text">{{ item.text }}</p>
      </article>
    </div>
  </section>
</template>

<script setup>
const items = [
  {title: 'Quick games', text: 'Short rounds you can finish between messages.'},
  {title: 'Small activities', text: 'Easygoing things to do, no pressure.'},
  {title: 'Just for fun', text: 'More ideas are on their way.'},
]
</script>

<style scoped>
.item-title {
  margin-top: 14px;
  font-size: 18px;
  font-weight: 600;
}

.item-text {
  margin-top: 6px;
  color: var(--pub-muted);
}
</style>
