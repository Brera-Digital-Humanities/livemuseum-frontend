import type { MaybeRefOrGetter } from 'vue'
import type { ApiPoi } from '#shared/types/api'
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

// SCR-02/03/04/05 data source. pois/{slug}/view returns the place plus its
// pictures[] and comments inline, so one call hydrates the whole place page.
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

  async function load() {
    const s = toValue(slug)
    if (!s)
      return
    pending.value = true
    error.value = null
    try {
      if (apiEnabled.value) {
        const api = useApiClient()
        const { userId } = useAuth()
        const poi = await api<ApiPoi>(`/pois/${ids.value[s] ?? s}/view`)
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
