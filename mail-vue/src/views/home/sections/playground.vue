<template>
  <section id="playground" class="pub-section" aria-labelledby="playground-title">
    <span class="pub-eyebrow">Playground</span>
    <h2 id="playground-title" class="pub-h2">A little room to play.</h2>
    <p class="pub-lead">Light games and small activities for when you just want a break. Opening soon.</p>

    <ul class="tiles">
      <li v-for="item in items" :key="item.title" class="tile">
        <span class="tile-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"
               stroke-linecap="round" stroke-linejoin="round">
            <path v-for="d in item.icon" :key="d" :d="d"/>
          </svg>
        </span>
        <h3 class="tile-title">{{ item.title }}</h3>
        <p class="tile-text">{{ item.text }}</p>
        <span class="pub-badge">Soon</span>
      </li>
    </ul>
  </section>
</template>

<script setup>
const items = [
  {
    title: 'Quick games',
    text: 'Short rounds between messages.',
    icon: [
      'M7 6h10a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4c-1.5 0-2.2-.8-3-2h-4c-.8 1.2-1.5 2-3 2a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z',
      'M7.5 10v4M5.5 12h4',
      'M15.5 11.5h.01M18 13h.01',
    ],
  },
  {
    title: 'Small activities',
    text: 'Easygoing things to do.',
    icon: ['M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
  },
  {
    title: 'Just for fun',
    text: 'No goals, no pressure.',
    icon: [
      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
      'M8.5 14c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8',
      'M9 9.5h.01M15 9.5h.01',
    ],
  },
  {
    title: 'More ideas',
    text: 'Something new every so often.',
    icon: ['M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z', 'M10 20.5h4'],
  },
]
</script>

<style scoped>
.tiles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 28px 0 0;
  padding: 0;
  list-style: none;
}

.tile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 18px;
  border: 1px solid var(--pub-border);
  border-radius: 20px;
  background: var(--pub-card);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.tile-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin-bottom: 8px;
  border-radius: 14px;
  background: var(--pub-accent-soft);
  color: var(--pub-accent-text);
  transition: transform 0.25s cubic-bezier(0.3, 1.5, 0.5, 1);
}

.tile-title {
  font-size: 16px;
  font-weight: 600;
}

.tile-text {
  margin-bottom: 10px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--pub-subtle);
}

.tile:active {
  transform: scale(0.98);
}

.tile:active .tile-icon {
  transform: rotate(-8deg) scale(1.08);
}

/* hover only where a real pointer exists, so touch screens never get a stuck hover state */
@media (hover: hover) {
  .tile:hover {
    transform: translateY(-3px) rotate(-0.6deg);
    border-color: var(--pub-accent-text);
  }

  .tile:nth-child(even):hover {
    transform: translateY(-3px) rotate(0.6deg);
  }

  .tile:hover .tile-icon {
    transform: rotate(-8deg) scale(1.08);
  }
}

@media (min-width: 720px) {
  .tiles {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }
}
</style>
