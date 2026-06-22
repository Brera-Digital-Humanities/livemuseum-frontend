import type { Editorial } from './editorial'
import type { Footprint } from './footprint'

interface UserData {
  id: number
  username: string
  // avatar
  // badges
}

export interface Picture {
  id: number
  poi_id: number
  user: UserData
  picture: string
  alt: string
  created_at: string
  // likes_num:
  // bookmarks_num:
  // comments_num:
  // likes
  // comments
  // bookmarks
}

export interface Category {
  id: number
  name_en: string
  name_it: string
  count: number
}

export interface DatabaseRecord {
  id: number
  id_opendata?: string
  code?: string
  slug: string
  type?: string
  category_app?: string
  title: string
  fulladdress?: string
  address?: string
  region?: string
  province?: string
  city?: string
  zipcode?: string
  lat?: number | null
  lng?: number | null
  // distance:
  // category:
  descr?: string
  image_url?: string
  footprint?: Footprint
  services?: string[]
  // num_pictures:
  // num_likes:
  // num_bookmarks:
  // num_comments:
  days_open?: string[]
  hours_open?: string
  tickets_info?: string
  booking_info?: string
  // last_picture:
  pictures?: Picture[]
  editorial?: Editorial
  related_records?: {
    id: number
    title: string
    slug: string
    fulladdress: string
    image_url?: string
    footprint?: Footprint
  }[]
  // likes:
  // comments:
  // bookmarks:
}

export interface DatabasePin {
  id: number
  lat?: number | null
  lng?: number | null
}
