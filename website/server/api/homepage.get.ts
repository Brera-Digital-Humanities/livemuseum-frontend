import type { Category } from '#shared/types'

export default defineCachedEventHandler(async () => {
  const { data: categories } = await api<{ data: Category[] }>('/pois/categories')
  const { data: services } = await api<{ data: string[] }>('/pois/services')
  const { meta } = await api<{ meta: { total: number } }>('/pois/search')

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
