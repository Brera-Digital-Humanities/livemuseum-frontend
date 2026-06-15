import type { Location } from '#shared/types/location'

export default defineEventHandler(async (event) => {
  const value = getRouterParam(event, 'value')
  if (!value)
    throw createError({ statusCode: 400, statusMessage: 'Valore non valido' })

  const assets = useStorage('assets:server')
  const cities = await assets.getItem<Location<'comune'>[]>('italy_cities.json')
  const provinces = await assets.getItem<Location<'provincia'>[]>('italy_provinces.json')
  const regions = await assets.getItem<Location<'regione'>[]>('italy_regions.json')

  const searchDataset = (dataset: Array<Location<any>> | null, fieldName: string) => {
    if (!dataset)
      return undefined

    return dataset.find(item => item[fieldName] === value)
  }

  return searchDataset(regions, 'regione') || searchDataset(provinces, 'sigla') || searchDataset(cities, 'comune')
})
