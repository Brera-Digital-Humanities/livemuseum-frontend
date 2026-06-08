// Raw Winter CMS API shapes (/api/v1/*), as observed live on staging.
// These are the *inputs* to the adapter layer (utils/adapters.ts), which maps
// them to the spec domain types. Keep them faithful to the wire format —
// snake_case, numeric ids, localized category objects.
import type { SchedaType } from '#shared/types/place'

export interface ApiEnvelope<T> {
  data: T
}

export interface ApiCategory {
  id: number
  name_en: string
  name_it: string
}

export interface ApiBadge {
  id: number
  code: string
  name: string
  category: string // free-text grouping, e.g. "Aggiunta di nuovi posti"
  descr: string
  picture: string
  earned: boolean
  earned_at: string | null
  progress: number
  target: number
}

export interface ApiUser {
  id: number
  username: string
  avatar?: string
  name?: string
  surname?: string
  email?: string
  birth_date?: string
  badges?: ApiBadge[]
}

export interface ApiComment {
  id: number
  user: ApiUser
  comment_text: string
  comment_date: string
  likes_num: number
  likes?: { users: ApiUser[] }
  comments_num?: number
  comments?: ApiComment[] // 1-level replies
}

export interface ApiPicture {
  id: number
  poi_id?: number
  user: ApiUser
  picture: string // image URL
  caption?: string | null
  exif_lat?: number | null
  exif_lng?: number | null
  created_at: string
  likes_num: number
  bookmarks_num: number
  comments_num: number
  poi?: ApiPoiSummary
  likes?: { users: ApiUser[] }
  bookmarks?: { users: ApiUser[] }
  comments?: { comments: ApiComment[] }
}

export interface ApiPoiSummary {
  id: number
  id_opendata?: string
  code: string
  slug: string
  type: string
  title: string
  fulladdress?: string
  address?: string
  region: string
  province?: string
  city: string
  zipcode?: string
  lat: number
  lng: number
  // Enriched fields now present on the pictures/list `poi` join (2026-06-05
  // update) — lets feed cards show accurate category, schedaType and counters.
  category_app?: string
  category?: ApiCategory
  schedaType?: SchedaType
  image_url?: string
  num_pictures?: number
  num_likes?: number
  num_bookmarks?: number
  num_comments?: number
}

export interface ApiPoi extends ApiPoiSummary {
  distance?: number
  category: ApiCategory
  descr?: string
  image_url?: string
  services?: string[]
  num_pictures: number
  num_likes: number
  num_bookmarks: number
  num_comments: number
  days_open?: string[]
  hours_open?: string
  tickets_info?: string
  booking_info?: string
  last_picture?: ApiPicture
  pictures?: ApiPicture[]
  likes?: { users: ApiUser[] }
  comments?: { comments: ApiComment[] }
  bookmarks?: { users: ApiUser[] }
}

// Bookmark folder — shape from the Postman docs; not yet verified live (needs auth).
export interface ApiFolder {
  id: number
  name: string
}

// Social profile (`users/{id}/profile`) — bare object, no envelope.
export interface ApiProfile {
  id: number
  username: string
  avatar?: string
  num_followers?: number
  num_followeds?: number
  num_comments?: number
  num_pics?: number
  num_bookmarks?: number
  num_badges?: number
  badges?: ApiBadge[]
}
