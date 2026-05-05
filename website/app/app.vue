<template>
  <UiApp>
    <NuxtAnnouncer />
    <NuxtRouteAnnouncer />
    <AppHeader />
    <NuxtPage />
    <AppFooter />
  </UiApp>
</template>

<script setup lang="ts">
useHead({
  title: 'Livemuseum',
  htmlAttrs: {
    lang: 'en',
  },
})
</script>

<style lang="postcss">
#app {
  min-height: 100vh;
}
</style>
