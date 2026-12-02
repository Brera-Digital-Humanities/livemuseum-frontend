import type { LayerSpecification, Map, StyleSpecification } from 'maplibre-gl'

// Shared basemap for website + webapp: OpenFreeMap Positron vector tiles,
// recoloured with the livemuseum palette.
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'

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

type PaintProp = 'background-color' | 'fill-color' | 'line-color' | 'text-color'

const overrides: Record<string, [PaintProp, string]> = {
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

function themeStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const override = overrides[layer.id]
      if (!override)
        return layer
      const [prop, color] = override
      return {
        ...layer,
        paint: { ...layer.paint, [prop]: color },
      } as LayerSpecification
    }),
  }
}

/**
 * Load the themed basemap into a map created without a `style`. Recolouring in
 * `transformStyle` (before the style is committed) avoids a flash of the stock
 * Positron palette that `setPaintProperty` on `load` would cause.
 */
export function applyMapStyle(map: Map) {
  map.setStyle(MAP_STYLE_URL, {
    transformStyle: (_prev, next) => themeStyle(next),
  })
}
