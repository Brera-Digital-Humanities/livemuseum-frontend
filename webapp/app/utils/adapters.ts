import type {
  ApiBadge,
  ApiComment,
  ApiFolder,
  ApiPicture,
  ApiPoi,
  ApiUser,
} from '#shared/types/api'
import type { Badge } from '#shared/types/badge'
import type { Collection } from '#shared/types/collection'
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import type { Place, Scheda, SchedaType } from '#shared/types/place'
import type { FeedItem } from '#shared/types/stream'
import type { User } from '#shared/types/user'

const LIVEMUSEUM_DESCR_MIN = 400

/**
 * Fallback client-side `schedaType` — the API now ships the field (2026-06-05
 * update), so `poiToPlace` prefers `poi.schedaType` and only falls back here for
 * mock data / older responses that lack it. Heuristic:
 *  - `unlockable`  — no photos yet (the community can unlock it)
 *  - `livemuseum`  — rich editorial descr + services present
 *  - `community`   — no institutional backing (no `id_opendata`)
 *  - `base`        — institutional, not yet valorized
 */
export function deriveSchedaType(poi: ApiPoi): SchedaType {
  if ((poi.num_pictures ?? 0) === 0)
    return 'unlockable'
  if ((poi.descr?.length ?? 0) > LIVEMUSEUM_DESCR_MIN && (poi.services?.length ?? 0) > 0)
    return 'livemuseum'
  if (!poi.id_opendata)
    return 'community'
  return 'base'
}

function buildScheda(poi: ApiPoi, schedaType: SchedaType): Scheda | undefined {
  if (schedaType === 'community')
    return undefined

  const hasCover = schedaType !== 'unlockable' && !!poi.image_url

  return {
    // The API only provides `descr` (no structured catalogData). We carry it
    // for base/unlockable too; the place page renders the *editorial treatment*
    // (heading, signature, expand) only for livemuseum, plain info otherwise.
    editorialText: poi.descr,
    visitInfo: {
      hours: poi.hours_open,
      daysOpen: poi.days_open,
      tickets: poi.tickets_info,
      reservation: poi.booking_info,
    },
    coverUrl: hasCover ? poi.image_url : undefined,
    coverCredit: hasCover
      ? { kind: 'db', source: poi.id_opendata ?? 'opendata' }
      : undefined,
  }
}

export function poiToPlace(poi: ApiPoi): Place {
  // Prefer the server field; fall back to the client heuristic for mock/older data.
  const schedaType = poi.schedaType ?? deriveSchedaType(poi)
  return {
    id: String(poi.id),
    slug: poi.slug,
    name: poi.title,
    category: poi.category?.name_it ?? poi.type,
    coordinates: { lat: poi.lat, lng: poi.lng },
    municipality: poi.city,
    region: poi.region,
    schedaType,
    scheda: buildScheda(poi, schedaType),
    stats: {
      photos: poi.num_pictures ?? 0,
      likes: poi.num_likes ?? 0,
      comments: poi.num_comments ?? 0,
      bookmarks: poi.num_bookmarks ?? 0,
    },
    institutionalSource: poi.id_opendata,
  }
}

/**
 * Build a feed item from a recent picture (GET /pictures/list). The joined `poi`
 * now includes `category`, `schedaType` and the `num_*` counters (2026-06-05
 * update), so feed cards render an accurate chip + engagement stats.
 */
export function pictureToFeedItem(pic: ApiPicture): FeedItem {
  const poi = pic.poi
  const place: Place = {
    id: String(poi?.id ?? pic.poi_id ?? pic.id),
    slug: poi?.slug ?? '',
    name: poi?.title ?? '',
    category: poi?.category?.name_it ?? poi?.category_app ?? poi?.type ?? '',
    coordinates: { lat: poi?.lat ?? 0, lng: poi?.lng ?? 0 },
    municipality: poi?.city ?? '',
    region: poi?.region ?? '',
    schedaType: poi?.schedaType ?? 'base',
    stats: {
      photos: poi?.num_pictures ?? 0,
      likes: poi?.num_likes ?? 0,
      comments: poi?.num_comments ?? 0,
      bookmarks: poi?.num_bookmarks ?? 0,
    },
    institutionalSource: poi?.id_opendata,
  }
  return {
    id: `pic-${pic.id}`,
    place,
    triggerEvent: {
      kind: 'photo_uploaded',
      actor: pic.user?.username,
      actorId: pic.user?.id != null
        ? String(pic.user.id)
        : undefined,
      actorAvatar: pic.user?.avatar,
      at: pic.created_at,
      photoUrl: pic.picture,
    },
  }
}

/** Wrap a place as a (trigger-less) feed item, e.g. for the geo-on local stream. */
export function placeToFeedItem(place: Place): FeedItem {
  return { id: `place-${place.id}`, place }
}

