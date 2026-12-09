import type { Ref } from 'vue'
import type { Place } from '#shared/types/place'
import { distanceMeters } from '~/utils/haversine'
import { RULES } from '~/utils/rules'

export interface CandidatePlace extends Place {
  distance: number
}

export const usePlaceMatch = (
  coords: Ref<{ lat: number, lng: number } | null>,
) => {
  const { places, loadNearby, nearbyLoading } = usePlaces()

  // Populate the candidate pool around the capture point (API mode fetches
  // pois/list; mock mode ensures the eager load ran). Only refetch when the
  // point moves beyond the candidate radius — a ≤30 m pin drag must not spam
  // pois/list on every nudge.
  const loadedCenter = ref<{ lat: number, lng: number } | null>(null)
  watch(coords, (c) => {
    if (!c)
      return
    if (loadedCenter.value && distanceMeters(loadedCenter.value, c) < RULES.CANDIDATES_RADIUS_M)
      return
    loadedCenter.value = c
    void loadNearby(c)
  }, { immediate: true })

  const candidates = computed<CandidatePlace[]>(() => {
    const c = coords.value
    if (!c)
      return []
    const list: CandidatePlace[] = []
    for (const p of places.value) {
      const d = distanceMeters(c, p.coordinates)
      if (d <= RULES.CANDIDATES_RADIUS_M)
        list.push({ ...p, distance: d })
    }
    list.sort((a, b) => {
      if (a.distance !== b.distance)
        return a.distance - b.distance
      return a.name.localeCompare(b.name)
    })
    return list
  })

  // Nothing within the candidate radius (GPS drift near big buildings, or a
  // place whose stored coordinates are a bit off): suggest the nearest places
  // further out so the photo can still be attached to the right one.
  const nearby = computed<CandidatePlace[]>(() => {
    const c = coords.value
    if (!c || candidates.value.length)
      return []
    const list: CandidatePlace[] = []
    for (const p of places.value) {
      const d = distanceMeters(c, p.coordinates)
      if (d <= RULES.NEARBY_FALLBACK_RADIUS_M)
        list.push({ ...p, distance: d })
    }
    return list
      .sort((a, b) => a.distance - b.distance)
      .slice(0, RULES.NEARBY_FALLBACK_COUNT)
  })

  const strongMatch = computed<Place | null>(() => {
    const close = candidates.value.filter(p => p.distance <= RULES.STRONG_MATCH_M)
    return close.length === 1
      ? close[0]!
      : null
  })

  const unlockableInRange = computed<Place | null>(() => {
    const u = candidates.value.find(
      p => p.schedaType === 'unlockable' && p.distance <= RULES.UNLOCK_RADIUS_M,
    )
    return u ?? null
  })

  return {
    candidates,
    nearby,
    loading: nearbyLoading,
    strongMatch,
    unlockableInRange,
  }
}
