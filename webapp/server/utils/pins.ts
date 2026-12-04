import type { PinTuple } from '#shared/types/pins'

interface PoiPin {
  id: number
  lat: number | null
  lng: number | null
}

function round(value: number) {
  return Math.round(value * 1e5) / 1e5
}

/**
 * Every POI's pin (~156k) from `GET /pois/pins`, as compact tuples. The upstream
 * call takes ~40s, so it's cached for a day and served stale while it
 * revalidates (same policy as the website's /api/records/all).
 */
export const getPins = defineCachedFunction(async (): Promise<PinTuple[]> => {
  const base = useRuntimeConfig().public.apiBase
  if (!base)
    throw createError({ statusCode: 503, statusMessage: 'API base not configured' })

  const pins = await $fetch<PoiPin[]>(`${base}/api/v1/pois/pins`, { timeout: 120_000 })
  return pins
    .filter((pin): pin is PoiPin & { lat: number, lng: number } => pin.lat !== null && pin.lng !== null)
    .map(pin => [
      pin.id,
      round(pin.lng),
      round(pin.lat),
    ])
}, {
  name: 'pins',
  maxAge: 60 * 60 * 24, // 1 day
  staleMaxAge: -1, // serve stale while revalidating, however old
  swr: true,
})
