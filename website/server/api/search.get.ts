import type { Record } from '#shared/types'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const q = typeof query.q === 'string' ? query.q.toLowerCase() : null
  const requestedType = query.type ? String(query.type) : null
  const requestedServices = query.services
    ? (Array.isArray(query.services) ? query.services : [query.services]).map(String)
    : null

  const response = await $fetch<Record[]>('/api/records')
  if (!Array.isArray(response))
    return { data: [], meta: { total: 0, pagination: { limit: DEFAULT_QUERY_LIMIT, page: 1 }, facets: { types: [], services: [] } } }

  const filteredResults: Record[] = []

  const typeSet = new Set<string>()
  const serviceSet = new Set<string>()

  for (let i = 0; i < response.length; i++) {
    const item = response[i]

    if (q && (!item?.title || !item.title.toLowerCase().includes(q)))
      continue

    if (item?.type)
      typeSet.add(item.type)
    if (item?.services) {
      for (let j = 0; j < item.services.length; j++) {
        const service = item.services[j]
        if (service)
          serviceSet.add(service)
      }
    }

    if (requestedType && item?.type !== requestedType)
      continue
    if (requestedServices) {
      const hasAllServices = requestedServices.every(service => item?.services?.includes(service))
      if (!hasAllServices)
        continue
    }

    if (item)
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
        types: Array.from(typeSet),
        services: Array.from(serviceSet),
      },
    },
  }
})
