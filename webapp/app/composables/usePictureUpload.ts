import { AuthRequiredError } from '~/composables/useEngagement'
import { useApiClient } from '~/utils/api'

interface UploadResponse {
  status?: string
  url?: string
  picture?: string
}

/**
 * Picture upload to the API (Phase 5) — the asset bucket landed 2026-06-08.
 * Two steps: `POST /pictures/upload` (multipart `picture` → public S3 URL), then
 * `POST /pictures/create` (the picture record for a POI). Both are Bearer-scoped;
 * compression strips file EXIF, so the place coords are passed explicitly to create.
 */
export const usePictureUpload = () => {
  const { userId } = useAuth()
  const api = useApiClient()

  function requireUserId(): string {
    if (userId.value == null)
      throw new AuthRequiredError()
    return String(userId.value)
  }

  /** Upload a file → its public URL. `POST /pictures/upload` (multipart, field `picture`). */
  async function uploadFile(file: Blob): Promise<string> {
    requireUserId()
    const form = new FormData()
    form.append('picture', file, 'photo.jpg')
    const res = await api<UploadResponse>('/pictures/upload', { method: 'POST', body: form })
    const url = res.url ?? res.picture
    if (!url)
      throw new Error('upload-no-url')
    return url
  }

  /** Create the picture record for a POI. `POST /pictures/create`. */
  async function createPicture(input: {
    poiId: string
    url: string
    caption?: string
    exifLat?: number
    exifLng?: number
  }): Promise<void> {
    const user_id = requireUserId()
    await api('/pictures/create', {
      method: 'POST',
      body: {
        poi_id: input.poiId,
        picture: input.url,
        user_id,
        caption: input.caption || undefined,
        exif_lat: input.exifLat,
        exif_lng: input.exifLng,
      },
    })
  }

  return { uploadFile, createPicture }
}
