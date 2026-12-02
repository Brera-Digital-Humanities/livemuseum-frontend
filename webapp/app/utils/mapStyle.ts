import type { Feature, Polygon } from 'geojson'

export function circlePolygonGeoJSON(
  center: { lat: number, lng: number },
  radiusMeters: number,
  steps = 64,
): Feature<Polygon> {
  const coords: [number, number][] = []
  const earthRadius = 6371000
  const lat = (center.lat * Math.PI) / 180
  for (let i = 0; i <= steps; i++) {
    const bearing = (i * 2 * Math.PI) / steps
    const dr = radiusMeters / earthRadius
    const lat2 = Math.asin(
      Math.sin(lat) * Math.cos(dr) + Math.cos(lat) * Math.sin(dr) * Math.cos(bearing),
    )
    const lng2
      = (center.lng * Math.PI) / 180
        + Math.atan2(
          Math.sin(bearing) * Math.sin(dr) * Math.cos(lat),
          Math.cos(dr) - Math.sin(lat) * Math.sin(lat2),
        )
    coords.push([(lng2 * 180) / Math.PI, (lat2 * 180) / Math.PI])
  }
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [coords],
    },
  }
}
