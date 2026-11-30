import type { ApiFolder, ApiPicture, ApiPoi } from '#shared/types/api'
import type { Collection } from '#shared/types/collection'
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { folderToCollection, pictureToPhoto, poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'

// GET /users/my/bookmarks returns the split-list model (not mixed collections):
// { pois, pictures, folders }. There's no /users/folders list endpoint — folders
// arrive here too. The spec's Mappe / Itinerari have no API yet, so SCR-13 shows
// Luoghi (pois) · Foto (pictures) · Cartelle (folders, name-only for now).
interface MyBookmarks {
  pois?: ApiPoi[]
  pictures?: ApiPicture[]
  folders?: ApiFolder[]
}

export const useSaved = () => {
  const { userId, isLoggedIn } = useAuth()

  const places = useState<Place[]>('saved:places', () => [])
  const photos = useState<Photo[]>('saved:photos', () => [])
  const folders = useState<Collection[]>('saved:folders', () => [])
  const loaded = useState<boolean>('saved:loaded', () => false)
  const pending = useState<boolean>('saved:pending', () => false)
  const error = useState<string | null>('saved:error', () => null)

  async function load() {
    if (!isLoggedIn.value)
      return
    pending.value = true
    error.value = null
    try {
      const res = await useApiClient()<MyBookmarks>('/users/my/bookmarks')
      const viewerId = userId.value ?? undefined
      places.value = (res.pois ?? []).map(poiToPlace)
      photos.value = (res.pictures ?? []).map(p => pictureToPhoto(p, undefined, viewerId))
      folders.value = (res.folders ?? []).map(f => folderToCollection(f))
      loaded.value = true
    }
    catch (err) {
      console.error('[saved] load failed', err)
      error.value = 'Errore nel caricamento dei salvati'
    }
    finally {
      pending.value = false
    }
  }

  return {
    places,
    photos,
    folders,
    loaded,
    pending,
    error,
    load,
  }
}
