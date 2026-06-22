<template>
  <div ref="containerRef" class="search-map" />
</template>

<script lang="ts" setup>
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{
  center: [number, number]
  zoom: number
}>()

const map = shallowRef<any>(null)
const errorMessage = ref<string>()
const container = useTemplateRef('containerRef')
const { data } = await useFetch('/api/records/all')

onMounted(async () => {
  if (!container.value)
    return

  try {
    const mod = await import('maplibre-gl')
    const maplibre = mod.default ?? mod
    if (!maplibre?.Map)
      throw new Error('maplibre.Map is undefined')

    map.value = new maplibre.Map({
      container: container.value,
      cooperativeGestures: true,
      style: 'https://tiles.openfreemap.org/styles/positron',
      center: props.center,
      zoom: props.zoom,
      attributionControl: { compact: true },
      trackResize: true,
    })

    map.value.addControl(new maplibre.NavigationControl(), 'top-right')
    const geojsonFeatures = data.value.map((point) => {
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

    map.value.on('load', () => {
      map.value.addSource('pois', {
        type: 'geojson',
        data: geojsonSourceData,
      })

      map.value.addLayer({
        id: 'density-dots',
        type: 'circle',
        source: 'pois',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 1, 20, 10],
          'circle-color': '#e35b97',
          'circle-opacity': 0.6,
          'circle-stroke-width': 0,
        },
      })

      const popup = new maplibre.Popup({
        closeButton: true,
        closeOnClick: true,
      })
      popup.addClassName('popup')

      map.value.on('mouseenter', 'density-dots', () => {
        map.value.getCanvas().style.cursor = 'pointer'
      })

      map.value.on('mouseleave', 'density-dots', () => {
        map.value.getCanvas().style.cursor = ''
      })

      map.value.on('click', 'density-dots', async (e) => {
        const feature = e.features[0]
        const pointId = feature.properties.id
        const coordinates = feature.geometry.coordinates.slice()

        // Ensure that if the map is zoomed out and multiple copies of the feature are visible,
        // the popup appears over the copy being pointed to.
        while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
          coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360
        }

        popup.setLngLat(coordinates)
          .setHTML('<div> Loading details...</div>')
          .addTo(map.value)

        try {
          const { data } = await useFetch(`/api/records/${pointId}`)
          const img = data.value?.image_url ? `<img src="${data.value.image_url}"/>` : ''
          const title = data.value?.title
          const address = data.value?.fulladdress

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
  if (map.value)
    map.value.remove()

  map.value = null
})
</script>

<style lang="postcss" scoped>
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
