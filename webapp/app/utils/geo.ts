// Bounding box of Italy — the POI dataset is Italian-only, so a GPS fix outside
// this box has no nearby data (used to pick the map's center and to explain the
// empty "solo vicino a me" feed instead of suggesting a wider radius).
export const ITALY_BOUNDS = {
  south: 35.4,
  west: 6.6,
  north: 47.2,
  east: 18.6,
}

export function inItaly(c: { lat: number, lng: number }): boolean {
  return c.lat >= ITALY_BOUNDS.south && c.lat <= ITALY_BOUNDS.north
    && c.lng >= ITALY_BOUNDS.west && c.lng <= ITALY_BOUNDS.east
}
