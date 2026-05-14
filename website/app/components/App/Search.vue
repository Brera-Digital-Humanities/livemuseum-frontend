<template>
  <form class="app-padding" @submit="onSubmit">
    <span v-if="route.query.q" class="text-small"> Risultati ricerca per </span>
    <UiInput
      v-model="searchInput"
      size="xl"
      :variant="route.query.q ? 'primary' : 'outline'"
      placeholder="Search…"
    />
    <UiButton
      type="submit"
      size="xl"
      variant="accent"
      :icon="{ collection: 'app', name: 'search' }"
    />
  </form>
</template>

<script setup lang="ts">
const route = useRoute()
const searchInput = ref(route.query.q ? String(route.query.q) : undefined)

function onSubmit(e: any) {
  e.preventDefault()
  navigateTo({
    name: 'schede',
    ...(searchInput.value && { query: { q: searchInput.value } }),
  })
}
</script>

<style lang="postcss" scoped>
form {
  display: flex;
  gap: 4px;

  span {
    position: absolute;
    transform: translateY(-125%);
  }
}
</style>
