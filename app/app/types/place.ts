export type Category
  = | 'museo'
    | 'chiesa'
    | 'monumento'
    | 'palazzo'
    | 'archeologico'
    | 'parco'
    | 'castello'
    | 'biblioteca'
    | 'teatro'
    | 'piazza'
    | 'altro'

export type SchedaType = 'base' | 'unlockable' | 'lovemuseum' | 'community'

export interface Place {
  id: string
  slug: string
  name: string
  category: Category
  schedaType: SchedaType
  coords: { lat: number, lng: number }
  city: string
  region: string
  hook?: string
  description?: string
}
