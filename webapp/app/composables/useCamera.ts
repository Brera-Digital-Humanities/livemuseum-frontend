import { captureVideoFrame } from '~/utils/blob'

// ImageCapture (Chrome/Android) isn't in TypeScript's DOM lib yet.
interface ImageCaptureLike {
  takePhoto: () => Promise<Blob>
}
type ImageCaptureCtor = new (track: MediaStreamTrack) => ImageCaptureLike

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ])
}

export type CamStatus = 'idle' | 'starting' | 'active' | 'denied' | 'unavailable'

export const useCamera = () => {
  const videoRef = ref<HTMLVideoElement | null>(null)
  const status = ref<CamStatus>('idle')
  const facingMode = ref<'environment' | 'user'>('environment')
  const error = ref<string | null>(null)
  const stream = ref<MediaStream | null>(null)

  async function start(): Promise<void> {
    if (!('mediaDevices' in navigator) || !navigator.mediaDevices.getUserMedia) {
      status.value = 'unavailable'
      error.value = 'Fotocamera non disponibile'
      throw new Error('unavailable')
    }
    if (status.value === 'active')
      return
    status.value = 'starting'
    error.value = null
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        // Without a size the browser opens the camera at 640×480, and the
        // photo is a frame of that stream. Ask for the largest it can do
        // (`ideal`, so phones that can't still get their best mode); 4:3 is
        // the camera sensor's own shape.
        video: {
          facingMode: { ideal: facingMode.value },
          width: { ideal: 4096 },
          height: { ideal: 3072 },
        },
        audio: false,
      })
      stream.value = s
      await attachStream()
      status.value = 'active'
    }
    catch (err: unknown) {
      const e = err as DOMException
      if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') {
        status.value = 'denied'
        error.value = 'Permesso fotocamera negato'
      }
      else if (e?.name === 'NotFoundError' || e?.name === 'OverconstrainedError') {
        status.value = 'unavailable'
        error.value = 'Nessuna fotocamera trovata'
      }
      else {
        status.value = 'unavailable'
        error.value = e?.message || 'Errore fotocamera'
      }
      throw err
    }
  }

  async function attachStream() {
    const tries = 10
    for (let i = 0; i < tries; i++) {
      if (videoRef.value) {
        videoRef.value.srcObject = stream.value
        videoRef.value.setAttribute('playsinline', 'true')
        videoRef.value.muted = true
        try {
          await videoRef.value.play()
        }
        catch {}
        return
      }
      await new Promise(r => setTimeout(r, 50))
    }
  }

  function stop() {
    stream.value?.getTracks().forEach(t => t.stop())
    stream.value = null
    if (videoRef.value)
      videoRef.value.srcObject = null
    if (status.value !== 'denied' && status.value !== 'unavailable') {
      status.value = 'idle'
    }
  }

  async function flip() {
    facingMode.value = facingMode.value === 'environment'
      ? 'user'
      : 'environment'
    stop()
    await start()
  }

  async function capture(): Promise<Blob> {
    if (!videoRef.value || status.value !== 'active') {
      throw new Error('camera-not-active')
    }
    // Where the browser supports it (Chrome on Android), take a real still
    // photo: full sensor resolution, with the camera's own focus/exposure
    // processing. Otherwise (Safari, Firefox) grab the current video frame.
    const track = stream.value?.getVideoTracks()[0]
    const ImageCapture = (globalThis as { ImageCapture?: ImageCaptureCtor }).ImageCapture
    if (track && ImageCapture) {
      try {
        const photo = await withTimeout(new ImageCapture(track).takePhoto(), 5000)
        if (photo.size > 0)
          return photo
      }
      catch (err) {
        console.warn('[camera] takePhoto failed, using a video frame', err)
      }
    }
    return captureVideoFrame(videoRef.value)
  }

  watch(videoRef, () => {
    if (stream.value)
      void attachStream()
  })

  onBeforeUnmount(() => stop())

  return {
    videoRef,
    status,
    facingMode,
    error,
    start,
    stop,
    flip,
    capture,
  }
}
