import type { Location, LocationQueryName } from '#shared/types/location'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  if (typeof query.q !== 'string' || query.q.trim() === '')
    return []

  const q = query.q.toLowerCase().trim()

  const assets = useStorage('assets:server')
  const cities = await assets.getItem<Location<'comune'>[]>('italy_cities.json')
  const provinces = await assets.getItem<Location<'provincia'>[]>('italy_provinces.json')
  const regions = await assets.getItem<Location<'regione'>[]>('italy_regions.json')

  const searchDataset = (dataset: Location<any>[] | null, fieldName: string, queryName: LocationQueryName) => {
    if (!dataset)
      return []

    return dataset
      .filter(item => item[fieldName]?.toLowerCase().includes(q))
      .map(item => ({
        type: queryName,
        value: item[fieldName]!,
        ...item,
        startsWith: item[fieldName]?.toLowerCase().startsWith(q)
          ? 1
          : 0,
      }))
  }

  return [
    ...searchDataset(regions, 'regione', 'region'),
    ...searchDataset(provinces, 'provincia', 'province'),
    ...searchDataset(cities, 'comune', 'city'),
  ].sort((a, b) => b.startsWith - a.startsWith).slice(0, 5)
})
