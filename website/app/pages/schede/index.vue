<template>
  <div style="background-color: var(--bg-color);">
    <header>
      <AppSearch />
    </header>
    <main id="search-wrapper">
      <AppBlock
        v-if="records?.meta.facets.location"
        divider
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Localizzazione
          </h2>
        </template>

        <div class="location">
          {{ records.meta.facets.location.provincia ? `Provincia di ${records.meta.facets.location.provincia}` : records.meta.facets.location.regione || records.meta.facets.location.comune }}
          <UiButton
            :to="{ query: { ...route.query, location: undefined, page: undefined } }"
            variant="accent"
            label="Rimuovi"
            icon="cross"
          />
        </div>
      </AppBlock>
      <AppBlock
        v-if="records?.meta.facets.types.length"
        divider
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Tipologia
          </h2>
        </template>

        <div class="types">
          <UiToggle
            v-for="type in records.meta.facets.types"
            :key="type"
            :model-value="type === activeType"
            size="xl"
            :label="type"
            @click="toggleType(type)"
          />
        </div>
      </AppBlock>
      <AppBlock
        v-if="records?.meta.facets.services.length"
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
            v-for="service in records.meta.facets.services"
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
const q = computed(() => route.query.q ? String(route.query.q) : undefined)
const activeType = computed(() => route.query.type ? String(route.query.type) : undefined)
const activeServices = computed(() => {
  if (!route.query.services)
    return []
  return (Array.isArray(route.query.services) ? route.query.services : [route.query.services]).map(String)
})
const activeLocation = computed(() => route.query.location ? String(route.query.location) : undefined)
const page = computed(() => {
  const p = Number.parseInt(String(route.query.page))
  return (Number.isNaN(p) || p <= 1) ? 1 : p
})
const itemsPerPage = 12
const { data: records } = await useFetch('/api/search', {
  query: {
    limit: itemsPerPage,
    page,
    q,
    type: activeType,
    services: activeServices,
    location: activeLocation,
  },
})

console.log(records.value)

function toggleType(value: string) {
  navigateTo({
    query: {
      ...route.query,
      type: value === activeType.value ? undefined : value,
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
</script>

<style lang="postcss" scoped>
header {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: clamp(384px, 50vh, 640px);
  padding-top: 64px;
}

.location {
  display: flex;
  align-items: center;
  gap: 10px;
}

.types,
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
