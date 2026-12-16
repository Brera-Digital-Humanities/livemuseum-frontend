import type { MaybeRefOrGetter } from 'vue'
import type { ApiPicture } from '#shared/types/api'
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import { flattenComments, pictureToPhoto } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'
import { placePath } from '~/utils/placeUrl'

/**
 * SCR-11 photo detail. `GET /pictures/{id}/view` returns the picture (bare, no
 * envelope) with its author, caption/exif, like/bookmark user lists, comment
 * thread and a `poi` join — one call hydrates the whole page.
 */
export const usePhoto = (id: MaybeRefOrGetter<string>) => {
  const { userId } = useAuth()

  const photo = ref<Photo | null>(null)
  const comments = ref<Comment[]>([])
  const placeHref = ref<string | null>(null)
  const placeName = ref<string | null>(null)
  const pending = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    const pid = toValue(id)
    if (!pid)
      return
    pending.value = true
    error.value = null
    try {
      // /view is bare on staging, but tolerate a { data } envelope defensively.
      const raw = await useApiClient()<ApiPicture & { data?: ApiPicture }>(`/pictures/${pid}/view`)
      const pic = raw.data ?? raw
      const viewerId = userId.value ?? undefined
      const coords = pic.poi
        ? { lat: pic.poi.lat, lng: pic.poi.lng }
        : undefined
      photo.value = pictureToPhoto(pic, coords, viewerId)
      comments.value = flattenComments(pic.comments?.comments ?? [], viewerId)
      // The place page URL (`/places/{id}-{slug}`): slugs alone aren't unique.
      placeHref.value = pic.poi?.slug
        ? placePath({ id: pic.poi.id ?? pic.poi_id, slug: pic.poi.slug })
        : null
      placeName.value = pic.poi?.title ?? null
    }
    catch (err) {
      console.error('[photo] load failed', err)
      error.value = 'Foto non trovata'
    }
    finally {
      pending.value = false
    }
  }

  return {
    photo,
    comments,
    placeHref,
    placeName,
    pending,
    error,
    load,
  }
}
