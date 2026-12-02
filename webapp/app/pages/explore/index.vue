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

      <button
        class="locate"
        :class="{ on: geoOn }"
        type="button"
        :aria-pressed="geoOn"
        :aria-label="geoOn ? 'Disattiva geolocalizzazione' : 'Attiva geolocalizzazione'"
        @click="toggleGeo"
      >
        <Icon
          :name="geoRequesting ? 'lucide:loader-circle' : geoOn ? 'lucide:locate-fixed' : 'lucide:locate-off'"
          size="20"
          :class="{ spin: geoRequesting }"
        />
      </button>

      <Transition name="fade">
        <div v-if="geoNotice" class="geo-notice" role="status">
          {{ geoNotice }}
        </div>
      </Transition>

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
import type { Place } from '#shared/types/place'
import type { ClusterPoint } from '~/composables/useMapCluster'
import { Map, Marker, setWorkerUrl } from 'maplibre-gl'
import { inItaly } from '~/utils/geo'
import { RULES } from '~/utils/rules'

definePageMeta({ name: 'explore' })

// Default to Rome at a city zoom (not all-Italy): a small bbox clusters fast,
// whereas a country-wide bbox times out on staging (~107k POIs). minZoom keeps
// the viewport in the fast range — lift once the backend speeds up low zooms.
const DEFAULT_CENTER: [number, number] = [12.4964, 41.9028]

// useExplore owns the shared filter state; the map fetches its own server-side
// clusters (category/schedaType apply; radius/open-now stay list-only).
const route = useRoute()
const { userCoords, serverFilterQuery, filters } = useExplore()
const geo = useAppGeolocation()
const { clusters, totalPois, pending, error, fetchClusters } = useMapCluster()

const container = ref<HTMLDivElement | null>(null)
const selected = ref<Place | null>(null)

let map: Map | null = null
let markers: Marker[] = []
let mapReady = false
let userMarker: Marker | null = null
// Set once the user pans/zooms, so a late GPS fix doesn't yank the map away.
let userMoved = false

// Geolocation on the map: on by default (asks permission on first load), and
// the user's choice is remembered so turning it off sticks across visits.
const geoPref = useLocalStorage('map:geolocation', true)
const geoOn = computed(() => geoPref.value && !!userCoords.value)
const geoRequesting = computed(() => geoPref.value && geo.status.value === 'requesting')
const geoNotice = ref<string | null>(null)
const clearNotice = useDebounceFn(() => {
  geoNotice.value = null
}, 4000)

function notify(msg: string) {
  geoNotice.value = msg
  clearNotice()
}

function updateUserMarker() {
  const fix = userCoords.value
  if (!map || !fix || !geoPref.value) {
    userMarker?.remove()
    userMarker = null
    return
  }
  if (!userMarker) {
    const el = document.createElement('div')
    el.className = 'm-user'
    userMarker = new Marker({ element: el })
  }
  userMarker.setLngLat([fix.lng, fix.lat]).addTo(map)
}

function flyToUser() {
  const fix = userCoords.value
  if (!map || !fix)
    return
  if (!inItaly(fix)) {
    notify('Sei fuori dall\'Italia: la mappa resta sull\'area coperta')
    return
  }
  map.flyTo({
    center: [fix.lng, fix.lat],
    zoom: Math.max(map.getZoom(), 14),
  })
}

// Start GPS (triggers the permission prompt the first time). `recenter` flies to
// the fix once it arrives unless the user has already moved the map.
async function enableGeo(recenter: boolean) {
  geoPref.value = true
  try {
    await geo.start()
  }
  catch {
    geoPref.value = geo.status.value !== 'denied'
    notify(geo.status.value === 'denied'
      ? 'Permesso di localizzazione negato: attivalo dalle impostazioni del browser'
      : geo.error.value ?? 'Posizione non disponibile')
    return
  }
  updateUserMarker()
  if (recenter && !userMoved)
    flyToUser()
}

function disableGeo() {
  geoPref.value = false
  geo.stop()
  geo.fix.value = null
  // The radius filter needs a position — drop it with the GPS.
  filters.value.radius = null
  updateUserMarker()
}

function toggleGeo() {
  if (geoOn.value || geoRequesting.value) {
    disableGeo()
    return
  }
  userMoved = false
  void enableGeo(true)
}

