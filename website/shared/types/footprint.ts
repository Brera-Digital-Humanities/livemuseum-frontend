export interface Coords {
  lat: number
  lon: number
}
export interface Footprint {
  location: Coords
  bounds: {
    minlat: number
    minlon: number
    maxlat: number
    maaxlon: number
  }
  type: 'relation' | 'way'
  members: {
    type: 'way'
    role: 'inner' | 'outer'
    geometry: Coords[]
  }[]
  tags: {
    [key: string]: string
  }
}
