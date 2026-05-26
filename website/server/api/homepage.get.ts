import type { DatabaseRecord } from '#shared/types'

export default defineCachedEventHandler(async (_event) => {
  const response = await $fetch<DatabaseRecord[]>('/api/records')
  if (!Array.isArray(response))
    return { types: [], services: [], numbers: {} }

  const typeMap = new Map<string, number>()
  const serviceMap = new Map<string, number>()
  for (let i = 0; i < response.length; i++) {
    const item = response[i]

    if (item?.type)
      typeMap.set(item.type, (typeMap.get(item.type) || 0) + 1)
    if (item?.services) {
      for (let j = 0; j < item.services.length; j++) {
        const service = item.services[j]
        if (service)
          serviceMap.set(service, (serviceMap.get(service) || 0) + 1)
      }
    }
  }

  const formatFacets = (map: Map<string, number>) => Array.from(map.entries()).map(([label, amount]) => ({ label, amount }))

  return {
    types: formatFacets(typeMap),
    services: formatFacets(serviceMap),
    numbers: {
      'Tipologie': typeMap.size,
      'Servizi': serviceMap.size,
      'Luoghi di interesse': response.length,
    },
  }
}, {
  maxAge: 60 * 60, // 1 hour
  swr: true,
})
