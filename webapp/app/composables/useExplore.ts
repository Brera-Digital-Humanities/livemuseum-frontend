import type { ApiEnvelope, ApiPoi } from '#shared/types/api'
import type { Place } from '#shared/types/place'
import { poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'
import { distanceMeters } from '~/utils/haversine'

export interface ExploreFilters {
  category: string | null // matches Place.category (Italian label)
  radius: number | null // metres; null = off
  openNow: boolean
  toUnlock: boolean // schedaType === 'unlockable'
  enhanced: boolean // schedaType === 'livemuseum'
}

export type ExploreSort = 'closest' | 'photos' | 'reviews' | 'visits' | 'recent' | 'unlock'

const WEEKDAYS = [
  'sun',
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
]

// Single-page size for search results. (Infinite-scroll pagination is a follow-up.)
const EXPLORE_PER_PAGE = 200
// Without a search term the list shows the places nearest to `center` (the map
// view it was opened from, or the user's position) — /api/nearby caps at 50.
const NEARBY_LIMIT = 50
const NEARBY_DEFAULT_RADIUS_M = 5000

function defaultFilters(): ExploreFilters {
  return {
    category: null,
    radius: null,
    openNow: false,
    toUnlock: false,
    enhanced: false,
  }
}

// "open now": the place has a weekday list + an "HH:MM-HH:MM" range, today is in
// the list, and the current time falls in the range.
function isOpenNow(place: Place, now = new Date()): boolean {
  const v = place.scheda?.visitInfo
  if (!v?.hours || !v.daysOpen?.length)
    return false
  if (!v.daysOpen.includes(WEEKDAYS[now.getDay()]!))
    return false
  const m = v.hours.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/)
  if (!m)
    return false
  const mins = now.getHours() * 60 + now.getMinutes()
  const start = Number(m[1]) * 60 + Number(m[2])
  const end = Number(m[3]) * 60 + Number(m[4])
  return mins >= start && mins <= end
}

