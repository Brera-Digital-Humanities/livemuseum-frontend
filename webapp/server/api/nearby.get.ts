import type { ApiPoi } from '#shared/types/api'

// Places near a point, fast. The API's own /pois/list takes ~25-30s on staging
// (it ignores radius/per_page and always ranks the nearest 100), which left the
// capture screen saying "no place nearby" and the explore list spinning. We
// already hold every pin in memory (getPins), so pick the nearest ids here and
// load just those via pois/{id}/view (~0.3s each, fetched in parallel).

const MAX_RADIUS_M = 10_000
const MAX_LIMIT = 50
const CONCURRENCY = 8

// Equirectangular distance — accurate to well under 1% at these ranges, and
// cheap enough to run over all ~156k pins per request.
function distanceM(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = Math.PI / 180
  const x = (lng2 - lng1) * rad * Math.cos(((lat1 + lat2) / 2) * rad)
  const y = (lat2 - lat1) * rad
  return Math.sqrt(x * x + y * y) * 6_371_000
}

const getPoiView = defineCachedFunction(async (id: number): Promise<ApiPoi> => {
  const base = useRuntimeConfig().public.apiBase
  const poi = await $fetch<ApiPoi>(`${base}/api/v1/pois/${id}/view`, { timeout: 15_000 })
  // The view inlines every picture/comment/like; a list row only needs the
  // place itself plus counters, so drop the heavy arrays.
  const { pictures: _p, comments: _c, likes: _l, bookmarks: _b, ...place } = poi
  return place as ApiPoi
}, {
  name: 'poi-view',
  maxAge: 60 * 10, // 10 min: counters can change, the place itself rarely does
  getKey: (id: number) => String(id),
})

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const lat = Number(query.lat)
  const lng = Number(query.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng))
    throw createError({ statusCode: 400, statusMessage: 'lat and lng are required' })
  const radius = Math.min(Number(query.radius) || 500, MAX_RADIUS_M)
  const limit = Math.min(Number(query.limit) || 20, MAX_LIMIT)

  const near: { id: number, d: number }[] = []
  for (const [id, pLng, pLat] of await getPins()) {
    // Cheap bounding pre-check (~1° lat ≈ 111 km) before the real distance.
    if (Math.abs(pLat - lat) * 111_000 > radius)
      continue
    const d = distanceM(lat, lng, pLat, pLng)
    if (d <= radius)
      near.push({ id, d })
  }
  near.sort((a, b) => a.d - b.d)
  const picked = near.slice(0, limit)

  // Fetch the views with bounded concurrency; skip any that fail.
  const results = Array.from<ApiPoi | null>({ length: picked.length }).fill(null)
  let next = 0
  await Promise.all(Array.from({
    length: Math.min(CONCURRENCY, picked.length),
  }, async () => {
    while (next < picked.length) {
      const i = next++
      try {
        results[i] = {
          ...await getPoiView(picked[i]!.id),
          distance: Math.round(picked[i]!.d),
        }
      }
      catch (err) {
        console.error('[nearby] view failed', picked[i]!.id, err)
      }
    }
  }))

  return {
    data: results.filter((p): p is ApiPoi => p !== null),
  }
})
