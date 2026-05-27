export interface Photo {
  id: string
  placeId: string
  authorUsername: string
  authorAvatar?: string
  url: string
  exifGps: { lat: number, lng: number }
  caption?: string
  privacy: 'private' | 'public'
  isHero: boolean
  isFirstPhoto: boolean
  createdAt: string
  // Engagement snapshot from the API (num_* on the picture); not core spec.
  likes?: number
  commentsCount?: number
  bookmarks?: number
}
