import type { CaptureSession, GpsFix } from '~/types/capture'
import type { Post } from '~/types/post'
import { compressImage } from '~/utils/blob'
import { distanceMeters } from '~/utils/haversine'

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
    session.value.caption = text.slice(0, 500)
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

  const pinIsWithinRadius = computed(() => pinDistanceFromOrigin.value <= 30)

  async function publish(): Promise<Post> {
    if (!canPublish.value)
      throw new Error('cannot-publish')
    const places = usePlaces()
    const posts = usePosts()
    const place = places.getById(session.value.selectedPlaceId!)
    const current = session.value.currentCoords!

    const triggeredUnlock
      = place?.schedaType === 'unlockable'
        && distanceMeters(current, place.coords) <= 20

    const compressed = await compressImage(session.value.photoBlob!)

    const post: Post = {
      id: crypto.randomUUID(),
      placeId: session.value.selectedPlaceId!,
      coords: current,
      caption: session.value.caption,
      privacy: session.value.privacy,
      createdAt: new Date().toISOString(),
      triggeredUnlock,
    }

    await posts.add(post, compressed)
    reset()
    return post
  }

  return {
    session,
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
