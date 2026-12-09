<template>
  <main class="explore">
    <header class="bar">
      <NuxtLink to="/" class="back" aria-label="Home">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <h1 class="title">
        Esplora
      </h1>
      <NuxtLink :to="listLink" class="view" aria-label="Vedi lista">
        <Icon name="lucide:list" size="18" />
      </NuxtLink>
    </header>

    <!-- No filter bar here: the map shows every place (like the website), and
         /pois/pins can't filter by category/scheda yet. Filters live on the list. -->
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

      <div v-if="pinCount" class="count-pill">
        {{ inView.toLocaleString('it-IT') }} luoghi nell'area
        <span v-if="loadingPins" class="spinner" aria-hidden="true" />
      </div>

      <div v-if="loadingPins && !pinCount" class="overlay">
        Caricamento luoghi…
      </div>
      <div v-else-if="pinsError" class="overlay">
        {{ pinsError }}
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
import type { FeatureCollection, Point } from 'geojson'
import type { MapMouseEvent } from 'maplibre-gl'
import type { ApiPoi } from '#shared/types/api'
import type { PinTuple } from '#shared/types/pins'
import type { Place } from '#shared/types/place'
import { Map, Marker, setWorkerUrl } from 'maplibre-gl'
import { poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'
import { inItaly } from '~/utils/geo'

definePageMeta({ name: 'explore' })

// Without GPS or a URL viewport, open on the whole country.
const ITALY_BOUNDS: [[number, number], [number, number]] = [
  [6.6, 36.6],
  [18.6, 47.1],
]
// Same dot as the website homepage map.
const PIN_COLOR = '#e35b97'
// Finger-sized hit area around a tap: the dots are only a few px wide.
const TAP_TOLERANCE_PX = 12

const route = useRoute()
const { userCoords, filters } = useExplore()
const geo = useAppGeolocation()

const container = ref<HTMLDivElement | null>(null)
const selected = ref<Place | null>(null)

let map: Map | null = null
let userMarker: Marker | null = null
let selectedMarker: Marker | null = null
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
      : 'Posizione non disponibile su questo dispositivo')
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

// --- Pins: every place (~156k), streamed from /api/pins in NDJSON batches and
// drawn as one circle layer per batch so the map fills in while data arrives.
const pins: PinTuple[] = []
const pinLayerIds: string[] = []
const pendingBatches: PinTuple[][] = []
let labelLayerId: string | undefined
let styleReady = false
const pinsRequest = new AbortController()

const pinCount = ref(0)
const inView = ref(0)
const loadingPins = ref(true)
const pinsError = ref<string | null>(null)

function toFeatureCollection(batch: PinTuple[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: batch.map(([id, lng, lat]) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      properties: { id },
    })),
  }
}

function addPinLayer(batch: PinTuple[]) {
  if (!map)
    return
  const id = `pois-${pinLayerIds.length}`
  map.addSource(id, {
    type: 'geojson',
    data: toFeatureCollection(batch),
  })
  map.addLayer({
    id,
    type: 'circle',
    source: id,
    paint: {
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        8,
        1.5,
        14,
        5,
        20,
        13,
      ],
      'circle-color': PIN_COLOR,
      'circle-opacity': 0.9,
      'circle-stroke-width': [
        'interpolate',
        ['linear'],
        ['zoom'],
        13,
        0,
        15,
        1,
      ],
      'circle-stroke-color': '#fff',
    },
  }, labelLayerId)
  pinLayerIds.push(id)
}

function onBatch(batch: PinTuple[]) {
  for (const pin of batch)
    pins.push(pin)
  pinCount.value = pins.length
  if (styleReady)
    addPinLayer(batch)
  else
    pendingBatches.push(batch)
  countInView()
}

async function streamPins() {
  const response = await fetch('/api/pins', { signal: pinsRequest.signal })
  if (!response.ok || !response.body)
    throw new Error(`Pins request failed (${response.status})`)
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done)
      break
    buffer += value
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (line)
        onBatch(JSON.parse(line))
    }
  }
}

// "N luoghi nell'area": a plain bounds check over the tuples (~1ms for 156k).
function countInView() {
  if (!map)
    return
  const b = map.getBounds()
  const w = b.getWest()
  const e = b.getEast()
  const so = b.getSouth()
  const n = b.getNorth()
  let count = 0
  for (const [, lng, lat] of pins) {
    if (lng >= w && lng <= e && lat >= so && lat <= n)
      count++
  }
  inView.value = count
}

// --- Selection: tap a dot → highlight it and load the place for the peek card.
let selectToken = 0

