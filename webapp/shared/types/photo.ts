export interface Photo {
  id: string
  placeId: string
  authorUsername: string
  url: string
  exifGps: { lat: number, lng: number }
  caption?: string
  privacy: 'private' | 'public'
  isHero: boolean
  isFirstPhoto: boolean
  createdAt: string
}
