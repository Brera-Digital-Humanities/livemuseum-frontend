<template>
  <div ref="containerRef" class="search-map" />
</template>

<script lang="ts" setup>
import type { LayerSpecification, MapLayerMouseEvent } from 'maplibre-gl'
import type { DatabaseRecord } from '#shared/types'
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

    map.value.on('load', () => {
      const theme = {
        land: '#ece2d7', // --bg-color
        water: '#ffeaf3', // --accent-2
        waterText: '#86355a', // --accent-9
        park: '#ece2d7', // --gray-2
        residential: '#fcfcfc', // --gray-1
        buildings: '#cecece', // --gray-3

        // Roads
        roadCasing: '#cecece', // --gray-3
        roadInner: '#fcfcfc', // --gray-1
        roadMinor: '#e8e8e8', // --gray-2

        // Typography & Labels
        textPrimary: '#111111', // --gray-12
        textMuted: '#646464', // --gray-8
        boundaries: '#b3b3b3', // --gray-5
      }

      const setLayerColor = (layerId: string, property: string, colorValue: string) => {
        if (map.value.getLayer(layerId)) {
          map.value.setPaintProperty(layerId, property, colorValue)
        }
      }

      // Base Landscapes
      setLayerColor('background', 'background-color', theme.land)
      setLayerColor('road_area_pier', 'fill-color', theme.land)
      setLayerColor('road_pier', 'line-color', theme.land)
      setLayerColor('park', 'fill-color', theme.park)
      setLayerColor('landuse_residential', 'fill-color', theme.residential)
      setLayerColor('building', 'fill-color', theme.buildings)
      setLayerColor('landcover_ice_shelf', 'fill-color', theme.land)
      setLayerColor('landcover_glacier', 'fill-color', theme.land)
      setLayerColor('landcover_wood', 'fill-color', theme.park)

      // Water Framework
      setLayerColor('water', 'fill-color', theme.water)
      setLayerColor('waterway', 'line-color', theme.water)

      // Highways and Streets
      setLayerColor('highway_minor', 'line-color', theme.roadMinor)
      setLayerColor('highway_path', 'line-color', theme.roadMinor)
      setLayerColor('highway_major_subtle', 'line-color', theme.roadMinor)

      setLayerColor('highway_major_casing', 'line-color', theme.roadCasing)
      setLayerColor('highway_major_inner', 'line-color', theme.roadInner)
      setLayerColor('highway_motorway_casing', 'line-color', theme.roadCasing)
      setLayerColor('highway_motorway_subtle', 'line-color', theme.roadCasing)
      setLayerColor('tunnel_motorway_casing', 'line-color', theme.roadCasing)
      setLayerColor('tunnel_motorway_inner', 'line-color', theme.roadInner)
      setLayerColor('highway_motorway_bridge_casing', 'line-color', theme.roadCasing)

      // Override the expression on the motorway inner to be a clean solid matching color
      setLayerColor('highway_motorway_inner', 'line-color', theme.roadInner)
      setLayerColor('highway_motorway_bridge_inner', 'line-color', theme.roadInner)

      // Railways & Transit
      setLayerColor('railway', 'line-color', theme.roadCasing)
      setLayerColor('railway_transit', 'line-color', theme.roadCasing)
      setLayerColor('railway_service', 'line-color', theme.roadCasing)
      setLayerColor('aeroway-taxiway', 'line-color', theme.roadMinor)
      setLayerColor('aeroway-runway-casing', 'line-color', theme.roadCasing)
      setLayerColor('aeroway-area', 'fill-color', theme.roadInner)
      setLayerColor('aeroway-runway', 'line-color', theme.roadInner)

      // Boundaries
      setLayerColor('boundary_2', 'line-color', theme.boundaries)
      setLayerColor('boundary_3', 'line-color', theme.boundaries)
      setLayerColor('boundary_disputed', 'line-color', theme.boundaries)

      // Labels & Typography Text Colors
      setLayerColor('label_country_1', 'text-color', theme.textPrimary)
      setLayerColor('label_country_2', 'text-color', theme.textPrimary)
      setLayerColor('label_country_3', 'text-color', theme.textPrimary)
      setLayerColor('label_city_capital', 'text-color', theme.textPrimary)
      setLayerColor('label_city', 'text-color', theme.textPrimary)
      setLayerColor('label_town', 'text-color', theme.textPrimary)
      setLayerColor('label_village', 'text-color', theme.textPrimary)

      setLayerColor('label_state', 'text-color', theme.textMuted)
      setLayerColor('label_other', 'text-color', theme.textMuted)
      setLayerColor('airport', 'text-color', theme.textMuted)
      setLayerColor('highway-name-major', 'text-color', theme.textMuted)
      setLayerColor('highway-name-minor', 'text-color', theme.textMuted)
      setLayerColor('highway-name-path', 'text-color', theme.textMuted)
      setLayerColor('waterway_line_label', 'text-color', theme.textMuted)

      // Specific pop accent for water bodies text to keep contrast high
      setLayerColor('water_name_point_label', 'text-color', theme.waterText)
      setLayerColor('water_name_line_label', 'text-color', theme.waterText)

      const layers = map.value.getStyle().layers

      const firstLabelLayer = layers.find((layer: LayerSpecification) =>
        layer.type === 'symbol'
        && layer.layout
        && layer.layout['text-field'],
      )

      const beforeId = firstLabelLayer ? firstLabelLayer.id : undefined

      map.value.addSource('pois', {
        type: 'geojson',
        data: geojsonSourceData,
      })

      map.value.addLayer({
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

      map.value.on('click', 'density-dots', async (e: MapLayerMouseEvent) => {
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

        popup.setLngLat(coordinates)
          .setHTML('<div> Loading details...</div>')
          .addTo(map.value)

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
  if (map.value)
    map.value.remove()

  map.value = null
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