// Fetch clusters for the current viewport + zoom, then redraw the markers.
async function refresh() {
  if (!map || !mapReady)
    return
  const b = map.getBounds()
  await fetchClusters(
    {
      west: b.getWest(),
      south: b.getSouth(),
      east: b.getEast(),
      north: b.getNorth(),
    },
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
    scheda: c.imageUrl
      ? { coverUrl: c.imageUrl }
      : undefined,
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
      el.textContent = c.count > 999
        ? '999+'
        : String(c.count)
      el.style.setProperty('--scale', String(1 + Math.min(c.count / 50, 0.8)))
      // Zoom toward the cell — at zoom >=15 the next fetch returns individual pins.
      el.addEventListener('click', () => {
        map!.easeTo({
          center: [c.lng, c.lat],
          zoom: Math.min(map!.getZoom() + 2, 16),
        })
      })
    }
    else {
      el.className = 'm-pin'
      if (c.id && c.id === selected.value?.id)
        el.classList.add('m-pin-selected')
      el.addEventListener('click', (e) => {
        e.stopPropagation()
        selected.value = clusterToPlace(c)
        map!.easeTo({
          center: [c.lng, c.lat],
        })
      })
    }
    markers.push(new Marker({ element: el }).setLngLat([c.lng, c.lat]).addTo(map))
  }
}

onMounted(async () => {
  // The map container lives inside <ClientOnly>, which renders its slot one tick
  // after mount — wait for it before reading the ref, or the map never inits.
  await nextTick()
  if (!container.value)
    return
  const fix = geoPref.value
    ? userCoords.value
    : null
  const onUserLoc = !!fix && inItaly(fix)
  // URL viewport (?lat&lng&z) wins over GPS-in-Italy, which wins over the Rome default.
  const uLat = Number(route.query.lat)
  const uLng = Number(route.query.lng)
  const uZ = Number(route.query.z)
  const hasUrl = Number.isFinite(uLat) && Number.isFinite(uLng) && Number.isFinite(uZ)
  const center: [number, number] = hasUrl
    ? [uLng, uLat]
    : onUserLoc && fix
      ? [fix.lng, fix.lat]
      : DEFAULT_CENTER
  setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString())

  map = new Map({
    container: container.value,
    center,
    zoom: hasUrl
      ? uZ
      : onUserLoc ? 13 : 11,
    minZoom: 6,
    attributionControl: { compact: true },
  })
  applyMapStyle(map)
  map.on('load', () => {
    mapReady = true
    refresh()
    syncUrl()
    updateUserMarker()
  })
  map.on('movestart', (e) => {
    if (e.originalEvent)
      userMoved = true
  })

  // Start from the user's position: ask for GPS on load (unless they turned it
  // off). A shared/refreshed URL viewport wins, so don't recenter over it.
  if (geoPref.value)
    void enableGeo(!hasUrl)
  map.on('moveend', onMoveEnd)
  map.on('click', () => {
    selected.value = null
  })
})

// Refetch when the server-side filters (category / schedaType) change.
watch(() => JSON.stringify(serverFilterQuery()), () => {
  refresh()
})

// Follow the live fix with the "you are here" dot.
watch(userCoords, () => updateUserMarker())

// Re-highlight the selected pin (and clear it on close) — redraw, no refetch.
watch(selected, () => render())

onBeforeUnmount(() => {
  // Stop the GPS watch (battery) but keep the last fix for the list view.
  geo.stop()
  userMarker?.remove()
  userMarker = null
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
.locate {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 4;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--bg-elev-2);
  color: var(--fg-mute);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}
.locate.on {
  background: var(--accent);
  color: var(--accent-fg);
}
.geo-notice {
  position: absolute;
  top: 60px;
  left: 12px;
  right: 12px;
  z-index: 4;
  background: var(--bg-elev-2);
  color: var(--fg);
  font-size: 13px;
  padding: 8px 12px;
  border-radius: var(--radius);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  pointer-events: none;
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
  /* homepage map dot colour — reads on the light basemap */
  background: var(--map-pin);
  border: 2px solid #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  display: grid;
  place-items: center;
  font-size: 11px;
}
.m-user {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #2f7cf6;
  border: 3px solid #fff;
  box-shadow:
    0 0 0 6px rgba(47, 124, 246, 0.2),
    0 1px 4px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
.m-pin-selected {
  width: 26px;
  height: 26px;
  background: var(--accent);
  border-color: var(--accent-fg);
  z-index: 1;
}
</style>
