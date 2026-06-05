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
  hours?: string // display + parseable range, e.g. "09:00-19:00"
  daysOpen?: string[] // weekday codes: mon/tue/wed/thu/fri/sat/sun (for "open now")
  tickets?: string
  reservation?: string
  contacts?: { phone?: string, email?: string, website?: string }
}

// Engagement snapshot for SnippetCard signals (E) and stats row (I). Not part
// of the core spec domain model — populated by the adapter from the API's
// num_* counters. `visits` / `reviews` have no API source yet (backend gap).
export interface PlaceStats {
  photos: number
  likes: number
  comments: number
  bookmarks: number
  visits?: number
  reviews?: number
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
  stats?: PlaceStats
  // Current viewer's engagement, when known (logged in + inline lists available).
  // Derived in usePlace from the POI view's `bookmarks.users[]`.
  viewer?: { bookmarked?: boolean }
  institutionalSource?: string
  lastUpdated?: string
  license?: string
  proposed?: { user: string, approvedAt: string }
}
