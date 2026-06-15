import type { DatabaseRecord } from '#shared/types'
import type { Location } from '#shared/types/location'

export default defineEventHandler(async (event) => {
  const { location, ...query } = getQuery(event)

  let requestedLocation
  if (location) {
    requestedLocation = await $fetch<Location<any>>(`/api/geolocate/${String(location)}`).then((res) => {
      if ('comune' in res)
        return { city: res.comune }
      if ('provincia' in res)
        return { province: res.provincia }
      if ('regione' in res)
        return { region: res.regione }
    })
  }

  const response = await api<{
    data: DatabaseRecord[]
    meta: {
      total: number
      page: number
      per_page: number
      last_page: number
      has_more: boolean
      filters: {
        categories: string[]
        services: string[]
      }
    }
  }>('/pois/search', {
    query: {
      ...query,
      ...requestedLocation,
    },
  })
  return response
})
