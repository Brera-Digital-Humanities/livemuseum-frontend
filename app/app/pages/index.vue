<template>
  <main class="home">
    <header class="header">
      <h1 class="brand title">
        lovemuseum
      </h1>
      <span class="badge">pre-MVP</span>
    </header>

    <div v-if="!loaded" class="loading">
      Caricamento luoghi…
    </div>

    <section v-else>
      <div v-if="posts.length === 0" class="empty">
        <p>Nessuna foto caricata. Inizia da +.</p>
      </div>
      <div v-else class="grid">
        <PostCard v-for="p in posts" :key="p.id" :post="p" />
      </div>
    </section>

    <NuxtLink to="/capture" class="fab" aria-label="Nuova cattura">
      <Icon name="lucide:plus" size="28" />
    </NuxtLink>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ name: 'home' })

const { posts } = usePosts()
const { loaded } = usePlaces()
</script>

<style scoped>
.home {
  min-height: 100dvh;
  padding: max(20px, env(safe-area-inset-top)) 16px 96px;
}
.header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 24px;
}
.brand {
  font-size: 18px;
  margin: 0;
}
.badge {
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--fg-dim);
}
.loading {
  color: var(--fg-mute);
  text-align: center;
  padding: 60px 0;
}
.empty {
  text-align: center;
  color: var(--fg-mute);
  padding: 60px 24px;
  border: 1px dashed var(--line);
  border-radius: var(--radius);
}
.grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
@media (min-width: 720px) {
  .grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
  }
}
.fab {
  position: fixed;
  right: 20px;
  bottom: max(24px, env(safe-area-inset-bottom));
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-fg);
  display: grid;
  place-items: center;
  text-decoration: none;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
  z-index: 10;
}
</style>
