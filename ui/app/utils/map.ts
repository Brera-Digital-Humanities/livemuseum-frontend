import type { LayerSpecification, Map, StyleSpecification } from 'maplibre-gl'

// Shared basemap for website + webapp: OpenFreeMap Positron vector tiles,
// recoloured with the livemuseum palette. The website uses the warm `light`
// theme; the webapp's UI is dark, so it uses `dark`: a neutral grey basemap
// that keeps the pink pins as the only colour on the map.
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'

export type MapTheme = 'light' | 'dark'

const theme = {
  land: '#ece2d7',
  water: '#ffeaf3',
  waterText: '#86355a',
  park: '#ece2d7',
  residential: '#fcfcfc',
  buildings: '#cecece',
  roadCasing: '#cecece',
  roadInner: '#fcfcfc',
  roadMinor: '#e8e8e8',
  textPrimary: '#111111',
  textMuted: '#646464',
  boundaries: '#b3b3b3',
}

type PaintProp = 'background-color' | 'fill-color' | 'fill-outline-color' | 'line-color' | 'text-color' | 'text-halo-color'
type Overrides = Record<string, Partial<Record<PaintProp, string>>>

const lightOverrides: Record<string, [PaintProp, string]> = {
  // Base landscapes
  'background': ['background-color', theme.land],
  'road_area_pier': ['fill-color', theme.land],
  'road_pier': ['line-color', theme.land],
  'park': ['fill-color', theme.park],
  'landuse_residential': ['fill-color', theme.residential],
  'building': ['fill-color', theme.buildings],
  'landcover_ice_shelf': ['fill-color', theme.land],
  'landcover_glacier': ['fill-color', theme.land],
  'landcover_wood': ['fill-color', theme.park],
  // Water
  'water': ['fill-color', theme.water],
  'waterway': ['line-color', theme.water],
  // Highways and streets
  'highway_minor': ['line-color', theme.roadMinor],
  'highway_path': ['line-color', theme.roadMinor],
  'highway_major_subtle': ['line-color', theme.roadMinor],
  'highway_major_casing': ['line-color', theme.roadCasing],
  'highway_major_inner': ['line-color', theme.roadInner],
  'highway_motorway_casing': ['line-color', theme.roadCasing],
  'highway_motorway_subtle': ['line-color', theme.roadCasing],
  'tunnel_motorway_casing': ['line-color', theme.roadCasing],
  'tunnel_motorway_inner': ['line-color', theme.roadInner],
  'highway_motorway_bridge_casing': ['line-color', theme.roadCasing],
  'highway_motorway_inner': ['line-color', theme.roadInner],
  'highway_motorway_bridge_inner': ['line-color', theme.roadInner],
  // Railways & transit
  'railway': ['line-color', theme.roadCasing],
  'railway_transit': ['line-color', theme.roadCasing],
  'railway_service': ['line-color', theme.roadCasing],
  'aeroway-taxiway': ['line-color', theme.roadMinor],
  'aeroway-runway-casing': ['line-color', theme.roadCasing],
  'aeroway-area': ['fill-color', theme.roadInner],
  'aeroway-runway': ['line-color', theme.roadInner],
  // Boundaries
  'boundary_2': ['line-color', theme.boundaries],
  'boundary_3': ['line-color', theme.boundaries],
  'boundary_disputed': ['line-color', theme.boundaries],
  // Labels
  'label_country_1': ['text-color', theme.textPrimary],
  'label_country_2': ['text-color', theme.textPrimary],
  'label_country_3': ['text-color', theme.textPrimary],
  'label_city_capital': ['text-color', theme.textPrimary],
  'label_city': ['text-color', theme.textPrimary],
  'label_town': ['text-color', theme.textPrimary],
  'label_village': ['text-color', theme.textPrimary],
  'label_state': ['text-color', theme.textMuted],
  'label_other': ['text-color', theme.textMuted],
  'airport': ['text-color', theme.textMuted],
  'highway-name-major': ['text-color', theme.textMuted],
  'highway-name-minor': ['text-color', theme.textMuted],
  'highway-name-path': ['text-color', theme.textMuted],
  'waterway_line_label': ['text-color', theme.textMuted],
  'water_name_point_label': ['text-color', theme.waterText],
  'water_name_line_label': ['text-color', theme.waterText],
}

const dark = {
  land: '#1b1b1b',
  water: '#0e0e0e',
  park: '#1f1f1f',
  residential: '#202020',
  buildings: '#262626',
  buildingsOutline: '#2c2c2c',
  roadCasing: '#2a2a2a',
  roadInner: '#363636',
  roadMinor: '#2b2b2b',
  rail: '#303030',
  boundaries: '#4a4a4a',
  textPrimary: '#bdbdbd',
  textMuted: '#808080',
  waterText: '#5f5f5f',
  halo: 'rgba(0, 0, 0, 0.7)',
}

