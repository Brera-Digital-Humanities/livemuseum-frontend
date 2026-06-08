export interface Badge {
  id: string
  family: 'explorer' | string
  name: string
  imageUrl?: string
  condition: string
  state: 'unlocked' | 'in_progress' | 'secret'
  unlockedAt?: string
  progress?: { current: number, target: number }
}
