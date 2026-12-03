<template>
  <div class="app-padding app-search">
    <UiPopover
      :as-child="false"
      :open="!!searchInput?.trim().length"
      :side
      @open-auto-focus="(e) => { e.preventDefault() }"
    >
      <template #trigger>
        <UiInput
          v-model="searchInput"
          size="xl"
          variant="primary"
          placeholder="Search…"
          @keyup.enter="onSubmit"
        >
          <template v-if="!!searchInput?.trim()" #trailing>
            <UiButton icon="cross" variant="ghost" @click="reset()" />
          </template>
        </UiInput>
      </template>

      <ul v-if="canSearch">
        <UiButton
          as="li"
          size="lg"
          variant="secondary"
          :label="`Cerca “${searchInput?.trim()}”`"
          @click="onSubmit"
        />
      </ul>
      <template v-if="data.length">
        <h6 class="text-small">
          Trova a
        </h6>
        <ul>
          <UiButton
            v-for="item in data"
            :key="item.location"
            as="li"
            size="lg"
            variant="secondary"
            :label="item.type === 'province' ? `Provincia di ${item.value}` : item.value"
            @click="onGeolocalize(item)"
          />
        </ul>
      </template>
    </UiPopover>
    <div class="active__wrapper">
      <UiButton
        v-if="route.query.q"
        :to="{ name: 'schede', query: { ...route.query, q: undefined, page: undefined } }"
        variant="accent"
        :label="String(route.query.q)"
        icon="cross"
      />
      <UiButton
        v-if="route.query.location"
        :to="{ name: 'schede', query: { ...route.query, location: undefined, page: undefined } }"
        variant="accent"
        :label="String(route.query.location)"
        icon="cross"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LocationSuggestion } from '#shared/types/location'

defineProps<{
  side?: 'top' | 'bottom'
}>()

const route = useRoute()
const searchInput = ref<string>()

const debouncedQuery = refDebounced(searchInput, 400)
const canSearch = computed(() => (searchInput.value?.trim().length ?? 0) >= 2)
const { data } = await useFetch('/api/geolocate', {
  query: { q: debouncedQuery },
  default: () => [],
  server: false,
})

function reset() {
  searchInput.value = undefined
}

function onSubmit(e: Event) {
  e.preventDefault()
  if (searchInput.value?.trim() && !canSearch.value)
    return

  navigateTo({
    name: 'schede',
    ...(searchInput.value?.trim() && {
      query: { q: searchInput.value },
    }),
  })

  reset()
}
function onGeolocalize(item: LocationSuggestion) {
  navigateTo({
    name: 'schede',
    query: {
      ...route.query,
      location: item.location,
    },
  })

  reset()
}
</script>

<style scoped>
.app-search {
  position: relative;
  width: min(480px, 85vw);

  .active__wrapper {
    position: absolute;
    top: 100%;
    display: flex;
    gap: 4px;
    padding-block: 10px;
    @supports not (padding-block: 0) {
      padding-top: 10px;
      padding-bottom: 10px;
    }
    max-width: 100%;
    font-size: 0;
  }
}

h6 {
  padding: 7px 3px 1px;
  color: var(--ui-neutral-solid);
  font-weight: var(--regular);
}
ul {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-block: 4px;
  gap: 4px;

  &:deep(li) {
    justify-content: flex-start;
    cursor: pointer;
    user-select: none;
  }
}
</style>
