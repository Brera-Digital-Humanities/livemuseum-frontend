<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
const places = usePlaces()
onMounted(() => {
  void places.load()
})
</script>
