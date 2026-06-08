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
  sourceUrl?: string // Wikipedia / institutional source (pois/create source_url, ≤512)
}

export type ProposeResult
  = | { outcome: 'ok' }
    | { outcome: 'duplicate', place: Place } // server dedup → 200 { status:'DUPLICATE', poi }
    | { outcome: 'error' }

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

  // POST pois/create. Responses: 201 OK · 200 { status:'DUPLICATE', id, poi }
  // (server dedup via title+coords+city) · 422 KO (throws ApiError, caught by the
  // page). Maps a DUPLICATE's poi → Place so the page can link to the existing one.
  async function submit(payload: ProposePayload): Promise<ProposeResult> {
    const res = await useApiClient()<{ status?: string, poi?: ApiPoi }>('/pois/create', {
      method: 'POST',
      body: {
        lat: payload.coords.lat,
        lng: payload.coords.lng,
        title: payload.title,
        category: payload.category,
        descr: payload.descr || undefined,
        image_url: payload.imageUrl || undefined,
        source_url: payload.sourceUrl || undefined,
      },
    })
    const status = (res?.status ?? 'OK').toUpperCase()
    if (status === 'DUPLICATE' && res.poi)
      return { outcome: 'duplicate', place: poiToPlace(res.poi) }
    if (status === 'KO')
      return { outcome: 'error' }
    return { outcome: 'ok' }
  }

  return { categories, loadCategories, findDuplicate, submit }
}
