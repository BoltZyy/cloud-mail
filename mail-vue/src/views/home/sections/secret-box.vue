<template>
  <section id="secret-box" class="secret pub-section" aria-labelledby="secret-title">
    <div class="secret-intro">
      <span class="pub-eyebrow">Secret Box</span>
      <h2 id="secret-title" class="pub-h2">Say it without saying who.</h2>
      <p class="pub-lead">A place for anonymous notes and confessions. Opening soon.</p>
    </div>

    <div class="note">
      <div class="note-top">
        <span class="note-label">A note, no name</span>
        <span class="pub-badge">Soon</span>
      </div>
      <textarea class="note-input" rows="4" disabled aria-label="Secret Box message (not available yet)"
                placeholder="Write something you've been holding on to…"/>
      <div class="note-foot">
        <button type="button" class="pub-btn" disabled>Drop it in</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.secret {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: 56px;
}

/* the note: its own shape (one sharp corner), solid, hairline border, no shadow */
.note {
  padding: 20px 22px 22px;
  border: 1px solid var(--pub-note-border);
  border-radius: 6px 26px 26px 26px;
  background: var(--pub-note-bg);
}

.note-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--pub-note-border);
}

.note-label {
  font-size: 14px;
  font-weight: 600;
}

.note-input {
  display: block;
  width: 100%;
  margin-top: 14px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--pub-text);
  font: inherit;
  line-height: 1.6;
  resize: none;
}

.note-input::placeholder {
  color: var(--pub-subtle);
}

.note-foot {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

@media (max-width: 820px) {
  .secret {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}
</style>
