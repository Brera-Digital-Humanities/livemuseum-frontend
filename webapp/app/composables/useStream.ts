import type { ApiEnvelope, ApiPicture, ApiPoi } from '#shared/types/api'
import type { FeedItem } from '#shared/types/stream'
import { pictureToFeedItem, placeToFeedItem, poiToPlace } from '~/utils/adapters'
import { poisApiKeyHeader, useApiClient } from '~/utils/api'
import { distanceMeters } from '~/utils/haversine'
import { RULES } from '~/utils/rules'

const HIGHLIGHT_SAMPLE = 30
// One page to sample highlights from. Must stay paginated: an unpaginated
// /pois/all streams ~150k records and stalls the whole feed (it's awaited in a
// Promise.all), even though the error is caught.
const HIGHLIGHT_POOL = 100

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
  // True while the slow background /pois/all highlights load (geo OFF). Kept
  // separate from `loading` so the instant pictures/list feed paints first and
  // this only drives a non-blocking "loading more" footer.
  const loadingHighlights = useState<boolean>('stream:loadingHighlights', () => false)
  const initialized = useState<boolean>('stream:init', () => false)
  // Bumped on each refresh so a slow background highlight fetch from a previous
  // refresh can't append into a newer pool.
  const epoch = useState<number>('stream:epoch', () => 0)

  function revealNext() {
    const next = pool.value.slice(cursor.value, cursor.value + RULES.STREAM_PAGE_SIZE)
    items.value = [
      ...items.value,
      ...next,
    ]
    cursor.value += next.length
    done.value = cursor.value >= pool.value.length
  }

  // Fold late-arriving items (editorial highlights) into the existing pool.
  function appendToPool(extra: FeedItem[]) {
    if (!extra.length)
      return
    // If the user had already reached the end of the pool (empty feed, or
    // scrolled through it), the scroll observer won't re-fire — reveal a page
    // now. Otherwise leave them for infinite scroll, like the rest of the pool.
    const wasExhausted = done.value || !items.value.length
    pool.value = [
      ...pool.value,
      ...extra,
    ]
    if (wasExhausted)
      revealNext()
    else
      done.value = cursor.value >= pool.value.length
  }

  // geo OFF · recent photo activity. Fast (pictures/list ~90ms), so it gates
  // first paint. Editorial highlights load separately — see refresh().
  async function fetchActivity(): Promise<FeedItem[]> {
    const api = useApiClient()
    return api<ApiEnvelope<ApiPicture[]>>('/pictures/list')
      .then(r => (r.data ?? []).map(pictureToFeedItem))
      .catch(() => [] as FeedItem[])
  }

  // Editorial place highlights from /pois/all. That endpoint is ~21s ttfb on
  // staging regardless of page size, so it must NOT block the feed — it's folded
  // into the pool once it resolves (see refresh()).
  async function fetchHighlights(): Promise<FeedItem[]> {
    const api = useApiClient()
    return api<ApiEnvelope<ApiPoi[]>>('/pois/all', {
      headers: poisApiKeyHeader(),
      query: { page: 1, per_page: HIGHLIGHT_POOL },
    })
      .then(r => shuffle(r.data ?? []).slice(0, HIGHLIGHT_SAMPLE).map((poi) => {
        const place = poiToPlace(poi)
        const item = placeToFeedItem(place)
        if (place.schedaType === 'livemuseum')
          item.triggerEvent = { kind: 'editorial_highlight' }
        return item
      }))
      .catch(() => [] as FeedItem[])
  }

  // geo ON · strictly local stream within the selected radius.
  async function fetchNearby(): Promise<FeedItem[]> {
    const fix = useAppGeolocation().fix.value
    if (!fix)
      return []
    const api = useApiClient()
    const res = await api<ApiEnvelope<ApiPoi[]>>('/pois/list', {
      query: { lat: fix.lat, lng: fix.lng },
      timeout: 12000, // pois/list?lat&lng is slow on staging — bound the wait
    }).catch(() => ({ data: [] as ApiPoi[] }))
    return (res.data ?? [])
      .map((poi) => {
        const place = poiToPlace(poi)
        const d = distanceMeters(fix, place.coordinates)
        return {
          ...placeToFeedItem(place),
          distanceM: d,
        }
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
    return geoEnabled.value
      ? fetchNearby()
      : fetchActivity()
  }

  async function refresh() {
    if (loading.value)
      return
    const myEpoch = epoch.value + 1
    epoch.value = myEpoch
    loading.value = true
    error.value = null
    loadingHighlights.value = false
    // Clear immediately so a slow fetch (geo-on pois/list) shows the loading state
    // right away instead of leaving the previous list on screen for "ages".
    items.value = []
    cursor.value = 0
    try {
      pool.value = await fetchPool()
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
    // geo OFF + API mode: pull editorial highlights in the background so the
    // slow /pois/all call never delays first paint. Drop them if a newer
    // refresh has started since (epoch changed).
    if (apiEnabled.value && !geoEnabled.value && !error.value) {
      loadingHighlights.value = true
      void fetchHighlights()
        .then((hl) => {
          if (epoch.value === myEpoch)
            appendToPool(hl)
        })
        .finally(() => {
          // Only clear if a newer refresh hasn't taken over the indicator.
          if (epoch.value === myEpoch)
            loadingHighlights.value = false
        })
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
    loadingHighlights,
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