// Flat offline/dev shape from public/data/mock-places.json (no nested scheda).
export interface RawMockPlace {
  id: string
  slug: string
  name: string
  category: string
  schedaType: SchedaType
  coordinates: { lat: number, lng: number }
  municipality: string
  region: string
  hook?: string
  description?: string
}

/** Lift the flat mock shape into the nested spec `Place` (scheda hook/text). */
export function mockToPlace(m: RawMockPlace): Place {
  const scheda: Scheda | undefined = m.schedaType === 'community'
    ? undefined
    : {
        editorialHook: m.schedaType === 'livemuseum'
          ? m.hook
          : undefined,
        editorialText: m.schedaType === 'livemuseum'
          ? m.description
          : undefined,
      }
  return {
    id: m.id,
    slug: m.slug,
    name: m.name,
    category: m.category,
    coordinates: m.coordinates,
    municipality: m.municipality,
    region: m.region,
    schedaType: m.schedaType,
    scheda,
  }
}

/**
 * Picture → Photo. Pictures now carry `caption` + `exif_lat`/`exif_lng` (2026-06-05
 * API update); `exifGps` falls back to the place's coordinates when a picture has
 * no exif. `viewerId` derives the current user's like/bookmark state from the
 * inline likes.users[] / bookmarks.users[] lists.
 */
export function pictureToPhoto(
  pic: ApiPicture,
  fallbackCoords?: { lat: number, lng: number },
  viewerId?: number,
): Photo {
  const exif = pic.exif_lat != null && pic.exif_lng != null
    ? { lat: pic.exif_lat, lng: pic.exif_lng }
    : undefined
  const coords = exif
    ?? fallbackCoords
    ?? (pic.poi
      ? { lat: pic.poi.lat, lng: pic.poi.lng }
      : { lat: 0, lng: 0 })
  return {
    id: String(pic.id),
    placeId: String(pic.poi_id ?? pic.poi?.id ?? ''),
    authorUsername: pic.user?.username ?? '',
    authorId: pic.user?.id != null
      ? String(pic.user.id)
      : undefined,
    authorAvatar: pic.user?.avatar,
    url: pic.picture,
    caption: pic.caption ?? undefined,
    exifGps: coords,
    privacy: 'public',
    isHero: false,
    isFirstPhoto: false,
    createdAt: pic.created_at,
    likes: pic.likes_num ?? 0,
    commentsCount: pic.comments_num ?? 0,
    bookmarks: pic.bookmarks_num ?? 0,
    viewer: {
      liked: viewerId != null && !!pic.likes?.users?.some(u => u.id === viewerId),
      bookmarked: viewerId != null && !!pic.bookmarks?.users?.some(u => u.id === viewerId),
    },
  }
}

export function apiCommentToComment(c: ApiComment, parentId?: string, viewerId?: number): Comment {
  return {
    id: String(c.id),
    parentId,
    authorUsername: c.user?.username ?? '',
    authorId: c.user?.id != null
      ? String(c.user.id)
      : undefined,
    text: c.comment_text,
    likes: c.likes_num ?? 0,
    reports: 0, // no reports field on the API
    removed: false,
    createdAt: c.comment_date,
    viewer: { liked: viewerId != null && !!c.likes?.users?.some(u => u.id === viewerId) },
  }
}

/** Flatten a 1-level comment thread into a parent + replies list. */
export function flattenComments(comments: ApiComment[], viewerId?: number): Comment[] {
  const out: Comment[] = []
  for (const c of comments) {
    out.push(apiCommentToComment(c, undefined, viewerId))
    for (const reply of c.comments ?? [])
      out.push(apiCommentToComment(reply, String(c.id), viewerId))
  }
  return out
}

export function apiBadgeToBadge(b: ApiBadge): Badge {
  return {
    id: String(b.id),
    family: b.category, // live grouping; spec's `explorer` family doesn't exist server-side yet
    name: b.name,
    imageUrl: b.picture,
    condition: b.descr,
    state: b.earned ? 'unlocked' : 'in_progress',
    unlockedAt: b.earned_at ?? undefined,
    progress: { current: b.progress, target: b.target },
  }
}

export function apiUserToUser(u: ApiUser): User {
  const displayName = [u.name, u.surname].filter(Boolean).join(' ') || u.username
  return {
    username: u.username,
    displayName,
    ranking: { authority: 0, photography: 0 }, // no ranking on the API
    counts: {
      photos: 0,
      reviews: 0,
      friends: 0,
      badges: u.badges?.length ?? 0,
    },
  }
}

/**
 * Folder → Collection. Shape is from the Postman docs (not yet verified live).
 * Items are populated separately from the bookmark lists; visibility/owner are
 * not in the folder payload.
 */
export function folderToCollection(f: ApiFolder, ownerUsername = ''): Collection {
  return {
    id: String(f.id),
    name: f.name,
    ownerUsername,
    visibility: 'private',
    items: [],
  }
}
