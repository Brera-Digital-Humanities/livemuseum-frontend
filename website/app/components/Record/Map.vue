<template>
  <div ref="containerRef">
    <template v-if="errorMessage">
      Mappa non disponibile: {{ errorMessage }}
    </template>
  </div>
</template>

<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const props = defineProps<{
  center: [number, number]
  zoom: number
  marker?: [number, number]
}>()

const container = useTemplateRef('containerRef')

const errorMessage = ref<string>()
const map = shallowRef<any>(null)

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

    map.value.addControl(new maplibre.NavigationControl(), 'top-right')

    const markerCoords = props.marker ?? props.center
    new maplibre.Marker({ color: '#e35b97' })
      .setLngLat(markerCoords)
      .addTo(map.value)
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
  min-height: max(384px, 50vh);
  margin-block: 8px;
  @supports not (margin-block: 0) {
    margin-top: 8px;
    margin-bottom: 8px;
  }
}
</style>
