<template>
  <section id="community" class="pub-section" aria-labelledby="community-title">
    <div class="pub-card community">
      <span class="pub-badge">Soon</span>
      <span class="pub-eyebrow">Community</span>
      <h2 id="community-title" class="pub-h2">A small, friendly neighborhood.</h2>
      <p class="pub-lead">Meet other people who like cozy corners of the internet. We're still building it.</p>
    </div>
  </section>
</template>

<style scoped>
.community {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 36px;
}

.community .pub-eyebrow {
  margin-top: 16px;
  margin-bottom: 8px;
}

@media (max-width: 760px) {
  .community {
    padding: 24px;
  }
}
</style>
