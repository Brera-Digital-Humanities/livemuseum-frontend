<template>
  <div class="filters">
    <div class="scroll">
      <!-- Category -->
      <div class="chip select-chip" :class="{ active: filters.category }">
        <Icon name="lucide:tag" size="14" />
        <select v-model="categoryModel" aria-label="Categoria">
          <option :value="null">
            Categoria
          </option>
          <option v-for="c in categories" :key="c.id" :value="c.name_it">
            {{ c.name_it }}
          </option>
        </select>
      </div>

      <!-- Radius (needs GPS) -->
      <button
        v-for="r in RULES.GEO_RADII_M"
        :key="r"
        class="chip"
        :class="{ active: filters.radius === r, disabled: !userCoords }"
        type="button"
        :disabled="!userCoords"
        :title="!userCoords ? 'Attiva il GPS per filtrare per raggio' : ''"
        @click="toggleRadius(r)"
      >
        {{ r < 1000 ? `${r} m` : `${r / 1000} km` }}
      </button>

      <!-- Toggles -->
      <button
        class="chip"
        :class="{ active: filters.openNow }"
        type="button"
        @click="filters.openNow = !filters.openNow"
      >
        aperto ora
      </button>
      <button
        class="chip"
        :class="{ active: filters.toUnlock }"
        type="button"
        @click="toggleSchedaType('toUnlock')"
      >
        da sbloccare
      </button>
      <button
        class="chip"
        :class="{ active: filters.enhanced }"
        type="button"
        @click="toggleSchedaType('enhanced')"
      >
        scheda valorizzata
      </button>

      <button
        v-if="activeFilterCount"
        class="chip reset"
        type="button"
        @click="resetAll"
      >
        <Icon name="lucide:x" size="13" /> azzera
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RULES } from '~/utils/rules'

const { filters, categories, userCoords, activeFilterCount, reset, load } = useExplore()
const route = useRoute()

// category + schedaType are server-side filters → refetch on change (carrying
// the current ?q). radius + "open now" are client-side → no refetch.
function reload() {
  // The map (/explore) refetches its own clusters via a filter watcher; only the
  // list needs a places reload here (skipping it avoids a slow /pois/all on the map).
  if (route.path === '/explore')
    return
  const q = String(route.query.q ?? '').trim()
  load({ q: q || null })
}

const categoryModel = computed({
  get: () => filters.value.category,
  set: (v: string | null) => {
    filters.value.category = v
    reload()
  },
})

function toggleSchedaType(key: 'toUnlock' | 'enhanced') {
  filters.value[key] = !filters.value[key]
  reload()
}

function resetAll() {
  reset()
  reload()
}

function toggleRadius(r: number) {
  filters.value.radius = filters.value.radius === r
    ? null
    : r
}
</script>

<style scoped>
.filters {
  border-bottom: 1px solid var(--line);
  background: var(--bg);
}
.scroll {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  overflow-x: auto;
  scrollbar-width: none;
}
.scroll::-webkit-scrollbar {
  display: none;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  flex-shrink: 0;
  padding: 7px 13px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg-mute);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.chip.active {
  border-color: var(--accent);
  color: var(--accent);
}
.chip.disabled {
  opacity: 0.4;
}
.chip.reset {
  color: var(--fg-dim);
}
.select-chip select {
  background: transparent;
  border: none;
  color: inherit;
  font-size: 13px;
  font-family: inherit;
  outline: none;
  max-width: 130px;
}
.select-chip select option {
  background: var(--bg-elev);
  color: var(--fg);
}
</style>
