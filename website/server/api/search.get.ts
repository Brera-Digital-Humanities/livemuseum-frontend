import type { DatabaseRecord } from '#shared/types'

export default defineEventHandler(async (event) => {
  const { location, ...query } = getQuery(event)

  let requestedLocation
  if (location)
    requestedLocation = await $fetch(`/api/geolocate/${String(location)}`)

  const response = await api<{
    data: DatabaseRecord[]
    meta: {
      total: number
      page: number
      per_page: number
      last_page: number
      has_more: boolean
      filters: {
        types: string[]
        services: string[]
      }
    }
  }>('/pois/search', {
    query: {
      ...query,
      location,
    }
  })
  return response
})
