<template>
  <UiApp class="app">
    <!-- <div class="app"> -->
    <NuxtAnnouncer />
    <NuxtRouteAnnouncer />
    <AppHeader />
    <NuxtPage />
    <AppFooter />
    <!-- </div> -->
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
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>
