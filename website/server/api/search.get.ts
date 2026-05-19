import type { Record } from '#shared/types'

const getDataSource = defineCachedFunction(async () => {
  return await $fetch<Record[]>('https://livemuseum.it/api/culturalSites')
}, {
  maxAge: 60 * 60 * 24 * 30, // 30 days
  swr: true,
})

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const {
    q,
    type: requestedType,
    services: requestedServices,
    // region: requestedRegion,
    // province: requestedProvince,
    // city: requestedCity,
  } = query

  let results = await getDataSource().then((results) => {
    if (q && typeof q === 'string')
      return (results || []).filter(item => item.title?.toLowerCase().includes(q.toLowerCase()))
    return results ?? []
  })

  const types = [...new Set(results?.map(({ type }) => type).filter(Boolean) ?? [])] as string[]
  const services = [...new Set(results?.flatMap(({ services }) => services).filter(Boolean) ?? [])] as string[]

  results = results?.filter((item) => {
    if (requestedType && item.type !== requestedType)
      return false

    // Inclusive filtering: item must contain all requested services)
    if (requestedServices) {
      const services = Array.isArray(requestedServices) ? requestedServices : [requestedServices]
      if (!services.every(service => item.services?.includes(service)))
        return false
    }

    // if (requestedRegion && item.region !== requestedRegion)
    //   return false
    // if (requestedProvince && item.province !== requestedProvince)
    //   return false
    // if (requestedCity && item.city !== requestedCity)
    //   return false

    return true
  })

  const limit = Number(query.limit) || 12
  const page = Number(query.page) || 1
  const start = (page - 1) * limit

  return {
    total: results?.length ?? 0,
    data: results?.slice(start, start + limit) ?? null,
    types,
    services,
  }
})
