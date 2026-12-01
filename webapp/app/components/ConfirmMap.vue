<template>
  <div ref="container" class="map" />
</template>

<script setup lang="ts">
import type { CandidatePlace } from '~/composables/usePlaceMatch'
import { LngLat, Map, Marker, setWorkerUrl } from 'maplibre-gl'
import { distanceMeters, pointAtMaxRadius } from '~/utils/haversine'
import { circlePolygonGeoJSON, osmRasterStyle } from '~/utils/mapStyle'
import { RULES } from '~/utils/rules'

const props = defineProps<{
  origin: { lat: number, lng: number }
  current: { lat: number, lng: number }
  candidates: CandidatePlace[]
  selectedPlaceId: string | null
  maxRadiusMeters?: number
  constrain?: boolean // false → free drag (SCR-08 new place); default true (capture)
}>()

const emit = defineEmits<{
  move: [coords: { lat: number, lng: number }]
  clamp: []
}>()

const MAX = computed(() => props.maxRadiusMeters ?? RULES.PIN_DRAG_MAX_M)
const constrain = computed(() => props.constrain !== false)

const container = ref<HTMLDivElement | null>(null)
let map: Map | null = null
let pinMarker: Marker | null = null
const candidateMarkers: Marker[] = []

const debouncedEmit = useDebounceFn((c: { lat: number, lng: number }) => {
  emit('move', c)
}, 60)

onMounted(() => {
  if (!container.value)
    return

  setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString())

  map = new Map({
    container: container.value,
    style: osmRasterStyle,
    center: [props.origin.lng, props.origin.lat],
    zoom: 18,
    maxZoom: 19,
    attributionControl: { compact: true },
  })

  map.on('load', () => {
    if (!map)
      return

    if (constrain.value) {
      map.addSource('radius', {
        type: 'geojson',
        data: circlePolygonGeoJSON(props.origin, MAX.value),
      })
      map.addLayer({
        id: 'radius-fill',
        type: 'fill',
        source: 'radius',
        paint: {
          'fill-color': '#ffd84a',
          'fill-opacity': 0.12,
        },
      })
      map.addLayer({
        id: 'radius-line',
        type: 'line',
        source: 'radius',
        paint: {
          'line-color': '#ffd84a',
          'line-width': 1.5,
          'line-dasharray': [2, 2],
        },
      })
    }

    addCandidateMarkers()

    const pinEl = document.createElement('div')
    pinEl.className = 'pin'
    pinMarker = new Marker({ element: pinEl, draggable: true })
      .setLngLat([props.current.lng, props.current.lat])
      .addTo(map)

    pinMarker.on('drag', () => {
      const ll = pinMarker!.getLngLat()
      const next = clampToRadius({ lat: ll.lat, lng: ll.lng })
      if (next.clamped) {
        pinMarker!.setLngLat([next.coords.lng, next.coords.lat])
        emit('clamp')
      }
      debouncedEmit(next.coords)
    })
    pinMarker.on('dragend', () => {
      const ll = pinMarker!.getLngLat()
      const next = clampToRadius({ lat: ll.lat, lng: ll.lng })
      if (next.clamped) {
        pinMarker!.setLngLat([next.coords.lng, next.coords.lat])
        emit('clamp')
      }
      emit('move', next.coords)
    })
  })
})

function clampToRadius(target: { lat: number, lng: number }) {
  if (!constrain.value)
    return { coords: target, clamped: false }
  const d = distanceMeters(props.origin, target)
  if (d <= MAX.value)
    return { coords: target, clamped: false }
  const clamped = pointAtMaxRadius(props.origin, target, MAX.value)
  return { coords: clamped, clamped: true }
}

function addCandidateMarkers() {
  if (!map)
    return
  candidateMarkers.forEach(m => m.remove())
  candidateMarkers.length = 0
  for (const c of props.candidates) {
    const el = document.createElement('div')
    el.className = 'cand'
    el.dataset.id = c.id
    if (c.schedaType === 'unlockable')
      el.classList.add('unlock')
    if (c.id === props.selectedPlaceId)
      el.classList.add('selected')
    const m = new Marker({ element: el })
      .setLngLat([c.coordinates.lng, c.coordinates.lat])
      .addTo(map)
    candidateMarkers.push(m)
  }
}

watch(() => props.candidates, addCandidateMarkers, { deep: true })
watch(() => props.selectedPlaceId, addCandidateMarkers)
watch(() => props.current, (c) => {
  if (!pinMarker)
    return
  const ll = new LngLat(c.lng, c.lat)
  const cur = pinMarker.getLngLat()
  if (cur.lng !== ll.lng || cur.lat !== ll.lat) {
    pinMarker.setLngLat(ll)
  }
})

onBeforeUnmount(() => {
  candidateMarkers.forEach(m => m.remove())
  pinMarker?.remove()
  map?.remove()
  map = null
})
</script>

<style>
.maplibregl-map {
  font-family: inherit;
}
.pin {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--accent);
  border: 3px solid var(--accent-fg);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  cursor: grab;
}
.pin:active {
  cursor: grabbing;
}
.cand {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--bg);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
}
.cand.unlock {
  background: var(--accent);
}
.cand.selected {
  width: 16px;
  height: 16px;
  background: var(--accent);
  border-color: var(--accent-fg);
}
</style>

<style scoped>
.map {
  width: 100%;
  height: 100%;
  border-radius: var(--radius);
  overflow: hidden;
}
</style>
