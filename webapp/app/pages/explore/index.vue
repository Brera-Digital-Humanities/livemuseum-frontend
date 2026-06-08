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

      <div v-if="loading && !loaded" class="overlay">
        Caricamento mappa…
      </div>
      <div v-else-if="loaded && !filtered.length" class="overlay">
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
import type { PointFeature } from 'supercluster'
import type { Place } from '#shared/types/place'
import maplibregl from 'maplibre-gl'
import Supercluster from 'supercluster'
import { osmRasterStyle } from '~/utils/mapStyle'
import { RULES } from '~/utils/rules'

definePageMeta({ name: 'explore' })

const ITALY_CENTER: [number, number] = [12.5674, 41.8719]

const { filtered, loaded, loading, userCoords, load } = useExplore()

const container = ref<HTMLDivElement | null>(null)
const selected = ref<Place | null>(null)

let map: maplibregl.Map | null = null
let cluster: Supercluster | null = null
let markers: Marker[] = []
let mapReady = false

interface PinProps { placeId: string, schedaType: string }
const byId = computed(() => new Map(filtered.value.map(p => [p.id, p])))

function buildIndex() {
  cluster = new Supercluster({ radius: 60, maxZoom: 16 })
  cluster.load(filtered.value.map<PointFeature<PinProps>>(p => ({
    type: 'Feature',
    properties: { placeId: p.id, schedaType: p.schedaType },
    geometry: { type: 'Point', coordinates: [p.coordinates.lng, p.coordinates.lat] },
  })))
}

function clearMarkers() {
  markers.forEach(m => m.remove())
  markers = []
}

function render() {
  if (!map || !cluster || !mapReady)
    return
  clearMarkers()
  const b = map.getBounds()
  const bbox: [number, number, number, number] = [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]
  const zoom = Math.round(map.getZoom())
  const clusters = cluster.getClusters(bbox, zoom).slice(0, RULES.MAP_PIN_LIMIT)

  for (const c of clusters) {
    const [lng, lat] = c.geometry.coordinates
    const el = document.createElement('div')
    if (c.properties.cluster) {
      const count = c.properties.point_count as number
      el.className = 'm-cluster'
      el.textContent = count > 999 ? '999+' : String(count)
      el.style.setProperty('--scale', String(1 + Math.min(count / 50, 0.8)))
      el.addEventListener('click', () => {
        const zExp = Math.min(cluster!.getClusterExpansionZoom(c.properties.cluster_id as number), 18)
        map!.easeTo({ center: [lng!, lat!], zoom: zExp })
      })
    }
    else {
      const props = c.properties as PinProps
      el.className = `m-pin pin-${props.schedaType}`
      if (props.schedaType === 'unlockable')
        el.textContent = '📷'
      el.addEventListener('click', (e) => {
        e.stopPropagation()
        const place = byId.value.get(props.placeId)
        if (place) {
          selected.value = place
          map!.easeTo({ center: [lng!, lat!] })
        }
      })
    }
    markers.push(new maplibregl.Marker({ element: el }).setLngLat([lng!, lat!]).addTo(map))
  }
}

const debouncedRender = useDebounceFn(render, 120)

onMounted(async () => {
  await load()
  if (!container.value)
    return

  const center = userCoords.value
    ? [userCoords.value.lng, userCoords.value.lat] as [number, number]
    : ITALY_CENTER
  map = new maplibregl.Map({
    container: container.value,
    style: osmRasterStyle,
    center,
    zoom: userCoords.value ? 13 : 5.2,
    attributionControl: { compact: true },
  })
  map.on('load', () => {
    mapReady = true
    buildIndex()
    render()
  })
  map.on('moveend', debouncedRender)
  map.on('click', () => {
    selected.value = null
  })
})

// Rebuild + redraw when the filtered set changes.
watch(filtered, () => {
  buildIndex()
  render()
})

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
