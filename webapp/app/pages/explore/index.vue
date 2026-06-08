<template>
  <main class="explore">
    <header class="bar">
      <NuxtLink to="/" class="back" aria-label="Home">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <h1 class="title">
        Esplora
      </h1>
      <NuxtLink to="/explore/list" class="view" aria-label="Vedi lista">
        <Icon name="lucide:list" size="18" />
      </NuxtLink>
    </header>

    <ExploreFilterBar />

    <div class="map-wrap">
      <ClientOnly>
        <div ref="container" class="map" />
      </ClientOnly>

      <div v-if="totalPois" class="count-pill">
        {{ totalPois }} luoghi nell'area
      </div>

      <div v-if="pending && !clusters.length" class="overlay">
        Caricamento mappa…
      </div>
      <div v-else-if="error" class="overlay">
        {{ error }}
      </div>
      <div v-else-if="!clusters.length" class="overlay">
        Nessun luogo con questi filtri.
      </div>

      <!-- Bottom-sheet peek -->
      <Transition name="sheet">
        <div v-if="selected" class="sheet">
          <button class="sheet-close" aria-label="Chiudi" @click="selected = null">
            <Icon name="lucide:x" size="18" />
          </button>
          <SnippetCard :place="selected" context="map-peek" />
        </div>
      </Transition>
    </div>
  </main>
</template>

<script setup lang="ts">
import type { Marker } from 'maplibre-gl'
import type { Place } from '#shared/types/place'
import type { ClusterPoint } from '~/composables/useMapCluster'
import maplibregl from 'maplibre-gl'
import { osmRasterStyle } from '~/utils/mapStyle'
import { RULES } from '~/utils/rules'

definePageMeta({ name: 'explore' })

// Default to Rome at a city zoom (not all-Italy): a small bbox clusters fast,
// whereas a country-wide bbox times out on staging (~107k POIs). minZoom keeps
// the viewport in the fast range — lift once the backend speeds up low zooms.
const DEFAULT_CENTER: [number, number] = [12.4964, 41.9028]

// Only honour a GPS fix inside Italy (the dataset) — otherwise an out-of-country
// location (e.g. Geneva) centers the map on an empty area.
const ITALY_BOUNDS = { south: 35.4, west: 6.6, north: 47.2, east: 18.6 }
function inItaly(c: { lat: number, lng: number }) {
  return c.lat >= ITALY_BOUNDS.south && c.lat <= ITALY_BOUNDS.north
    && c.lng >= ITALY_BOUNDS.west && c.lng <= ITALY_BOUNDS.east
}

// useExplore owns the shared filter state; the map fetches its own server-side
// clusters (category/schedaType apply; radius/open-now stay list-only).
const route = useRoute()
const { userCoords, serverFilterQuery } = useExplore()
const { clusters, totalPois, pending, error, fetchClusters } = useMapCluster()

const container = ref<HTMLDivElement | null>(null)
const selected = ref<Place | null>(null)

let map: maplibregl.Map | null = null
let markers: Marker[] = []
let mapReady = false

// Fetch clusters for the current viewport + zoom, then redraw the markers.
async function refresh() {
  if (!map || !mapReady)
    return
  const b = map.getBounds()
  await fetchClusters(
    { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() },
    map.getZoom(),
    serverFilterQuery(),
  )
  render()
}
// Persist the viewport in the URL (?lat&lng&z) so it's shareable and survives a
// refresh. history.replaceState avoids a Vue Router navigation (no page transition).
function syncUrl() {
  if (!map || !import.meta.client)
    return
  const c = map.getCenter()
  const p = new URLSearchParams(window.location.search)
  p.set('lat', c.lat.toFixed(5))
  p.set('lng', c.lng.toFixed(5))
  p.set('z', map.getZoom().toFixed(1))
  window.history.replaceState(window.history.state, '', `${window.location.pathname}?${p}`)
}
const onMoveEnd = useDebounceFn(() => {
  refresh()
  syncUrl()
}, 200)

function clearMarkers() {
  markers.forEach(m => m.remove())
  markers = []
}

// Minimal Place from a single-POI cell for the map-peek SnippetCard (cover +
// title + category + CTA). schedaType isn't in the cluster payload → default base.
function clusterToPlace(c: ClusterPoint): Place {
  return {
    id: c.id ?? '',
    slug: c.slug ?? '',
    name: c.title ?? '',
    category: c.type ?? '',
    coordinates: { lat: c.lat, lng: c.lng },
    municipality: '',
    region: '',
    schedaType: 'base',
    scheda: c.imageUrl ? { coverUrl: c.imageUrl } : undefined,
  }
}

