import type { ApiEnvelope, ApiPoi } from '#shared/types/api'
import type { Place } from '#shared/types/place'
import type { RawMockPlace } from '~/utils/adapters'
import { mockToPlace, poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'

export const usePlaces = () => {
  const places = useState<Place[]>('places:list', () => [])
  const loaded = useState<boolean>('places:loaded', () => false)
  const loading = useState<boolean>('places:loading', () => false)

  const config = useRuntimeConfig()
  const apiEnabled = computed(() => !!config.public.apiBase)

  function upsert(incoming: Place[]) {
    const byId = new Map(places.value.map(p => [p.id, p]))
    for (const p of incoming)
      byId.set(p.id, p)
    places.value = [
      ...byId.values(),
    ]
  }

  async function loadMock() {
    const raw = await $fetch<RawMockPlace[]>('/data/mock-places.json')
    places.value = raw.map(mockToPlace)
  }

  // Eager load. Mock mode fills the whole pool; API mode defers to per-coords
  // loadNearby (pois/list needs a position), but still marks ready so the UI
  // doesn't hang on a global "loading places" gate.
  async function load() {
    if (loaded.value || loading.value)
      return
    loading.value = true
    try {
      if (!apiEnabled.value)
        await loadMock()
      loaded.value = true
    }
    catch (err) {
      console.error('[places] load failed', err)
    }
    finally {
      loading.value = false
    }
  }

  // Fetch POIs near a point and merge them into the pool. In mock mode this is
  // a no-op beyond ensuring the eager load ran.
  async function loadNearby(coords: { lat: number, lng: number }) {
    if (!apiEnabled.value) {
      await load()
      return
    }
    try {
      const api = useApiClient()
      const res = await api<ApiEnvelope<ApiPoi[]>>('/pois/list', {
        query: { lat: coords.lat, lng: coords.lng },
      })
      upsert((res.data ?? []).map(poiToPlace))
      loaded.value = true
    }
    catch (err) {
      console.error('[places] loadNearby failed', err)
    }
  }

  function getById(id: string): Place | null {
    return places.value.find(p => p.id === id) ?? null
  }

  return {
    places,
    loaded,
    loading,
    apiEnabled,
    load,
    loadNearby,
    getById,
  }
}
