import type { ApiEnvelope, ApiPicture, ApiPoi } from '#shared/types/api'
import type { FeedItem } from '#shared/types/stream'
import { pictureToFeedItem, placeToFeedItem, poiToPlace } from '~/utils/adapters'
import { poisApiKeyHeader, useApiClient } from '~/utils/api'
import { distanceMeters } from '~/utils/haversine'
import { RULES } from '~/utils/rules'

const HIGHLIGHT_SAMPLE = 30

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

// Reverse-chronological feed (SCR-01). No algorithmic ranking (invariant §1.4).
// Pagination is client-side over the fetched pool — swap for server paging once
// pictures/list supports it.
export const useStream = () => {
  const config = useRuntimeConfig()
  const apiEnabled = computed(() => !!config.public.apiBase)

  const geoEnabled = useState<boolean>('stream:geo', () => false)
  const radius = useState<number>('stream:radius', () => 2000)

  const pool = useState<FeedItem[]>('stream:pool', () => [])
  const items = useState<FeedItem[]>('stream:items', () => [])
  const cursor = useState<number>('stream:cursor', () => 0)
  const loading = useState<boolean>('stream:loading', () => false)
  const done = useState<boolean>('stream:done', () => false)
  const error = useState<string | null>('stream:error', () => null)
  const initialized = useState<boolean>('stream:init', () => false)

  function revealNext() {
    const next = pool.value.slice(cursor.value, cursor.value + RULES.STREAM_PAGE_SIZE)
    items.value = [...items.value, ...next]
    cursor.value += next.length
    done.value = cursor.value >= pool.value.length
  }

  // geo OFF · mix recent photo activity with editorial place highlights.
  // The two sources are independent — fetch them in parallel.
  async function fetchDefault(): Promise<FeedItem[]> {
    const api = useApiClient()
    const [activity, highlights] = await Promise.all([
      api<ApiEnvelope<ApiPicture[]>>('/pictures/list')
        .then(r => (r.data ?? []).map(pictureToFeedItem))
        .catch(() => [] as FeedItem[]),
      api<ApiEnvelope<ApiPoi[]>>('/pois/all', { headers: poisApiKeyHeader() })
        .then(r => shuffle(r.data ?? []).slice(0, HIGHLIGHT_SAMPLE).map((poi) => {
          const place = poiToPlace(poi)
          const item = placeToFeedItem(place)
          if (place.schedaType === 'livemuseum')
            item.triggerEvent = { kind: 'editorial_highlight' }
          return item
        }))
        .catch(() => [] as FeedItem[]),
    ])
    return [...activity, ...highlights]
  }

  // geo ON · strictly local stream within the selected radius.
  async function fetchNearby(): Promise<FeedItem[]> {
    const fix = useAppGeolocation().fix.value
    if (!fix)
      return []
    const api = useApiClient()
    const res = await api<ApiEnvelope<ApiPoi[]>>('/pois/list', {
      query: { lat: fix.lat, lng: fix.lng },
    }).catch(() => ({ data: [] as ApiPoi[] }))
    return (res.data ?? [])
      .map((poi) => {
        const place = poiToPlace(poi)
        const d = distanceMeters(fix, place.coordinates)
        return { ...placeToFeedItem(place), distanceM: d }
      })
      .filter(item => (item.distanceM ?? Infinity) <= radius.value)
      .sort((a, b) => (a.distanceM ?? 0) - (b.distanceM ?? 0))
  }

  async function fetchPool(): Promise<FeedItem[]> {
    if (!apiEnabled.value) {
      const places = usePlaces()
      await places.load()
      return places.places.value.map(placeToFeedItem)
    }
    return geoEnabled.value ? fetchNearby() : fetchDefault()
  }

  async function refresh() {
    if (loading.value)
      return
    loading.value = true
    error.value = null
    try {
      pool.value = await fetchPool()
      items.value = []
      cursor.value = 0
      done.value = false
      revealNext()
      initialized.value = true
    }
    catch (err) {
      console.error('[stream] refresh failed', err)
      error.value = 'Errore nel caricamento dello stream'
    }
    finally {
      loading.value = false
    }
  }

  function loadMore() {
    if (loading.value || done.value)
      return
    revealNext()
  }

  async function ensureLoaded() {
    if (!initialized.value && !loading.value)
      await refresh()
  }

  return {
    items,
    loading,
    done,
    error,
    geoEnabled,
    radius,
    initialized,
    refresh,
    loadMore,
    ensureLoaded,
  }
}
