<template>
  <main class="saved">
    <header class="bar">
      <h1 class="title">
        Salvati
      </h1>
    </header>

    <div v-if="!auth.isLoggedIn.value" class="state">
      <Icon name="lucide:bookmark" size="32" />
      <p>Accedi per vedere i luoghi e le foto che salvi.</p>
      <UiButton
        :to="loginLink"
        variant="accent"
        size="md"
        rounded
        label="Entra"
      />
    </div>

    <div v-else class="state">
      <Icon name="lucide:bookmark" size="32" />
      <p>I tuoi salvati arriveranno qui a breve.</p>
    </div>
  </main>
</template>

<script setup lang="ts">
// SCR-13 shell. Read view (users/my/bookmarks + folders) lands here once the
// auth flow is verifiable (NOTES #19). Save/unsave writes already work.
definePageMeta({ name: 'saved' })

const auth = useAuth()
const route = useRoute()
const loginLink = computed(() => ({ path: '/auth/login', query: { redirect: route.fullPath } }))
</script>

<style scoped>
.saved {
  min-height: 100dvh;
  padding-bottom: 96px;
}
.bar {
  padding: max(16px, env(safe-area-inset-top)) 16px 12px;
}
.title {
  font-size: 18px;
  margin: 0;
}
.state {
  text-align: center;
  color: var(--fg-mute);
  padding: 60px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}
</style>
