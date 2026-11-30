<template>
  <div style="background-color: var(--bg-color);">
    <header>
      <AppSearch />
    </header>
    <main v-if="pending">
      <div id="search-loading">
        Caricamento…
      </div>
    </main>
    <main v-else id="search-wrapper">
      <AppBlock
        v-if="records?.meta.filters?.categories.length"
        divider
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Tipologia
          </h2>
        </template>

        <div class="categories">
          <UiToggle
            v-for="category in records.meta.filters.categories"
            :key="category"
            :model-value="category === activeCategory"
            size="xl"
            :label="category"
            @click="toggleCategory(category)"
          />
        </div>
      </AppBlock>
      <AppBlock
        v-if="records?.meta.filters?.services.length"
        divider
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Servizi
          </h2>
        </template>
        <div class="services">
          <UiToggle
            v-for="service in records.meta.filters.services"
            :key="service"
            :model-value="activeServices.includes(service)"
            size="sm"
            rounded
            padded
            variant="outline"
            :label="service"
            @click="toggleServices(service)"
          />
        </div>
      </AppBlock>

      <AppBlock divider class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            {{ pluralize('Risultato', records?.meta.total ?? 0, { inclusive: true }) }}
            <template v-if="route.query.q">
              per “{{ q }}”
            </template>
            <!-- <template v-if="records?.meta.facets.location">
              a “{{ records.meta.facets.location.provincia ? `Provincia di ${records.meta.facets.location.provincia}` : records.meta.facets.location.regione || records.meta.facets.location.comune }}”
            </template> -->
          </h2>
        </template>
        <div v-if="records?.data?.length" class="records__container">
          <CardRecord v-for="record in records.data" :key="record.id" v-bind="record" />
        </div>
        <h2 v-else style="margin: 96px auto; text-align: center;">
          Nessun risultato
        </h2>
      </AppBlock>

      <div v-if="records?.meta.total && records.meta.total > itemsPerPage" style="display: flex; justify-content: flex-end; padding: var(--app-padding);">
        <UiPagination
          v-model:page="page"
          :to="page => ({ query: { ...route.query, page } })"
          :items-per-page
          :total="records?.meta.total"
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute('schede')
const q = computed(() => route.query.q
  ? String(route.query.q)
  : undefined)
const activeCategory = computed(() => route.query.category
  ? String(route.query.category)
  : undefined)
const activeServices = computed(() => {
  if (!route.query.services)
    return []
  return (Array.isArray(route.query.services)
    ? route.query.services
    : [route.query.services]).map(String)
})
const activeLocation = computed(() => route.query.location
  ? String(route.query.location)
  : undefined)
const page = computed(() => {
  const p = Number.parseInt(String(route.query.page))
  return (Number.isNaN(p) || p <= 1)
    ? 1
    : p
})
const itemsPerPage = 12
const { data: records, pending } = useFetch('/api/search', {
  query: {
    per_page: itemsPerPage,
    page,
    q,
    category: activeCategory,
    services: activeServices,
    location: activeLocation,
  },
})

function toggleCategory(value: string) {
  navigateTo({
    query: {
      ...route.query,
      category: value === activeCategory.value
        ? undefined
        : value,
      page: undefined,
    },
  })
}
function toggleServices(value: string) {
  const services = [...activeServices.value]
  const index = services.indexOf(value)
  if (index === -1)
    services.push(value)
  else services.splice(index, 1)

  navigateTo({
    query: {
      ...route.query,
      services: services.length ? services : undefined,
      page: undefined,
    },
  })
}

watch(page, () => {
  if (import.meta.client) {
    document.getElementById('search-wrapper')?.scrollIntoView({
      behavior: 'smooth',
    })
  }
})

useHead({
  title: 'Risultati ricerca',
})
</script>

<style scoped>
header {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: clamp(384px, 50vh, 640px);
  padding-top: 64px;
}

#search-loading {
  padding: var(--app-padding);
  text-align: center;
  animation: pulse 2s ease-in-out infinite;
}

.location {
  display: flex;
  align-items: center;
  gap: 10px;
}

.categories,
.services {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.records__container {
  display: grid;
  column-gap: var(--app-gap);
  row-gap: 48px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 384px), 1fr));
  margin-block: 48px 64px;
  @supports not (margin-block: 0) {
    margin-top: 48px;
    margin-bottom: 64px;
  }
}

.Pagination {
  margin-inline: auto;
  padding: var(--app-padding);
}
</style>
