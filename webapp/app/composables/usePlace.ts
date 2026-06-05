import type { MaybeRefOrGetter } from 'vue'
import type { ApiPoi } from '#shared/types/api'
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { apiCommentToComment, pictureToPhoto, poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'

// SCR-02/03/04/05 data source. pois/{slug}/view returns the place plus its
// pictures[] and comments inline, so one call hydrates the whole place page.
export const usePlace = (slug: MaybeRefOrGetter<string>) => {
  const config = useRuntimeConfig()
  const apiEnabled = computed(() => !!config.public.apiBase)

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
        const poi = await api<ApiPoi>(`/pois/${s}/view`)
        const p = poiToPlace(poi)
        // Seed the viewer's saved-state from the inline bookmark list so the
        // "Salva" toggle starts in the right position (only meaningful logged in).
        if (userId.value != null)
          p.viewer = { bookmarked: !!poi.bookmarks?.users?.some(u => u.id === userId.value) }
        place.value = p
        const coords = place.value.coordinates
        photos.value = (poi.pictures ?? []).map(p => pictureToPhoto(p, coords))
        // Place-level comments: parent + 1 level of replies (flattened with parentId).
        comments.value = (poi.comments?.comments ?? []).flatMap((c) => {
          const replies = (c.comments ?? []).map(r => apiCommentToComment(r, String(c.id)))
          return [apiCommentToComment(c), ...replies]
        })
      }
      else {
        const places = usePlaces()
        await places.load()
        place.value = places.places.value.find(p => p.slug === s) ?? null
        photos.value = []
        comments.value = []
        if (!place.value)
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

  const schedaType = computed(() => place.value?.schedaType ?? null)

  return { place, photos, comments, schedaType, pending, error, load }
}
