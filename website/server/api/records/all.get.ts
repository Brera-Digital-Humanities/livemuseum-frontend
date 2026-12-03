import type { PoiPin } from '#layers/api/shared/types/api'
import { defineCachedEventHandler } from 'nitropack/runtime'

export default defineCachedEventHandler(() => api<PoiPin[]>('/pois/pins'), {
  maxAge: 60 * 60 * 24, // 1 day
  staleMaxAge: -1, // serve stale while revalidating, however old
  swr: true,
})
