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
  titleTemplate: title => title ? `${title} %separator Livemuseum` : '%siteName',
  htmlAttrs: {
    lang: 'it',
  },
})
</script>

<style lang="postcss">
#app {
  min-height: 100vh;
}
</style>
