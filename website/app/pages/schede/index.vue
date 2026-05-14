<template>
  <div style="background-color: var(--bg-color);">
    <header>
      <AppSearch v-model:value="searchInput" />
    </header>
    <main>
      <pre> {{ data }}</pre>
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute('schede')
const searchInput = ref<string | undefined>(route.query.q ? String(route.query.q) : undefined)

const { data } = await useFetch('/api/search', {
  query: {
    q: searchInput,
  },
})
</script>

<style lang="postcss" scoped>
header {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: clamp(384px, 50vh, 640px);
  padding-top: 64px;
}
</style>
