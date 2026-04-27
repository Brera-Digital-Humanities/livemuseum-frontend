export interface Post {
  id: string
  placeId: string
  coords: { lat: number, lng: number }
  caption: string
  privacy: 'public' | 'private'
  createdAt: string
  triggeredUnlock: boolean
}
