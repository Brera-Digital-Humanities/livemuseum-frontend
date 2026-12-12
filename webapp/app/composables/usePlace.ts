import type { MaybeRefOrGetter } from 'vue'
import type { ApiPoi } from '#shared/types/api'
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { flattenComments, pictureToPhoto, poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'

// New links pass the POI id. Existing slug links use the same API endpoint.
export const usePlace = (identifier: MaybeRefOrGetter<string>) => {
  const config = useRuntimeConfig()
  const apiEnabled = computed(() => !!config.public.apiBase)

  // Session cache of resolved places by ID, so pages that only need the place
  // header (e.g. the gallery) can skip re-fetching the full view payload.
  const cache = useState<Record<string, Place>>('place:cache', () => ({}))

  const place = ref<Place | null>(null)
  const photos = ref<Photo[]>([])
  const comments = ref<Comment[]>([])
  const pending = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    const key = toValue(identifier)
    if (!key)
      return
    pending.value = true
    error.value = null
    try {
      if (apiEnabled.value) {
        const api = useApiClient()
        const { userId } = useAuth()
        const poi = await api<ApiPoi>(`/pois/${encodeURIComponent(key)}/view`)
        const p = poiToPlace(poi)
        // Seed the viewer's saved-state from the inline bookmark list so the
        // "Salva" toggle starts in the right position (only meaningful logged in).
        if (userId.value != null)
          p.viewer = { bookmarked: !!poi.bookmarks?.users?.some(u => u.id === userId.value) }
        place.value = p
        cache.value[p.id] = p
        const coords = place.value.coordinates
        const viewerId = userId.value ?? undefined
        photos.value = (poi.pictures ?? []).map(pic => pictureToPhoto(pic, coords, viewerId))
        // Place-level comments: parent + 1 level of replies (flattened with parentId).
        comments.value = flattenComments(poi.comments?.comments ?? [], viewerId)
      }
      else {
        const places = usePlaces()
        await places.load()
        place.value = places.getById(key) ?? places.places.value.find(p => p.slug === key) ?? null
        photos.value = []
        comments.value = []
        if (place.value)
          cache.value[place.value.id] = place.value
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
  // cache when available, avoiding a second detail request.
  async function loadHeader() {
    const key = toValue(identifier)
    if (!key)
      return
    const cached = Object.hasOwn(cache.value, key)
      ? cache.value[key]
      : undefined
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