export const useExplore = () => {
  const filters = useState<ExploreFilters>('explore:filters', defaultFilters)
  const places = useState<Place[]>('explore:places', () => [])
  const { categories, load: loadCategories } = useCategories()
  // Which dataset is in `places`: 'all' (paginated full list) or `q:<term>`
  // (search results). null = nothing loaded yet.
  const loadedKey = useState<string | null>('explore:loadedKey', () => null)
  const loading = useState<boolean>('explore:loading', () => false)
  const error = useState<string | null>('explore:error', () => null)
  const loaded = computed(() => loadedKey.value !== null)
  // Where the "nearby" list is centred; null → nothing to list until we know.
  const center = useState<{ lat: number, lng: number } | null>('explore:center', () => null)

  const geo = useAppGeolocation()
  const userCoords = computed(() => geo.fix.value)

  // Server-side filter query: `category` (Italian name_it) and `schedaType` are
  // real SQL filters on /pois/search|all (2026-06-05 update), so they run
  // server-side for full-dataset coverage rather than narrowing only the loaded
  // page. Radius + "open now" stay client-side (see `filtered`). The two
  // schedaType toggles collapse to the single param (unlockable wins if both).
  function serverFilterQuery(): Record<string, string> {
    const f = filters.value
    const schedaType = f.toUnlock
      ? 'unlockable'
      : f.enhanced ? 'livemuseum' : undefined
    return {
      ...(f.category
        ? { category: f.category }
        : {}),
      ...(schedaType
        ? { schedaType }
        : {}),
    }
  }

  // `q` (optional) routes to the text-search endpoint; otherwise the places
  // nearest to `center` (radius = the radius chip, else 5 km). Category and
  // schedaType are applied client-side for the nearby list (see `filtered`).
  async function load(opts?: { q?: string | null }) {
    const q = opts?.q?.trim() ?? ''
    const filterQuery = serverFilterQuery()
    const c = center.value
    if (!q && !c)
      return
    const radius = filters.value.radius ?? NEARBY_DEFAULT_RADIUS_M
    const key = q
      ? JSON.stringify({ q, ...filterQuery })
      : JSON.stringify({
          lat: c!.lat.toFixed(4),
          lng: c!.lng.toFixed(4),
          radius,
        })
    if (loading.value || (loadedKey.value === key && !error.value))
      return
    loading.value = true
    error.value = null
    try {
      // Search: 12s timeout — pois/search can hang on staging (unindexed text
      // search), so fail to an error+retry instead of an infinite spinner.
      // Nearby: our /api/nearby (the API's /pois/list takes ~25-30s; /pois/all
      // needs an API key and isn't sorted by distance).
      const poisReq = q
        ? useApiClient()<ApiEnvelope<ApiPoi[]>>('/pois/search', {
            query: {
              q,
              page: 1,
              per_page: EXPLORE_PER_PAGE,
              ...filterQuery,
            },
            timeout: 12000,
          })
        : $fetch<ApiEnvelope<ApiPoi[]>>('/api/nearby', {
            query: {
              lat: c!.lat,
              lng: c!.lng,
              radius,
              limit: NEARBY_LIMIT,
            },
            timeout: 20000,
          })
      const [poisRes] = await Promise.all([
        poisReq,
        loadCategories(),
      ])
      places.value = (poisRes.data ?? []).map(poiToPlace)
      loadedKey.value = key
    }
    catch (err) {
      console.error('[explore] load failed', err)
      error.value = 'Errore nel caricamento dei luoghi'
    }
    finally {
      loading.value = false
    }
  }

  function distanceOf(place: Place): number | null {
    const u = userCoords.value
    return u
      ? distanceMeters(u, place.coordinates)
      : null
  }

  // category + schedaType are filtered server-side in `load`; re-checking them
  // here is a cheap safety net (no-op when the server honoured the params, and
  // preserves correctness if an endpoint ignores one). radius + openNow are
  // client-only — they have no server filter yet.
  const filtered = computed<Place[]>(() => {
    const f = filters.value
    const u = userCoords.value
    return places.value.filter((p) => {
      if (f.category && p.category !== f.category)
        return false
      if (f.toUnlock && p.schedaType !== 'unlockable')
        return false
      if (f.enhanced && p.schedaType !== 'livemuseum')
        return false
      if (f.openNow && !isOpenNow(p))
        return false
      if (f.radius && u && distanceMeters(u, p.coordinates) > f.radius)
        return false
      return true
    })
  })

  function sortedBy(sort: ExploreSort): Place[] {
    const list = sort === 'unlock'
      ? filtered.value.filter(p => p.schedaType === 'unlockable')
      : [...filtered.value]
    const u = userCoords.value
    switch (sort) {
      case 'closest':
        if (!u)
          return list
        return list.sort((a, b) => distanceMeters(u, a.coordinates) - distanceMeters(u, b.coordinates))
      case 'photos':
        return list.sort((a, b) => (b.stats?.photos ?? 0) - (a.stats?.photos ?? 0))
      case 'reviews':
        return list.sort((a, b) => (b.stats?.reviews ?? b.stats?.comments ?? 0) - (a.stats?.reviews ?? a.stats?.comments ?? 0))
      case 'visits':
        return list.sort((a, b) => (b.stats?.visits ?? 0) - (a.stats?.visits ?? 0))
      case 'recent':
        return list.sort((a, b) => Number(b.id) - Number(a.id))
      default:
        return list
    }
  }

  const activeFilterCount = computed(() => {
    const f = filters.value
    return [
      f.category,
      f.radius,
      f.openNow || null,
      f.toUnlock || null,
      f.enhanced || null,
    ]
      .filter(Boolean)
      .length
  })

  function reset() {
    filters.value = defaultFilters()
  }

  return {
    filters,
    places,
    categories,
    loaded,
    loading,
    error,
    center,
    userCoords,
    filtered,
    sortedBy,
    distanceOf,
    isOpenNow,
    activeFilterCount,
    serverFilterQuery,
    load,
    reset,
  }
}
