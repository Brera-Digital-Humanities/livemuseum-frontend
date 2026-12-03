export type SchedaType = 'base' | 'unlockable' | 'livemuseum' | 'community'

export type DayCode = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface PoiCategory {
  id: number
  name_en: string
  name_it: string
}

export interface Badge {
  id: number
  code: string
  name: string
  category: string
  descr: string
  picture: string | null
  earned: boolean
  earned_at: string | null // ISO 8601
  progress: number
  target: number
}

export interface User {
  id: number
  username: string
  avatar: string | null
  badges: Badge[]
}

export interface Picture {
  id: number
  poi_id: number
  user: User | null
  picture: string
  created_at: string // ISO 8601
  caption: string | null
  exif_lat: number | null
  exif_lng: number | null
  likes_num: number
  bookmarks_num: number
  comments_num: number
  likes: {
    users: User[]
  }
}

export type SocialNetwork = 'instagram' | 'facebook' | 'x' | 'youtube' | 'tiktok' | 'linkedin' | 'threads' | 'other'

export interface PoiSocialLink {
  network: SocialNetwork | null
  url: string
}

export interface PoiOpeningHours {
  testo: string
}

export interface PoiLink {
  label: string | null
  url: string
}

/** `/pois/highlights` */
export interface PoiSummary {
  id: number
  slug: string
  title: string
  type: string
  category_app: string
  category: PoiCategory
  schedaType: SchedaType
  city: string | null
  province: string | null
  lat: number | null
  lng: number | null
  /** The synced attachment's public URL when there is one, otherwise the imported URL or a fallback */
  image_url: string | null
  num_pictures: number
  num_likes: number
  num_bookmarks: number
  num_comments: number
}

/**
 * `/pois/list` and `/pois/search`. The place data entered by the editors (`website`, the links, the `*_info` texts) is
 * an empty list or `null` when missing; `days_open` and `hours_open` are provisional fallbacks of the importer.
 */
export interface Poi {
  id: number
  id_opendata: string
  code: string
  slug: string
  type: string
  category_app: string
  schedaType: SchedaType
  title: string
  fulladdress: string | null
  address: string | null
  region: string | null
  /** The province's name (`Genova`), also what the `province` filter takes */
  province: string | null
  city: string | null
  zipcode: string | null
  lat: number | null
  lng: number | null
  /** Metres, on `/pois/list` around a point */
  distance: number | null
  category: PoiCategory
  descr: string
  /** The synced attachment's public URL when there is one, otherwise the imported URL or a fallback */
  image_url: string | null
  phone: string | null
  email: string | null
  /** Official website */
  website: string | null
  social_links: PoiSocialLink[]
  /** “Siti correlati” */
  related_links: PoiLink[]
  /** “Collegamenti esterni” (Wikipedia, …) */
  external_links: PoiLink[]
  services: string[]
  num_pictures: number
  num_likes: number
  num_bookmarks: number
  num_comments: number
  days_open: DayCode[]
  hours_open: string | null
  opening_hours: PoiOpeningHours[] | null
  /** A fallback text when missing (“Informazioni biglietti non disponibili.”) */
  tickets_info: string | null
  /** A fallback text when missing */
  booking_info: string | null
  /** Free text, “da Lunedì a Domenica” */
  opening_days_info: string | null
  opening_hours_info: string | null
  guided_tour_info: string | null
  source_url: string | null
  license: string | null
  source: string | null
  source_file: string | null
  /** Not in the docs: served on staging, `null` without a story */
  story_updated_at: string | null
  last_picture: Picture | null
  pictures: Picture[]
  likes: { users: User[] }
  comments: { comments: unknown[] }
  bookmarks: { users: User[] }
}

/** `/pois/{id|slug}/view`: the POI and its editorial sheet */
export interface PoiDetail extends Poi {
  /** `null` without a sheet or while it isn't published; only in the detail */
  story: Story | null
}

/** A POI's editorial sheet (the old blog's “Explorer” posts) */
export interface Story {
  id: number
  slug: string
  /** Editorial title, other than the POI's */
  title: string
  author: string | null
  /** Plain text */
  abstract: string | null
  cover_image_url: string | null
  /** HTML */
  cover_caption: string | null
  /** The body, in display order */
  blocks: StoryBlock[]
  sources: PoiLink[]
  photo_sources: PoiLink[]
  published_at: string | null // ISO 8601
  updated_at: string | null // ISO 8601
}

/** Clients skip a `type` they don't know: new ones may be added */
export type StoryBlock
  = | StoryHeadingBlock
    | StoryParagraphBlock
    | StoryImageBlock
    | StoryGalleryBlock
    | StoryMediaTextBlock
    | StoryQuoteBlock
    | StoryTableBlock

export interface StoryHeadingBlock {
  type: 'heading'
  text: string | null
  /** `h2` a section, `h3` a subsection */
  level: 'h2' | 'h3' | 'h4'
}

export interface StoryParagraphBlock {
  type: 'paragraph'
  /** HTML: p, strong, em, u, a, ul/ol */
  text: string | null
}

export interface StoryImageBlock {
  type: 'image'
  image_url: string | null
  size: 'small' | 'standard' | 'full'
  alt: string | null
  /** HTML (credits with links) */
  caption: string | null
}

export interface StoryGalleryBlock {
  type: 'gallery'
  columns: 2 | 3 | 4
  caption: string | null
  images: {
    image_url: string | null
    /** Plain text */
    caption: string | null
    alt: string | null
  }[]
}

export interface StoryMediaTextBlock {
  type: 'media_text'
  image_url: string | null
  image_position: 'left' | 'right'
  image_width: 'third' | 'half'
  alt: string | null
  /** HTML */
  caption: string | null
  /** HTML */
  text: string | null
}

export interface StoryQuoteBlock {
  type: 'quote'
  text: string | null
  cite: string | null
}

export interface StoryTableBlock {
  type: 'table'
  caption: string | null
  rows: {
    label: string | null
    value: string | null
  }[]
}

/** `/pois/pins`: every POI (~156k, ~7MB), for a client-side map */
export interface PoiPin {
  id: number
  lat: number | null
  lng: number | null
}

export type PinTuple = [id: number, lng: number, lat: number]

export interface PaginationMeta {
  total: number
  page: number
  per_page: number
  last_page: number
  has_more: boolean
  /** The values in the results, only without `q` */
  filters?: {
    categories: string[]
    services: string[]
  }
}

export interface HighlightsMeta {
  seed: number
  scheda_type: SchedaType | 'all'
  total_pool: number
}

/** `/pois/list` and `/pois/search` */
export interface PoiListResponse {
  data: Poi[]
  meta: PaginationMeta
}

export interface PoiHighlightsResponse {
  data: PoiSummary[]
  meta: HighlightsMeta
}

export interface PoiCategoriesResponse {
  data: (PoiCategory & { count: number })[]
}

export interface PoiServicesResponse {
  data: string[]
}
