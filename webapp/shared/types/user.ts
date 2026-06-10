export interface User {
  username: string
  displayName: string
  ranking: { authority: number, photography: number }
  counts: { photos: number, reviews: number, friends: number, badges: number }
}
