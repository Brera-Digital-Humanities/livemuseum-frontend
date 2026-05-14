<template>
  <div style="background-color: var(--bg-color);">
    <header>
      <AppSearch />
    </header>
    <main>
      <AppBlock
        v-if="types.size"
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
          <UiButton
            v-for="category in types"
            :key="category"
            size="xl"
            :label="category"
          />
        </div>
      </AppBlock>
      <AppBlock
        v-if="services.size"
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
          <UiButton
            v-for="service in services"
            :key="service"
            size="sm"
            rounded
            padded
            variant="outline"
            :label="service"
          />
        </div>
      </AppBlock>

      <div v-if="records?.data?.length" class="records__container app-padding">
        <CardRecord v-for="record in records.data" :key="record.id" v-bind="record" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute('schede')
const q = computed(() => route.query.q ? String(route.query.q) : undefined)

const { data: records } = await useFetch('/api/search', {
  query: {
    q,
  },
})

const types = computed(() => new Set(records.value?.data?.map(({ type }) => type).filter(Boolean) as string[] ?? []))
const services = computed(() => new Set(records.value?.data?.flatMap(({ services }) => services).filter(Boolean) as string[] ?? []))
</script>

<style lang="postcss" scoped>
header {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: clamp(384px, 50vh, 640px);
  padding-top: 64px;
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
</style>