// Every coloured Positron layer, so no light patch survives in the dark theme.
const darkOverrides: Overrides = {
  'background': { 'background-color': dark.land },
  'park': { 'fill-color': dark.park },
  'water': { 'fill-color': dark.water },
  'landcover_ice_shelf': { 'fill-color': dark.land },
  'landcover_glacier': { 'fill-color': dark.land },
  'landuse_residential': { 'fill-color': dark.residential },
  'landcover_wood': { 'fill-color': dark.park },
  'waterway': { 'line-color': dark.water },
  'building': { 'fill-color': dark.buildings, 'fill-outline-color': dark.buildingsOutline },
  'tunnel_motorway_casing': { 'line-color': dark.roadCasing },
  'tunnel_motorway_inner': { 'line-color': dark.roadInner },
  'aeroway-taxiway': { 'line-color': dark.roadMinor },
  'aeroway-runway-casing': { 'line-color': dark.roadCasing },
  'aeroway-area': { 'fill-color': dark.roadMinor },
  'aeroway-runway': { 'line-color': dark.roadInner },
  'road_area_pier': { 'fill-color': dark.land },
  'road_pier': { 'line-color': dark.land },
  'highway_path': { 'line-color': dark.roadMinor },
  'highway_minor': { 'line-color': dark.roadMinor },
  'highway_major_casing': { 'line-color': dark.roadCasing },
  'highway_major_inner': { 'line-color': dark.roadInner },
  'highway_major_subtle': { 'line-color': dark.roadMinor },
  'highway_motorway_casing': { 'line-color': dark.roadCasing },
  'highway_motorway_inner': { 'line-color': dark.roadInner },
  'highway_motorway_subtle': { 'line-color': dark.roadCasing },
  'highway_motorway_bridge_casing': { 'line-color': dark.roadCasing },
  'highway_motorway_bridge_inner': { 'line-color': dark.roadInner },
  'railway_transit': { 'line-color': dark.rail },
  'railway_transit_dashline': { 'line-color': dark.land },
  'railway_service': { 'line-color': dark.rail },
  'railway_service_dashline': { 'line-color': dark.land },
  'railway': { 'line-color': dark.rail },
  'railway_dashline': { 'line-color': dark.land },
  'boundary_3': { 'line-color': dark.boundaries },
  'boundary_2': { 'line-color': dark.boundaries },
  'boundary_disputed': { 'line-color': dark.boundaries },
  'waterway_line_label': { 'text-color': dark.waterText, 'text-halo-color': dark.halo },
  'water_name_point_label': { 'text-color': dark.waterText, 'text-halo-color': dark.halo },
  'water_name_line_label': { 'text-color': dark.waterText, 'text-halo-color': dark.halo },
  'highway-name-path': { 'text-color': dark.textMuted, 'text-halo-color': dark.halo },
  'highway-name-minor': { 'text-color': dark.textMuted, 'text-halo-color': dark.halo },
  'highway-name-major': { 'text-color': dark.textMuted, 'text-halo-color': dark.halo },
  'airport': { 'text-color': dark.textMuted, 'text-halo-color': dark.halo },
  'label_other': { 'text-color': dark.textMuted, 'text-halo-color': dark.halo },
  'label_village': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
  'label_town': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
  'label_state': { 'text-color': dark.textMuted, 'text-halo-color': dark.halo },
  'label_city': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
  'label_city_capital': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
  'label_country_3': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
  'label_country_2': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
  'label_country_1': { 'text-color': dark.textPrimary, 'text-halo-color': dark.halo },
}

// Layers dropped per theme: the road-number shields are white boxes that glare
// on the dark basemap.
const hiddenLayers: Record<MapTheme, Set<string>> = {
  light: new Set(),
  dark: new Set(['highway-shield-non-us', 'highway-shield-us-interstate', 'road_shield_us']),
}

const themes: Record<MapTheme, Overrides> = {
  light: Object.fromEntries(
    Object.entries(lightOverrides).map(([id, [prop, color]]) => [
      id,
      { [prop]: color },
    ]),
  ),
  dark: darkOverrides,
}

function themeStyle(style: StyleSpecification, variant: MapTheme): StyleSpecification {
  const overrides = themes[variant]
  const hidden = hiddenLayers[variant]
  return {
    ...style,
    layers: style.layers.filter(layer => !hidden.has(layer.id)).map((layer) => {
      const paint = overrides[layer.id]
      if (!paint)
        return layer
      return {
        ...layer,
        paint: {
          ...layer.paint,
          ...paint,
        },
      } as LayerSpecification
    }),
  }
}

/**
 * Load the themed basemap into a map created without a `style`. Recolouring in
 * `transformStyle` (before the style is committed) avoids a flash of the stock
 * Positron palette that `setPaintProperty` on `load` would cause.
 */
export function applyMapStyle(map: Map, variant: MapTheme = 'light') {
  map.setStyle(MAP_STYLE_URL, {
    transformStyle: (_prev, next) => themeStyle(next, variant),
  })
}
