<template>
  <section id="secret-box" class="pub-section" aria-labelledby="secret-title">
    <span class="pub-eyebrow">Secret Box</span>
    <h2 id="secret-title" class="pub-h2">Say it without saying who.</h2>
    <p class="pub-lead">A place for anonymous notes and confessions. Opening soon.</p>

    <div class="pub-card box">
      <textarea class="box-input" rows="3" disabled aria-label="Secret Box message (not available yet)"
                placeholder="Write something you've been holding on to…"/>
      <div class="box-footer">
        <span class="pub-badge">Soon</span>
        <button type="button" class="pub-pill pub-pill-primary" disabled>Drop it in</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.box {
  max-width: 560px;
  margin-top: 28px;
}

.box-input {
  display: block;
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--pub-border);
  border-radius: 18px;
  background: var(--pub-bg);
  color: var(--pub-text);
  line-height: 1.5;
  resize: none;
}

.box-input::placeholder {
  color: var(--pub-muted);
}

.box-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
}
</style>
