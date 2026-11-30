import type { MaybeRefOrGetter } from 'vue'
import type { ApiEnvelope, ApiPicture, ApiProfile } from '#shared/types/api'
import type { Badge } from '#shared/types/badge'
import type { Photo } from '#shared/types/photo'
import { apiBadgeToBadge, pictureToPhoto } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'

export interface ProfileView {
  id: string
  username: string
  avatar?: string
  // API counts. Spec wants Foto · Recensioni · Amici · Badge, but the API has no
  // reviews entity and friendship is only a follow graph — so we surface the real
  // engagement counts (photos / saved / comments / badges) + followers.
  counts: { photos: number, bookmarks: number, comments: number, badges: number, followers: number }
  badges: Badge[]
}

interface ProfileCacheEntry {
  profile: ProfileView
  photos: Photo[]
  fetchedAt: number
}

// Short TTL: long enough to cover profile ⇄ badges navigation without a
// refetch, short enough that fresh uploads/badges show up on the next visit.
const PROFILE_CACHE_TTL_MS = 60_000

/**
 * SCR-12 profile. The API resolves by numeric **id** (`users/{id}/profile`,
 * `users/{id}/pictures`) — there's no username→id lookup endpoint, so the route
 * is id-based for now. Profile is bare; pictures are enveloped.
 */
export const useProfile = (id: MaybeRefOrGetter<string>) => {
  const { userId } = useAuth()

  const cache = useState<Record<string, ProfileCacheEntry>>('profile:cache', () => ({}))

  const profile = ref<ProfileView | null>(null)
  const photos = ref<Photo[]>([])
  const pending = ref(false)
  const error = ref<string | null>(null)

  const isMe = computed(() => profile.value != null && String(userId.value) === profile.value.id)

  async function load() {
    const uid = toValue(id)
    if (!uid)
      return
    const cached = cache.value[uid]
    if (cached && Date.now() - cached.fetchedAt < PROFILE_CACHE_TTL_MS) {
      profile.value = cached.profile
      photos.value = cached.photos
      return
    }
    pending.value = true
    error.value = null
    try {
      const api = useApiClient()
      const [pRaw, picsRes] = await Promise.all([
        api<ApiProfile & { data?: ApiProfile }>(`/users/${uid}/profile`),
        api<ApiEnvelope<ApiPicture[]>>(`/users/${uid}/pictures`).catch(() => ({ data: [] as ApiPicture[] })),
      ])
      const p = pRaw.data ?? pRaw
      const view: ProfileView = {
        id: String(p.id),
        username: p.username,
        avatar: p.avatar,
        counts: {
          photos: p.num_pics ?? 0,
          bookmarks: p.num_bookmarks ?? 0,
          comments: p.num_comments ?? 0,
          badges: p.num_badges ?? p.badges?.length ?? 0,
          followers: p.num_followers ?? 0,
        },
        badges: (p.badges ?? []).map(apiBadgeToBadge),
      }
      const viewerId = userId.value ?? undefined
      profile.value = view
      photos.value = (picsRes.data ?? []).map(pic => pictureToPhoto(pic, undefined, viewerId))
      cache.value[uid] = {
        profile: view,
        photos: photos.value,
        fetchedAt: Date.now(),
      }
    }
    catch (err) {
      console.error('[profile] load failed', err)
      error.value = 'Profilo non trovato'
    }
    finally {
      pending.value = false
    }
  }

  return {
    profile,
    photos,
    isMe,
    pending,
    error,
    load,
  }
}
