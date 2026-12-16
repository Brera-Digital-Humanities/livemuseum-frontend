import type { MaybeRefOrGetter } from 'vue'
import type { ApiPicture } from '#shared/types/api'
import type { Photo } from '#shared/types/photo'
import { pictureToPhoto } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'
import { placeApiKey } from '~/utils/placeUrl'

const GALLERY_PAGE_SIZE = 30

interface PaginatedPictures {
  data: ApiPicture[]
  meta?: { total?: number, has_more?: boolean }
}

/**
 * Per-POI photo gallery (SCR-05) — `GET /pois/{slug}/pictures` (2026-06-05 update,
 * NOTES #5b). Server-sorted (`top` | `recent`) + paginated; replaces the
 * inline-sample stopgap from `pois/{slug}/view`. `total` comes from `meta` because
 * the POI's `num_pictures` counter is unreliable (seen 18 vs an actual 2 rows).
 */
export const usePlacePhotos = (
  slug: MaybeRefOrGetter<string>,
  coords?: MaybeRefOrGetter<{ lat: number, lng: number } | null | undefined>,
  placeId?: MaybeRefOrGetter<string | undefined>,
) => {
  const { userId } = useAuth()

  const photos = ref<Photo[]>([])
  const sort = ref<'top' | 'recent' | 'mine'>('top')
  const total = ref(0)
  const hasMore = ref(false)
  const pending = ref(false)
  const error = ref<string | null>(null)
  const page = ref(1)

  async function fetchPage(reset: boolean) {
    const s = toValue(slug)
    if (!s)
      return
    pending.value = true
    error.value = null
    try {
      const fallback = toValue(coords) ?? undefined
      const viewerId = userId.value ?? undefined
      // "Mine" = the current user's photos at this place — GET /users/my/pictures
      // ?poi_id={id} (auth, server-filtered, no pagination). Leave `total` as the
      // place total (set by top/recent) so the header keeps showing all photos.
      if (sort.value === 'mine') {
        const pid = toValue(placeId)
        if (!userId.value || !pid) {
          photos.value = []
          hasMore.value = false
          return
        }
        const res = await useApiClient()<PaginatedPictures>('/users/my/pictures', {
          query: { poi_id: pid },
        })
        photos.value = (res.data ?? []).map(pic => pictureToPhoto(pic, fallback, viewerId))
        hasMore.value = false
        return
      }
      const res = await useApiClient()<PaginatedPictures>(`/pois/${placeApiKey(s)}/pictures`, {
        query: { sort: sort.value, page: page.value, per_page: GALLERY_PAGE_SIZE },
      })
      const mapped = (res.data ?? []).map(pic => pictureToPhoto(pic, fallback, viewerId))
      photos.value = reset
        ? mapped
        : [
            ...photos.value,
            ...mapped,
          ]
      total.value = res.meta?.total ?? photos.value.length
      hasMore.value = res.meta?.has_more ?? false
    }
    catch (err) {
      console.error('[place-photos] load failed', err)
      error.value = 'Impossibile caricare le foto'
    }
    finally {
      pending.value = false
    }
  }

  async function load() {
    page.value = 1
    await fetchPage(true)
  }

  async function loadMore() {
    if (pending.value || !hasMore.value)
      return
    page.value += 1
    await fetchPage(false)
  }

  async function setSort(s: 'top' | 'recent' | 'mine') {
    if (s === sort.value)
      return
    sort.value = s
    await load()
  }

  return {
    photos,
    sort,
    total,
    hasMore,
    pending,
    error,
    load,
    loadMore,
    setSort,
  }
}
