import type { MaybeRefOrGetter } from 'vue'
import type { ApiPicture, ApiPoi } from '#shared/types/api'
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { flattenComments, pictureToPhoto, poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'

// slug → id for every place the app has shown (cards register theirs). The API
// accepts both in pois/{x}/view, but a slug lookup can take ~40s on staging
// (no index) while an id lookup takes ~0.3s — so prefer the id when known.
export function rememberPlaceId(slug: string, id: string) {
  if (slug && id)
    useState<Record<string, string>>('place:ids', () => ({})).value[slug] = id
}

// Photos for the place page's gallery preview. The view inlines only a sample
// of the pictures (2 on staging), so the best-liked ones come from
// pois/{x}/pictures. Kept small: each record is ~20 KB (it nests likes,
// comments, bookmarks and the author's badges) and each thumb is the full
// photo; the preview links to the gallery, which pages through the rest.
export const PREVIEW_PHOTOS_MAX = 12

interface PicturesPage {
  data?: ApiPicture[]
  meta?: { total?: number }
}

// SCR-02/03/04/05 data source. pois/{slug}/view returns the place plus a sample
// of its pictures and its comments inline; the full photo list follows from
// pois/{x}/pictures, fetched in parallel.
export const usePlace = (slug: MaybeRefOrGetter<string>) => {
  const config = useRuntimeConfig()
  const apiEnabled = computed(() => !!config.public.apiBase)

  // Session cache of resolved places by slug, so pages that only need the place
  // header (e.g. the gallery) can skip re-fetching the full view payload.
  const cache = useState<Record<string, Place>>('place:cache', () => ({}))
  const ids = useState<Record<string, string>>('place:ids', () => ({}))

  const place = ref<Place | null>(null)
  const photos = ref<Photo[]>([])
  const comments = ref<Comment[]>([])
  const pending = ref(false)
  const error = ref<string | null>(null)

  // Bumped on every load, so a late photo list for a previous place is dropped.
  let loadSeq = 0

  async function load() {
    const seq = ++loadSeq
    const s = toValue(slug)
    if (!s)
      return
    pending.value = true
    error.value = null
    try {
      if (apiEnabled.value) {
        const api = useApiClient()
        const { userId } = useAuth()
        const key = ids.value[s] ?? s
        const allPictures = api<PicturesPage>(`/pois/${key}/pictures`, {
          query: { sort: 'top', per_page: PREVIEW_PHOTOS_MAX },
        }).catch((err) => {
          console.error('[place] pictures failed', err)
          return null
        })
        const poi = await api<ApiPoi>(`/pois/${key}/view`)
        const p = poiToPlace(poi)
        // Seed the viewer's saved-state from the inline bookmark list so the
        // "Salva" toggle starts in the right position (only meaningful logged in).
        if (userId.value != null)
          p.viewer = { bookmarked: !!poi.bookmarks?.users?.some(u => u.id === userId.value) }
        place.value = p
        cache.value[s] = p
        const coords = place.value.coordinates
        const viewerId = userId.value ?? undefined
        photos.value = (poi.pictures ?? []).map(pic => pictureToPhoto(pic, coords, viewerId))
        // Swap in the full list once it's there (the page renders meanwhile).
        void allPictures.then((res) => {
          if (!res?.data || seq !== loadSeq || !place.value)
            return
          photos.value = res.data.map(pic => pictureToPhoto(pic, coords, viewerId))
          // num_pictures is unreliable (seen 25 for 2 photos): trust the list.
          const total = res.meta?.total ?? res.data.length
          if (place.value.stats)
            place.value.stats = { ...place.value.stats, photos: total }
          cache.value[s] = place.value
        })
        // Place-level comments: parent + 1 level of replies (flattened with parentId).
        comments.value = flattenComments(poi.comments?.comments ?? [], viewerId)
      }
      else {
        const places = usePlaces()
        await places.load()
        place.value = places.places.value.find(p => p.slug === s) ?? null
        photos.value = []
        comments.value = []
        if (place.value)
          cache.value[s] = place.value
        else
          error.value = 'Luogo non trovato'
      }
    }
    catch (err) {
      console.error('[place] load failed', err)
      error.value = 'Luogo non trovato'
    }
    finally {
      pending.value = false
    }
  }

  // Header-only consumers (name / id / coordinates): serve from the session
  // cache when available, avoiding a second full `pois/{slug}/view` fetch.
  async function loadHeader() {
    const s = toValue(slug)
    if (!s)
      return
    const cached = cache.value[s]
    if (cached) {
      place.value = cached
      return
    }
    await load()
  }

  const schedaType = computed(() => place.value?.schedaType ?? null)

  return {
    place,
    photos,
    comments,
    schedaType,
    pending,
    error,
    load,
    loadHeader,
  }
}
