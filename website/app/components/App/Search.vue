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
    <ul v-if="data.length">
      <UiButton
        v-for="item in data"
        :key="item.value"
        as="li"
        size="sm"
        :disabled="!item.value"
        rounded
        padded
        variant="outline"
        :label="item.type === 'province' ? `Provincia di ${item.value}` : item.value"
        @click="onGeolocalize(item)"
      />
    </ul>
  </form>
</template>

<script setup lang="ts">
const route = useRoute()
const searchInput = ref(route.query.q ? String(route.query.q) : undefined)

const debouncedQuery = refDebounced(searchInput, 400)
const { data } = await useFetch('/api/geolocate', {
  query: { q: debouncedQuery },
  default: () => [],
  server: false,
})

function onSubmit(e: any) {
  e.preventDefault()
  navigateTo({
    name: 'schede',
    ...(searchInput.value && { query: { q: searchInput.value } }),
  })
}

function onGeolocalize(item: any) {
  if (!route.query.q)
    searchInput.value = undefined

  navigateTo({
    name: 'schede',
    query: { ...route.query, location: item.type === 'province' ? (item as any).sigla : item.value },
  })
}
</script>

<style lang="postcss" scoped>
form {
  position: relative;
  display: flex;
  gap: 4px;

  span,
  ul {
    position: absolute;
    padding-block: 10px;
    @supports not (padding-block: 0) {
      padding-top: 10px;
      padding-bottom: 10px;
    }
  }
  span {
    bottom: 100%;
  }
  ul {
    top: 100%;
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
    max-width: 100%;
    margin-right: calc(var(--app-padding) * 2);
    font-size: 0;

    :deep(li) {
      cursor: pointer;
    }
  }
}
</style>
