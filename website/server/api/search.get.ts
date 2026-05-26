import type { DatabaseRecord } from '#shared/types'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q.toLowerCase() : null
  const requestedType = query.type ? String(query.type) : null
  const requestedServices = query.services
    ? (Array.isArray(query.services) ? query.services : [query.services]).map(String)
    : null

  let requestedLocation
  if (query.location)
    requestedLocation = await $fetch(`/api/geolocate/${String(query.location)}`)
  const isWithinRequestedLocationRadius = requestedLocation?.comune
    ? createRadiusChecker({ lat: requestedLocation.lat as unknown as number, lng: requestedLocation.lng as unknown as number }, 10)
    : null

  const response = await $fetch<DatabaseRecord[]>('/api/records')
  if (!Array.isArray(response))
    return { data: [], meta: { total: 0, pagination: { limit: DEFAULT_QUERY_LIMIT, page: 1 }, facets: { location: null, types: [], services: [] } } }

  const filteredResults: DatabaseRecord[] = []

  const typeSet = new Set<string>()
  const serviceSet = new Set<string>()

  for (let i = 0; i < response.length; i++) {
    const item = response[i]
    if (!item)
      continue

    if (q && (!item.title || !item.title.toLowerCase().includes(q)))
      continue

    if (requestedLocation?.regione && item.region !== requestedLocation.regione)
      continue
    if (requestedLocation?.provincia && item.province !== requestedLocation.provincia)
      continue
    if (requestedLocation?.comune && item.city !== requestedLocation.comune && !isWithinRequestedLocationRadius!(item))
      continue

    if (item.type)
      typeSet.add(item.type)
    if (item.services) {
      for (let j = 0; j < item.services.length; j++) {
        const service = item.services[j]
        if (service)
          serviceSet.add(service)
      }
    }

    if (requestedType && item.type !== requestedType)
      continue
    if (requestedServices) {
      const hasAllServices = requestedServices.every(service => item.services?.includes(service))
      if (!hasAllServices)
        continue
    }

    filteredResults.push(item)
  }

  const limit = Number(query.limit) || 12
  const page = Number(query.page) || 1
  const start = (page - 1) * limit

  return {
    data: filteredResults.slice(start, start + limit),
    meta: {
      total: filteredResults.length,
      pagination: {
        limit,
        page,
        totalPages: Math.ceil(filteredResults.length / limit),
      },
      facets: {
        location: requestedLocation ?? null,
        types: Array.from(typeSet),
        services: Array.from(serviceSet),
      },
    },
  }
})

interface Coordinates { lat: number, lng: number }
function isValidCoordinate(coord: Coordinates) {
  return (Number.isFinite(coord.lat) && Number.isFinite(coord.lng) && coord.lat >= -90 && coord.lat <= 90 && coord.lng >= -180 && coord.lng <= 180)
}

const EARTH_RADIUS_KM = 6371.0088
const DEG_TO_RAD = Math.PI / 180
const KM_PER_DEGREE_LAT = 111

function createRadiusChecker(center: Coordinates, radiusKm = 10) {
  if (!isValidCoordinate(center))
    throw new Error('Invalid center coordinate')
  if (!Number.isFinite(radiusKm) || radiusKm < 0)
    throw new Error('radiusKm must be a non-negative number')

  const centerLatRad = center.lat * DEG_TO_RAD
  const centerLngRad = center.lng * DEG_TO_RAD
  const cosCenterLat = Math.cos(centerLatRad)

  const latDelta = radiusKm / KM_PER_DEGREE_LAT
  const lngDelta = radiusKm / (KM_PER_DEGREE_LAT * cosCenterLat)

  const minLat = center.lat - latDelta
  const maxLat = center.lat + latDelta
  const minLng = center.lng - lngDelta
  const maxLng = center.lng + lngDelta

  const angularRadius = radiusKm / EARTH_RADIUS_KM
  const maxA = Math.sin(angularRadius / 2) ** 2

  return function isItemWithinRadius(item: Coordinates) {
    if (!isValidCoordinate(item))
      return false

    if (item.lat < minLat || item.lat > maxLat || item.lng < minLng || item.lng > maxLng)
      return false

    const itemLatRad = item.lat * DEG_TO_RAD
    const itemLngRad = item.lng * DEG_TO_RAD

    const dLat = itemLatRad - centerLatRad
    const dLng = itemLngRad - centerLngRad

    const sinDLat = Math.sin(dLat / 2)
    const sinDLng = Math.sin(dLng / 2)

    const a = sinDLat * sinDLat + cosCenterLat * Math.cos(itemLatRad) * sinDLng * sinDLng

    return a <= maxA
  }
}
