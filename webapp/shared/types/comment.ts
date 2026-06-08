export interface Comment {
  id: string
  parentId?: string
  authorUsername: string
  authorId?: string // numeric user id (for /u/[id] profile links)
  text: string
  likes: number
  reports: number
  removed: boolean
  createdAt: string
  // Current viewer's like state, from the comment's inline likes.users[].
  viewer?: { liked?: boolean }
}
