import type { CaptureSession, GpsFix } from '#shared/types/capture'
import { compressImage } from '~/utils/blob'
import { distanceMeters } from '~/utils/haversine'
import { RULES } from '~/utils/rules'

/** Snapshot of the last successful publish, consumed by /capture/success. */
export interface PublishedCapture {
  placeId: string
  placeName: string | null
  isFirstPhoto: boolean
  photoBlob: Blob
}

function emptySession(): CaptureSession {
  return {
    source: 'camera',
    photoBlob: null,
    originalCoords: null,
    currentCoords: null,
    selectedPlaceId: null,
    caption: '',
    privacy: 'public',
  }
}

export const useCaptureSession = () => {
  const session = useState<CaptureSession>('capture:session', () => emptySession())
  const lastPublished = useState<PublishedCapture | null>('capture:lastPublished', () => null)

  function initFromCamera(blob: Blob, fix: GpsFix) {
    session.value = {
      ...emptySession(),
      source: 'camera',
      photoBlob: blob,
      originalCoords: fix,
      currentCoords: { lat: fix.lat, lng: fix.lng },
    }
  }

  function initFromUpload(blob: Blob, gps: GpsFix) {
    session.value = {
      ...emptySession(),
      source: 'upload',
      photoBlob: blob,
      originalCoords: gps,
      currentCoords: { lat: gps.lat, lng: gps.lng },
    }
  }

  function updatePinPosition(coords: { lat: number, lng: number }) {
    session.value.currentCoords = coords
  }

  function selectPlace(id: string | null) {
    session.value.selectedPlaceId = id
  }

  function setCaption(text: string) {
    session.value.caption = text.slice(0, RULES.CAPTION_MAX_CHARS)
  }

  function setPrivacy(p: 'public' | 'private') {
    session.value.privacy = p
  }

  function reset() {
    session.value = emptySession()
  }

  const canPublish = computed(() =>
    !!session.value.photoBlob
    && !!session.value.originalCoords
    && !!session.value.currentCoords
    && !!session.value.selectedPlaceId,
  )

  const pinDistanceFromOrigin = computed(() => {
    const o = session.value.originalCoords
    const c = session.value.currentCoords
    if (!o || !c)
      return 0
    return distanceMeters(o, c)
  })

  const pinIsWithinRadius = computed(() => pinDistanceFromOrigin.value <= RULES.PIN_DRAG_MAX_M)

  async function publish(): Promise<void> {
    if (!canPublish.value)
      throw new Error('cannot-publish')
    const places = usePlaces()
    const { uploadFile, createPicture } = usePictureUpload()
    const place = places.getById(session.value.selectedPlaceId!)
    const current = session.value.currentCoords!

    const isFirstPhoto
      = place?.schedaType === 'unlockable'
        && distanceMeters(current, place.coordinates) <= RULES.UNLOCK_RADIUS_M

    const compressed = await compressImage(session.value.photoBlob!)

    // Real upload (asset → URL → picture record). Throws AuthRequiredError when
    // logged out so the confirm page can redirect to login (session is preserved).
    const url = await uploadFile(compressed)
    await createPicture({
      poiId: session.value.selectedPlaceId!,
      url,
      caption: session.value.caption,
      exifLat: current.lat,
      exifLng: current.lng,
    })

    // The API is the source of truth; this snapshot only feeds the success screen.
    lastPublished.value = {
      placeId: session.value.selectedPlaceId!,
      placeName: place?.name ?? null,
      isFirstPhoto,
      photoBlob: compressed,
    }
    reset()
  }

  return {
    session,
    lastPublished,
    canPublish,
    pinDistanceFromOrigin,
    pinIsWithinRadius,
    initFromCamera,
    initFromUpload,
    updatePinPosition,
    selectPlace,
    setCaption,
    setPrivacy,
    reset,
    publish,
  }
}
