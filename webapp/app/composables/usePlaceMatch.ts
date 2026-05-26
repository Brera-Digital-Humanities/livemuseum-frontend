import type { Ref } from 'vue'
import type { Place } from '~/types/place'
import { distanceMeters } from '~/utils/haversine'

export interface CandidatePlace extends Place {
  distance: number
}

const RADIUS_M = 50
const STRONG_M = 10
const UNLOCK_M = 20

export const usePlaceMatch = (
  coords: Ref<{ lat: number, lng: number } | null>,
) => {
  const { places } = usePlaces()

  const candidates = computed<CandidatePlace[]>(() => {
    const c = coords.value
    if (!c)
      return []
    const list: CandidatePlace[] = []
    for (const p of places.value) {
      const d = distanceMeters(c, p.coords)
      if (d <= RADIUS_M)
        list.push({ ...p, distance: d })
    }
    list.sort((a, b) => {
      if (a.distance !== b.distance)
        return a.distance - b.distance
      return a.name.localeCompare(b.name)
    })
    return list
  })

  const strongMatch = computed<Place | null>(() => {
    const close = candidates.value.filter(p => p.distance <= STRONG_M)
    return close.length === 1 ? close[0]! : null
  })

  const unlockableInRange = computed<Place | null>(() => {
    const u = candidates.value.find(
      p => p.schedaType === 'unlockable' && p.distance <= UNLOCK_M,
    )
    return u ?? null
  })

  return { candidates, strongMatch, unlockableInRange }
}
