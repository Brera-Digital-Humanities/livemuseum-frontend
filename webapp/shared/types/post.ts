// Local-only record for an IndexedDB-cached capture (the blob lives separately
// under key `post:<id>:photo`). Will be reconciled with the spec `Photo` once
// the upload API is wired (Phase 5).
export interface Post {
  id: string
  placeId: string
  exifGps: { lat: number, lng: number }
  caption: string
  privacy: 'public' | 'private'
  createdAt: string
  isFirstPhoto: boolean
}
