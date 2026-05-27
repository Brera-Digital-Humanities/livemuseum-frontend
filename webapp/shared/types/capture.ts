export interface GpsFix {
  lat: number
  lng: number
  accuracy: number
  timestamp: number
}

export interface CaptureSession {
  source: 'camera' | 'upload'
  photoBlob: Blob | null
  originalCoords: GpsFix | null
  currentCoords: { lat: number, lng: number } | null
  selectedPlaceId: string | null
  caption: string
  privacy: 'public' | 'private'
}
