import type { GpsFix } from '#shared/types/capture'
import { RULES } from '~/utils/rules'

export type GeoStatus = 'idle' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'low-accuracy'

export const useAppGeolocation = () => {
  const fix = useState<GpsFix | null>('geo:fix', () => null)
  const status = useState<GeoStatus>('geo:status', () => 'idle')
  const error = useState<string | null>('geo:error', () => null)
  const watchId = useState<number | null>('geo:watchId', () => null)

  function start(): Promise<void> {
    if (!import.meta.client)
      return Promise.resolve()
    if (!('geolocation' in navigator)) {
      status.value = 'unavailable'
      error.value = 'Geolocalizzazione non disponibile su questo dispositivo'
      return Promise.reject(new Error('unavailable'))
    }

    if (status.value === 'active' || status.value === 'low-accuracy') {
      return Promise.resolve()
    }

    status.value = 'requesting'
    error.value = null

    return new Promise<void>((resolve, reject) => {
      let resolved = false
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          fix.value = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: pos.timestamp,
          }
          status.value = pos.coords.accuracy > RULES.GPS_ACCURACY_THRESHOLD_M
            ? 'low-accuracy'
            : 'active'
          if (!resolved) {
            resolved = true
            resolve()
          }
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            status.value = 'denied'
            error.value = 'Permesso di localizzazione negato'
          }
          else if (err.code === err.POSITION_UNAVAILABLE) {
            status.value = 'unavailable'
            error.value = 'Posizione non disponibile'
          }
          else {
            status.value = 'unavailable'
            error.value = err.message || 'Errore di geolocalizzazione'
          }
          if (!resolved) {
            resolved = true
            reject(err)
          }
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 20000,
        },
      )
      watchId.value = id
    })
  }

  function stop() {
    if (watchId.value !== null && import.meta.client) {
      navigator.geolocation.clearWatch(watchId.value)
      watchId.value = null
    }
    if (status.value !== 'denied' && status.value !== 'unavailable') {
      status.value = 'idle'
    }
  }

  return { fix, status, error, start, stop }
}
