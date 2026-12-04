import type { ApiEnvelope, ApiPoi } from '#shared/types/api'
import type { Place } from '#shared/types/place'
import type { RawMockPlace } from '~/utils/adapters'
import { mockToPlace, poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'
import { RULES } from '~/utils/rules'

export const usePlaces = () => {
  const places = useState<Place[]>('places:list', () => [])
  const loaded = useState<boolean>('places:loaded', () => false)
  const loading = useState<boolean>('places:loading', () => false)
  // True while the fast nearby lookup for the current capture point runs.
  const nearbyLoading = useState<boolean>('places:nearbyLoading', () => false)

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
  //
  // Two sources: our /api/nearby answers in well under a second from the cached
  // pin index, but that index refreshes daily — so the API's own /pois/list
  // (~25-30s on staging) still runs in the background and merges in anything
  // newer (e.g. a place proposed today). `nearbyLoading` tracks the fast one.
  async function loadNearby(coords: { lat: number, lng: number }) {
    if (!apiEnabled.value) {
      await load()
      return
    }
    const query = { lat: coords.lat, lng: coords.lng }
    void useApiClient()<ApiEnvelope<ApiPoi[]>>('/pois/list', { query })
      .then(res => upsert((res.data ?? []).map(poiToPlace)))
      .catch(err => console.error('[places] pois/list failed', err))

    nearbyLoading.value = true
    try {
      const res = await $fetch<ApiEnvelope<ApiPoi[]>>('/api/nearby', {
        query: { ...query, radius: RULES.NEARBY_FALLBACK_RADIUS_M, limit: 30 },
        timeout: 20000,
      })
      upsert((res.data ?? []).map(poiToPlace))
      loaded.value = true
    }
    catch (err) {
      console.error('[places] nearby failed', err)
    }
    finally {
      nearbyLoading.value = false
    }
  }

  function getById(id: string): Place | null {
    return places.value.find(p => p.id === id) ?? null
  }

  return {
    places,
    loaded,
    loading,
    nearbyLoading,
    apiEnabled,
    load,
    loadNearby,
    getById,
  }
}
