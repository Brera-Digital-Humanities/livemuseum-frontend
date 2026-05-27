import type { ApiEnvelope, ApiPoi } from '#shared/types/api'
import type { CategoryRef, Place } from '#shared/types/place'
import { poiToPlace } from '~/utils/adapters'
import { useApiClient } from '~/utils/api'
import { distanceMeters } from '~/utils/haversine'
import { RULES } from '~/utils/rules'

export interface ProposePayload {
  title: string
  category: number // numeric category id (pois/create expects an id, not a label)
  coords: { lat: number, lng: number }
  descr?: string
  imageUrl?: string
}

export const useProposePlace = () => {
  const categories = useState<CategoryRef[]>('propose:categories', () => [])

  async function loadCategories() {
    if (categories.value.length)
      return
    const res = await useApiClient()<ApiEnvelope<CategoryRef[]>>('/pois/categories')
      .catch(() => ({ data: [] as CategoryRef[] }))
    categories.value = res.data ?? []
  }

  // Dedup (RULES.NEW_PLACE_DEDUP_M): same-name record within 100 m of the pin.
  async function findDuplicate(name: string, coords: { lat: number, lng: number }): Promise<Place | null> {
    const norm = (s: string) => s.trim().toLowerCase()
    const target = norm(name)
    if (!target)
      return null
    const res = await useApiClient()<ApiEnvelope<ApiPoi[]>>('/pois/list', {
      query: { lat: coords.lat, lng: coords.lng },
    }).catch(() => ({ data: [] as ApiPoi[] }))
    return (res.data ?? [])
      .map(poiToPlace)
      .find(p =>
        distanceMeters(coords, p.coordinates) <= RULES.NEW_PLACE_DEDUP_M
        && norm(p.name) === target,
      ) ?? null
  }

  // POST pois/create. Returns { ok } — soft KO (no exception) and validation
  // errors (ApiError) are both surfaced to the caller.
  async function submit(payload: ProposePayload): Promise<{ ok: boolean }> {
    const res = await useApiClient()<{ status?: string }>('/pois/create', {
      method: 'POST',
      body: {
        lat: payload.coords.lat,
        lng: payload.coords.lng,
        title: payload.title,
        category: payload.category,
        descr: payload.descr || undefined,
        image_url: payload.imageUrl || undefined,
      },
    })
    return { ok: (res?.status ?? 'OK').toUpperCase() !== 'KO' }
  }

  return { categories, loadCategories, findDuplicate, submit }
}
