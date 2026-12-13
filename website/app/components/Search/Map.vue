<template>
  <div ref="containerRef" class="search-map" />
</template>

<script lang="ts" setup>
import type { FeatureCollection, Point } from 'geojson'
import type { LayerSpecification, MapMouseEvent } from 'maplibre-gl'
import type { PinTuple, PoiDetail } from '#layers/api/shared/types/api'
import { Map, NavigationControl, Popup, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{
  center: [number, number]
  zoom: number
}>()

const container = useTemplateRef('containerRef')

function toFeatureCollection(pins: PinTuple[]): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: pins.map(([id, lng, lat]) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [lng, lat],
      },
      properties: { id },
    })),
  }
}

let map: Map | null = null
const errorMessage = ref<string>()

const pinLayerIds: string[] = []
const pendingBatches: PinTuple[][] = []
let labelLayerId: string | undefined
let styleReady = false
const pinsRequest = new AbortController()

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
        1,
        20,
        13,
      ],
      'circle-color': '#e35b97',
      'circle-opacity': 0.6,
      'circle-stroke-width': 0,
    },
  }, labelLayerId)
  pinLayerIds.push(id)
}

function onBatch(batch: PinTuple[]) {
  if (styleReady)
    addPinLayer(batch)
  else
    pendingBatches.push(batch)
}

async function streamPins() {
  const response = await fetch('/api/records/all', { signal: pinsRequest.signal })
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

function pinAt(event: MapMouseEvent) {
  if (!map || !pinLayerIds.length)
    return undefined
  return map.queryRenderedFeatures(event.point, { layers: pinLayerIds })[0]
}

onMounted(async () => {
  if (!container.value)
    return

  try {
    setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString())

    map = new Map({
      container: container.value,
      cooperativeGestures: true,
      center: props.center,
      zoom: props.zoom,
      attributionControl: { compact: true },
      trackResize: true,
    })
    applyMapStyle(map)

    map.addControl(new NavigationControl(), 'bottom-right')

    streamPins().catch((error) => {
      if (!pinsRequest.signal.aborted)
        console.error('[SearchMap] pins failed:', error)
    })

    map.once('style.load', () => {
      if (!map)
        return

      labelLayerId = map.getStyle().layers.find((layer: LayerSpecification) =>
        layer.type === 'symbol'
        && layer.layout
        && layer.layout['text-field'],
      )?.id

      styleReady = true
      pendingBatches.splice(0).forEach(addPinLayer)
    })

    const popup = new Popup({
      closeButton: true,
      closeOnClick: true,
    })
    popup.addClassName('popup')

    map.on('mousemove', (e: MapMouseEvent) => {
      map!.getCanvas().style.cursor = pinAt(e)
        ? 'pointer'
        : ''
    })

    map.on('click', async (e: MapMouseEvent) => {
      const feature = pinAt(e)
      if (!feature || feature.geometry.type !== 'Point')
        return
      const pointId = feature.properties.id
      const coordinates = feature.geometry.coordinates.slice() as [number, number]
      while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
        coordinates[0] += e.lngLat.lng > coordinates[0]
          ? 360
          : -360
      }

      if (map)
        popup.setLngLat(coordinates).setHTML('<div> Loading details...</div>').addTo(map)

      try {
        const record = await $fetch<PoiDetail>(`/api/records/${pointId}`)
        const img = record.image_url
          ? `<img src="${record.image_url}"/>`
          : ''
        const title = record.title
        const address = record.fulladdress

        popup.setHTML(`
            ${img}
            <h3>${title}</h3>
            <div class="address">${address}</div>
            <a href="/schede/${pointId}">Leggi di più</a>
          `)
      }
      catch (error) { console.log(error) }
    })
  }
  catch (error: any) {
    errorMessage.value = error?.message ?? String(error)
    console.error('[ItemMap] init failed:', error)
  }
})
onBeforeUnmount(() => {
  pinsRequest.abort()
  if (map)
    map.remove()

  map = null
})
</script>

<style scoped>
div {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: max(384px, 60vh);
  margin-block: 8px;
  @supports not (margin-block: 0) {
    margin-top: 8px;
    margin-bottom: 8px;
  }
}

:deep(.maplibregl-popup-content) {
  padding-top: 24px;

  h3 {
    margin: 8px 0;
    font-weight: var(--bold);
    font-size: var(--text-small);
  }

  .address {
    font-style: italic;
    font-size: var(--text-mini);
    line-height: 1.2;
  }

  a {
    color: var(--accent-7);
    margin-top: 16px;
  }
}
:deep(.maplibregl-popup-close-button) {
  right: 8px;
  top: 4px;
}
</style>
