<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </UApp>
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
}
</style>
