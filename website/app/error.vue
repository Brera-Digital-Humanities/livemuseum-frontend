<template>
  <main>
    <h1 class="title title-large">
      {{ error.status === 404 ? '404' : 'Errore' }}
    </h1>
    <p>
      {{ error.status === 404 ? (error.message || 'Pagina non trovata') : 'Si è verificato un errore, riprova più tardi.' }}
    </p>
    <UiButton label="Pagina iniziale" @click="clearError({ redirect: '/' })" />
  </main>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

useHead({
  htmlAttrs: {
    lang: 'it',
  },
})
</script>

<style scoped>
main {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--app-padding);
  min-height: 100vh;
  padding: var(--app-padding);
  text-align: center;
  background-color: var(--bg-color);
}
</style>
