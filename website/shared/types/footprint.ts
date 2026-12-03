export interface Coords {
  lat: number
  lon: number
}

interface FootprintBase {
  location: Coords
  bounds: {
    minlat: number
    minlon: number
    maxlat: number
    maxlon: number
  }
  tags: Record<string, string>
}

export type Footprint = FootprintBase & (
  | {
    type: 'way'
    geometry: Coords[]
  }
  | {
    type: 'relation'
    members: {
      type: 'way'
      role: 'inner' | 'outer'
      geometry: Coords[]
    }[]
  }
)
