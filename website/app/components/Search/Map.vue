<template>
  <div ref="containerRef" class="search-map" />
</template>

<script lang="ts" setup>
import type { LayerSpecification, MapLayerMouseEvent } from 'maplibre-gl'
import type { DatabaseRecord } from '#shared/types'
import { Map, NavigationControl, Popup, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{
  center: [number, number]
  zoom: number
}>()

const { data } = await useFetch('/api/records/all')

const container = useTemplateRef('containerRef')

let map: Map | null = null
const errorMessage = ref<string>()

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

    map.addControl(new NavigationControl(), 'top-right')
    const geojsonFeatures = (data.value ?? []).map((point) => {
      return {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [point.lng, point.lat],
        },
        properties: {
          id: point.id,
        },
      }
    })
    const geojsonSourceData = {
      type: 'FeatureCollection',
      features: geojsonFeatures,
    }

    map.on('load', () => {
      if (!map)
        return

      const layers = map.getStyle().layers

      const firstLabelLayer = layers.find((layer: LayerSpecification) =>
        layer.type === 'symbol'
        && layer.layout
        && layer.layout['text-field'],
      )

      const beforeId = firstLabelLayer ? firstLabelLayer.id : undefined

      map.addSource('pois', {
        type: 'geojson',
        data: geojsonSourceData,
      })

      map.addLayer({
        id: 'density-dots',
        type: 'circle',
        source: 'pois',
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
      }, beforeId)

      const popup = new Popup({
        closeButton: true,
        closeOnClick: true,
      })
      popup.addClassName('popup')

      map.on('mouseenter', 'density-dots', () => {
        map!.getCanvas().style.cursor = 'pointer'
      })

      map.on('mouseleave', 'density-dots', () => {
        map!.getCanvas().style.cursor = ''
      })

      map.on('click', 'density-dots', async (e: MapLayerMouseEvent) => {
        const feature = e.features?.[0]
        if (!feature || feature.geometry.type !== 'Point')
          return
        const pointId = feature.properties.id
        const coordinates = feature.geometry.coordinates.slice() as [number, number]

        // Ensure that if the map is zoomed out and multiple copies of the feature are visible,
        // the popup appears over the copy being pointed to.
        while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
          coordinates[0] += e.lngLat.lng > coordinates[0]
            ? 360
            : -360
        }

        if (map)
          popup.setLngLat(coordinates).setHTML('<div> Loading details...</div>').addTo(map)

        try {
          // `$fetch`, not `useFetch`: this runs in an event handler, outside setup
          const record = await $fetch<DatabaseRecord>(`/api/records/${pointId}`)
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
    })
  }
  catch (error: any) {
    errorMessage.value = error?.message ?? String(error)
    console.error('[ItemMap] init failed:', error)
  }
})
onBeforeUnmount(() => {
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
