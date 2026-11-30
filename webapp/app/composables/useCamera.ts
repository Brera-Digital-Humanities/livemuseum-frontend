import { captureVideoFrame } from '~/utils/blob'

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
        video: {
          facingMode: { ideal: facingMode.value },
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
    return captureVideoFrame(videoRef.value, 0.85)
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
