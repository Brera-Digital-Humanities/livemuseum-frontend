import type { City, LocationQueryName, LocationSuggestion, Province, Region } from '#shared/types/location'
import { useStorage } from 'nitropack/runtime'

async function loadLocations() {
  const assets = useStorage('assets:server')
  const [cities, provinces, regions] = await Promise.all([
    assets.getItem<City[]>('italy_cities.json'),
    assets.getItem<Province[]>('italy_provinces.json'),
    assets.getItem<Region[]>('italy_regions.json'),
  ])

  return {
    cities: cities ?? [],
    provinces: provinces ?? [],
    regions: regions ?? [],
  }
}

/**
 * The `/pois/search` filter for a `?location=`: a region's name, a province's code (`sigla`) or a city's name, in this
 * order, as the suggestions of `searchLocations` give them
 */
export async function findLocationFilter(value: string): Promise<Partial<Record<LocationQueryName, string>> | undefined> {
  const { cities, provinces, regions } = await loadLocations()

  const region = regions.find(item => item.regione === value)
  if (region)
    return { region: region.regione }

  const province = provinces.find(item => item.sigla === value)
  if (province)
    return { province: province.provincia }

  const city = cities.find(item => item.comune === value)
  if (city)
    return { city: city.comune }
}

/** Up to `limit` regions, provinces and cities whose name contains `q`, the ones starting with it first */
export async function searchLocations(q: string, limit = 5): Promise<LocationSuggestion[]> {
  const query = q.toLowerCase()
  const { cities, provinces, regions } = await loadLocations()

  const suggestions: LocationSuggestion[] = [
    ...regions.map(({ regione }) => ({ type: 'region' as const, value: regione, location: regione })),
    ...provinces.map(({ provincia, sigla }) => ({ type: 'province' as const, value: provincia, location: sigla })),
    ...cities.map(({ comune }) => ({ type: 'city' as const, value: comune, location: comune })),
  ].filter(item => item.value.toLowerCase().includes(query))

  const startsWith = (item: LocationSuggestion) => item.value.toLowerCase().startsWith(query)
    ? 1
    : 0
  return suggestions
    .sort((a, b) => startsWith(b) - startsWith(a))
    .slice(0, limit)
}