function render() {
  if (!map || !mapReady)
    return
  clearMarkers()
  for (const c of clusters.value.slice(0, RULES.MAP_PIN_LIMIT)) {
    const el = document.createElement('div')
    if (c.count > 1) {
      el.className = 'm-cluster'
      el.textContent = c.count > 999 ? '999+' : String(c.count)
      el.style.setProperty('--scale', String(1 + Math.min(c.count / 50, 0.8)))
      // Zoom toward the cell — at zoom >=15 the next fetch returns individual pins.
      el.addEventListener('click', () => {
        map!.easeTo({ center: [c.lng, c.lat], zoom: Math.min(map!.getZoom() + 2, 16) })
      })
    }
    else {
      el.className = 'm-pin'
      if (c.id && c.id === selected.value?.id)
        el.classList.add('m-pin-selected')
      el.addEventListener('click', (e) => {
        e.stopPropagation()
        selected.value = clusterToPlace(c)
        map!.easeTo({ center: [c.lng, c.lat] })
      })
    }
    markers.push(new maplibregl.Marker({ element: el }).setLngLat([c.lng, c.lat]).addTo(map))
  }
}

onMounted(async () => {
  // The map container lives inside <ClientOnly>, which renders its slot one tick
  // after mount — wait for it before reading the ref, or the map never inits.
  await nextTick()
  if (!container.value)
    return
  const fix = userCoords.value
  const onUserLoc = !!fix && inItaly(fix)
  // URL viewport (?lat&lng&z) wins over GPS-in-Italy, which wins over the Rome default.
  const uLat = Number(route.query.lat)
  const uLng = Number(route.query.lng)
  const uZ = Number(route.query.z)
  const hasUrl = Number.isFinite(uLat) && Number.isFinite(uLng) && Number.isFinite(uZ)
  const center: [number, number] = hasUrl
    ? [uLng, uLat]
    : onUserLoc && fix ? [fix.lng, fix.lat] : DEFAULT_CENTER
  map = new maplibregl.Map({
    container: container.value,
    style: osmRasterStyle,
    center,
    zoom: hasUrl ? uZ : onUserLoc ? 13 : 11,
    minZoom: 6,
    attributionControl: { compact: true },
  })
  map.on('load', () => {
    mapReady = true
    refresh()
    syncUrl()
  })
  map.on('moveend', onMoveEnd)
  map.on('click', () => {
    selected.value = null
  })
})

// Refetch when the server-side filters (category / schedaType) change.
watch(() => JSON.stringify(serverFilterQuery()), () => {
  refresh()
})

// Re-highlight the selected pin (and clear it on close) — redraw, no refetch.
watch(selected, () => render())

onBeforeUnmount(() => {
  clearMarkers()
  map?.remove()
  map = null
})
</script>

<style scoped>
.explore {
  height: 100dvh;
  display: flex;
  flex-direction: column;
  /* reserve space for the fixed bottom-nav */
  padding-bottom: calc(58px + env(safe-area-inset-bottom));
}
.bar {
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
.map-wrap {
  position: relative;
  flex: 1;
  min-height: 0;
}
.map {
  width: 100%;
  height: 100%;
}
.overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(10, 10, 10, 0.6);
  color: var(--fg-mute);
  pointer-events: none;
}
.count-pill {
  position: absolute;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4;
  background: var(--bg-elev-2);
  color: var(--fg-mute);
  font-size: 12px;
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.sheet {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: max(16px, env(safe-area-inset-bottom));
  z-index: 5;
}
.sheet-close {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  display: grid;
  place-items: center;
  backdrop-filter: blur(6px);
}
.sheet-enter-active,
.sheet-leave-active {
  transition:
    transform 0.2s,
    opacity 0.2s;
}
.sheet-enter-from,
.sheet-leave-to {
  transform: translateY(20px);
  opacity: 0;
}
</style>

<style>
/* Marker elements (created imperatively, so not scoped). */
.m-cluster {
  width: calc(30px * var(--scale, 1));
  height: calc(30px * var(--scale, 1));
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-fg);
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
  border: 2px solid var(--bg);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
  cursor: pointer;
}
.m-pin {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--bg);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
  cursor: pointer;
  display: grid;
  place-items: center;
  font-size: 11px;
}
.m-pin-selected {
  width: 26px;
  height: 26px;
  background: var(--accent);
  border-color: var(--accent-fg);
  z-index: 1;
}
.m-pin.pin-livemuseum {
  background: var(--accent);
}
.m-pin.pin-unlockable {
  background: var(--accent);
  border-color: var(--accent-fg);
  width: 24px;
  height: 24px;
}
.m-pin.pin-community {
  background: transparent;
  border-color: var(--danger);
  border-width: 3px;
}
</style>
