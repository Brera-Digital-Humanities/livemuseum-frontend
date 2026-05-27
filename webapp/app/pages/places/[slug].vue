<template>
  <main class="place-stub">
    <NuxtLink to="/" class="back">
      <Icon name="lucide:arrow-left" size="20" /> home
    </NuxtLink>
    <h1>{{ slug }}</h1>
    <p>Scheda luogo — in arrivo (SCR-02 / 03 / 04).</p>
  </main>
</template>

<script setup lang="ts">
// Minimal stub so SnippetCard links resolve. Replaced in Phase 2 with the
// schedaType-dispatched place card (SchedaLivemuseum / SchedaUnlockable / CommunityPlace).
const route = useRoute()
const slug = computed(() => String(route.params.slug))
</script>

<style scoped>
.place-stub {
  min-height: 100dvh;
  padding: max(20px, env(safe-area-inset-top)) 16px 96px;
  display: flex;
  flex-direction: column;
  gap: 16px;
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
p {
  color: var(--fg-mute);
}
</style>
