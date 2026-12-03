import type { PaginationMeta, PoiCategoriesResponse, PoiServicesResponse } from '#layers/api/shared/types/api'
import { defineCachedEventHandler } from 'nitropack/runtime'

export default defineCachedEventHandler(async () => {
  const [{ data: categories }, { data: services }, { meta }] = await Promise.all([
    api<PoiCategoriesResponse>('/pois/categories'),
    api<PoiServicesResponse>('/pois/services'),
    api<{ meta: PaginationMeta }>('/pois/search', {
      query: { per_page: 1 },
    }),
  ])

  return {
    categories,
    services,
    numbers: {
      POIS: meta.total,
      Categorie: categories.length,
      Servizi: services.length,
    },
  }
}, { maxAge: 60 * 60 * 24 }) // 1 day
