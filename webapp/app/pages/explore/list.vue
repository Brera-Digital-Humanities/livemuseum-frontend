<template>
  <main class="explore-stub">
    <NuxtLink to="/" class="back">
      <Icon name="lucide:arrow-left" size="20" /> home
    </NuxtLink>
    <h1>Esplora · lista</h1>
    <p v-if="q">Ricerca: <strong>{{ q }}</strong></p>
    <p class="muted">Lista risultati — in arrivo (SCR-10).</p>
  </main>
</template>

<script setup lang="ts">
// Stub so the home search has a destination. Replaced in Phase 4 (SCR-10).
const route = useRoute()
const q = computed(() => String(route.query.q ?? ''))
</script>

<style scoped>
.explore-stub {
  min-height: 100dvh;
  padding: max(20px, env(safe-area-inset-top)) 16px 96px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--fg-mute);
  text-decoration: none;
  font-size: 13px;
}
h1 {
  font-size: 20px;
  margin: 0;
}
.muted {
  color: var(--fg-mute);
}
</style>
