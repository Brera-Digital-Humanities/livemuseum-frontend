// Category: spec §3.3 declares a 16-value enum; staging today serves 4 (Monument /
// Museum / Heritage Site / Gallery). Source of truth at runtime is
// GET /api/v1/pois/categories. Typed as `string` so client code doesn't pin to
// either side of that gap.
export type Category = string

export interface CategoryRef {
  id: string
  name_en: string
  name_it: string
}

export type SchedaType = 'base' | 'unlockable' | 'livemuseum' | 'community'

export type CoverCredit
  = | { kind: 'editorial', editor: string }
    | { kind: 'ugc', authorUsername: string, photoId: string }
    | { kind: 'db', source: string }

export interface CatalogData {
  built?: string
  architect?: string
  style?: string
  movement?: string
  materials?: string[]
  inscription?: string
}

export interface VisitInfo {
  hours?: string
  tickets?: string
  reservation?: string
  contacts?: { phone?: string, email?: string, website?: string }
}

// `Scheda` is intentionally Italian — see CLAUDE.md §9, no clean English equivalent.
export interface Scheda {
  editorialText?: string
  editorialHook?: string
  catalogData?: CatalogData
  visitInfo?: VisitInfo
  coverUrl?: string
  coverCredit?: CoverCredit
}

export interface Place {
  id: string
  slug: string
  name: string
  category: Category
  coordinates: { lat: number, lng: number }
  municipality: string
  region: string
  schedaType: SchedaType
  scheda?: Scheda
  institutionalSource?: string
  lastUpdated?: string
  license?: string
  proposed?: { user: string, approvedAt: string }
}
