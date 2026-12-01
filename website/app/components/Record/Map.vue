<template>
  <div ref="containerRef">
    <template v-if="errorMessage">
      Mappa non disponibile: {{ errorMessage }}
    </template>
  </div>
</template>

<script setup lang="ts">
import { Map, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{
  center: [number, number]
  zoom: number
  marker?: [number, number]
}>()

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
      style: {
        version: 8,
        sources: {
          satellite: {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EBP, and the GIS User Community',
          },
        },
        layers: [
          {
            id: 'satellite-layer',
            type: 'raster',
            source: 'satellite',
            paint: { 'raster-fade-duration': 300 },
          },
        ],
      },
      center: props.center,
      zoom: props.zoom,
      attributionControl: { compact: true },
      trackResize: true,
    })

    map.addControl(new NavigationControl(), 'top-right')

    const markerCoords = props.marker ?? props.center
    new Marker({ color: '#e35b97' })
      .setLngLat(markerCoords)
      .addTo(map)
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
  min-height: max(384px, 50vh);
  margin-block: 8px;
  @supports not (margin-block: 0) {
    margin-top: 8px;
    margin-bottom: 8px;
  }
}
</style>
