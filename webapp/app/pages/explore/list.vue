<template>
  <main class="explore-list">
    <header class="bar">
      <NuxtLink to="/" class="back" aria-label="Home">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <h1 class="title">
        {{ q ? `«${q}»` : 'Esplora' }}
      </h1>
      <NuxtLink to="/explore" class="view" aria-label="Vedi mappa">
        <Icon name="lucide:map" size="18" />
      </NuxtLink>
    </header>

    <ExploreFilterBar />

    <div class="sortrow">
      <span class="ordina">Ordina</span>
      <select v-model="sort" class="sort" aria-label="Ordinamento">
        <option value="closest">
          più vicino
        </option>
        <option value="photos">
          più foto
        </option>
        <option value="reviews">
          più recensioni
        </option>
        <option value="visits">
          più visite
        </option>
        <option value="recent">
          aggiunti di recente
        </option>
        <option value="unlock">
          solo da sbloccare
        </option>
      </select>
    </div>

    <div v-if="loading && !loaded" class="state">
      Caricamento luoghi…
    </div>
    <div v-else-if="error" class="state state-error">
      {{ error }}
      <UiButton
        variant="outline"
        size="sm"
        rounded
        label="Riprova"
        @click="load({ q })"
      />
    </div>
    <div v-else-if="!rows.length" class="state">
      {{ q ? `Nessun risultato per «${q}».` : 'Nessun luogo con questi filtri. Estendi il raggio o azzera i filtri.' }}
    </div>

    <div v-else class="rows">
      <SnippetCard
        v-for="p in rows"
        :key="p.id"
        :place="p"
        context="list"
        :show-distance="!!userCoords"
        :distance-m="distanceOf(p) ?? undefined"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import type { ExploreSort } from '~/composables/useExplore'

definePageMeta({ name: 'explore-list' })

const route = useRoute()
const q = computed(() => String(route.query.q ?? '').trim())

const { loaded, loading, error, userCoords, sortedBy, distanceOf, load } = useExplore()

const sort = ref<ExploreSort>('closest')
const rows = computed(() => sortedBy(sort.value))

onMounted(() => load({ q: q.value }))
// Re-search when the ?q= changes (e.g. a new search from the home header).
watch(q, val => load({ q: val }))
</script>

<style scoped>
.explore-list {
  min-height: 100dvh;
  padding-bottom: 96px;
}
.bar {
  position: sticky;
  top: 0;
  z-index: 6;
  display: grid;
  grid-template-columns: 36px 1fr 36px;
  align-items: center;
  gap: 12px;
  padding: max(14px, env(safe-area-inset-top)) 16px 12px;
  background: var(--bg);
}
.back,
.view {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-elev);
  display: grid;
  place-items: center;
  color: var(--fg);
  text-decoration: none;
}
.title {
  text-align: center;
  font-size: 16px;
  margin: 0;
}
.sortrow {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.ordina {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--fg-dim);
}
.sort {
  background: var(--bg-elev);
  border: 1px solid var(--line);
  color: var(--fg);
  font-family: inherit;
  font-size: 13px;
  padding: 6px 10px;
  border-radius: var(--radius-pill);
}
.state {
  text-align: center;
  color: var(--fg-mute);
  padding: 48px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}
.state-error {
  color: var(--danger);
}
.rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px;
}
</style>
