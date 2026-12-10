<template>
  <section id="community" class="community pub-section" aria-labelledby="community-title">
    <div class="community-inner">
      <span class="pub-eyebrow">Community</span>
      <div class="community-body">
        <h2 id="community-title" class="pub-h2">A small, friendly neighborhood.</h2>
        <p class="pub-lead">Meet other people who like cozy corners of the internet. We're still building it.</p>
        <span class="pub-badge community-badge">Soon</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.community {
  padding-top: 40px;
  padding-bottom: 56px;
}

.community-inner {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 24px;
  padding-top: 32px;
  border-top: 1px solid var(--pub-border);
}

.community-inner .pub-eyebrow {
  margin: 0;
}

.community-badge {
  margin-top: 16px;
}

@media (max-width: 820px) {
  .community {
    padding-top: 24px;
    padding-bottom: 40px;
  }

  .community-inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding-top: 24px;
  }
}
</style>
