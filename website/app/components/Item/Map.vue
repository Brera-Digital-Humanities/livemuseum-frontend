<template>
  <div ref="container" class="item-map">
    <div v-if="errorMessage" class="item-map__error">
      Mappa non disponibile: {{ errorMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

interface MapProps {
  center: [number, number]
  zoom: number
  marker?: [number, number]
}

const props = defineProps<MapProps>()
const container = ref<HTMLDivElement>()
const errorMessage = ref('')
let map: any = null

onMounted(async () => {
  if (!container.value)
    return

  try {
    const mod: any = await import('maplibre-gl')
    const maplibre = mod.default ?? mod

    if (!maplibre?.Map)
      throw new Error('maplibre.Map is undefined')

    map = new maplibre.Map({
      container: container.value,
      style: {
        version: 8,
        sources: {
          carto: {
            type: 'raster',
            tiles: [
              'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
              'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
              'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
              'https://d.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
            ],
            tileSize: 256,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
          },
        },
        layers: [{ id: 'carto', type: 'raster', source: 'carto' }],
      },
      center: props.center,
      zoom: props.zoom,
      attributionControl: { compact: true },
    })

    const markerCoords = props.marker ?? props.center
    new maplibre.Marker({ color: '#221919' })
      .setLngLat(markerCoords)
      .addTo(map)
  }
  catch (err: any) {
    errorMessage.value = err?.message ?? String(err)
    // eslint-disable-next-line no-console
    console.error('[ItemMap] init failed:', err)
  }
})

onBeforeUnmount(() => {
  map?.remove()
  map = null
})
</script>

<style lang="postcss" scoped>
.item-map {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 280px;
  overflow: hidden;
  background-color: rgba(34, 25, 25, 0.04);
}

.item-map__error {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  font-size: 13px;
  color: var(--black);
  text-align: center;
}

.item-map :deep(.maplibregl-ctrl-attrib) {
  font-size: 11px;
}
</style>
