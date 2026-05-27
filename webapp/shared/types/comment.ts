export interface Comment {
  id: string
  parentId?: string
  authorUsername: string
  text: string
  likes: number
  reports: number
  removed: boolean
  createdAt: string
}