function pinAt(e: MapMouseEvent) {
  if (!map || !pinLayerIds.length)
    return undefined
  const { x, y } = e.point
  const t = TAP_TOLERANCE_PX
  const hits = map.queryRenderedFeatures([
    [x - t, y - t],
    [x + t, y + t],
  ], { layers: pinLayerIds })
  // Closest hit to the tap, not just the first one rendered.
  let best: (typeof hits)[number] | undefined
  let bestD = Infinity
  for (const f of hits) {
    if (f.geometry.type !== 'Point')
      continue
    const p = map.project(f.geometry.coordinates as [number, number])
    const d = (p.x - x) ** 2 + (p.y - y) ** 2
    if (d < bestD) {
      bestD = d
      best = f
    }
  }
  return best
}

function highlight(lng: number, lat: number) {
  if (!map)
    return
  if (!selectedMarker) {
    const el = document.createElement('div')
    el.className = 'm-pin m-pin-selected'
    selectedMarker = new Marker({ element: el })
  }
  selectedMarker.setLngLat([lng, lat]).addTo(map)
}

async function select(id: number, lng: number, lat: number) {
  const token = ++selectToken
  highlight(lng, lat)
  map?.easeTo({
    center: [lng, lat],
  })
  try {
    const poi = await useApiClient()<ApiPoi>(`/pois/${id}/view`)
    if (token === selectToken)
      selected.value = poiToPlace(poi)
  }
  catch (err) {
    console.error('[explore] place load failed', err)
    if (token === selectToken) {
      notify('Impossibile caricare il luogo')
      clearSelection()
    }
  }
}

function clearSelection() {
  selectToken++
  selected.value = null
  selectedMarker?.remove()
  selectedMarker = null
}

function onMapClick(e: MapMouseEvent) {
  const hit = pinAt(e)
  if (!hit || hit.geometry.type !== 'Point') {
    clearSelection()
    return
  }
  const [lng, lat] = hit.geometry.coordinates as [number, number]
  void select(Number(hit.properties.id), lng, lat)
}

// The list icon opens the places near the current map centre.
const listLink = ref<{ path: string, query?: Record<string, string> }>({ path: '/explore/list' })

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
  listLink.value = {
    path: '/explore/list',
    query: {
      lat: c.lat.toFixed(5),
      lng: c.lng.toFixed(5),
    },
  }
}
const onMoveEnd = useDebounceFn(() => {
  countInView()
  syncUrl()
}, 200)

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
  const center: [number, number] | undefined = hasUrl
    ? [uLng, uLat]
    : onUserLoc && fix
      ? [fix.lng, fix.lat]
      : undefined
  setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString())

  map = new Map({
    container: container.value,
    // No URL viewport / known position → fit the whole of Italy.
    ...(center
      ? {
          center,
          zoom: hasUrl ? uZ : 13,
        }
      : {
          bounds: ITALY_BOUNDS,
          fitBoundsOptions: { padding: 16 },
        }),
    minZoom: 4,
    attributionControl: { compact: true },
  })
  applyMapStyle(map, 'dark')

  streamPins()
    .catch((err) => {
      if (pinsRequest.signal.aborted)
        return
      console.error('[explore] pins failed', err)
      pinsError.value = 'Errore nel caricamento della mappa'
    })
    .finally(() => {
      loadingPins.value = false
    })

  map.once('style.load', () => {
    if (!map)
      return
    // Dots go under the labels so street/place names stay readable.
    labelLayerId = map.getStyle().layers.find(layer =>
      layer.type === 'symbol' && layer.layout && layer.layout['text-field'],
    )?.id
    styleReady = true
    for (const batch of pendingBatches.splice(0))
      addPinLayer(batch)
  })
  map.on('load', () => {
    syncUrl()
    countInView()
    updateUserMarker()
  })
  map.on('mousemove', (e) => {
    map!.getCanvas().style.cursor = pinAt(e)
      ? 'pointer'
      : ''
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
  map.on('click', onMapClick)
})

// Follow the live fix with the "you are here" dot.
watch(userCoords, () => updateUserMarker())

// Closing the peek card also drops the highlight.
watch(selected, (v) => {
  if (!v) {
    selectedMarker?.remove()
    selectedMarker = null
  }
})

onBeforeUnmount(() => {
  // Stop the GPS watch (battery) but keep the last fix for the list view.
  geo.stop()
  pinsRequest.abort()
  userMarker?.remove()
  userMarker = null
  selectedMarker?.remove()
  selectedMarker = null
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
  display: flex;
  align-items: center;
  gap: 6px;
}
.count-pill .spinner {
  width: 10px;
  height: 10px;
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
  /* top-left: the card's schedaType chip sits top-right */
  position: absolute;
  top: 8px;
  left: 8px;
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
