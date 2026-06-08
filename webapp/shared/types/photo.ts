export interface Photo {
  id: string
  placeId: string
  authorUsername: string
  authorId?: string // numeric user id (for /u/[id] profile links)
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
  // Current viewer's engagement, derived from the picture's inline
  // likes.users[] / bookmarks.users[] (only meaningful when logged in).
  viewer?: { liked?: boolean, bookmarked?: boolean }
}
