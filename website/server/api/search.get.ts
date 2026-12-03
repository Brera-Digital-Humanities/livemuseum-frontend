import type { PoiListResponse } from '#layers/api/shared/types/api'
import { defineHandler, getValidatedQuery } from 'nuxt/server'
import { z } from 'zod'

const querySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  per_page: z.coerce.number().int().positive().max(100).optional(),
  q: z.string().trim().min(2, 'Inserisci almeno 2 caratteri').optional(),
  category: z.string().optional(),
  schedaType: z.enum([
    'base',
    'unlockable',
    'livemuseum',
    'community',
  ]).optional(),
  services: z.union([
    z.string(),
    z.array(z.string()),
  ]).transform(value => [value].flat()).optional(),
  location: z.string().optional(),
})

export default defineHandler(async (event) => {
  const { location, ...query } = await getValidatedQuery(event, querySchema)

  const locationFilter = location
    ? await findLocationFilter(location)
    : undefined

  return api<PoiListResponse>('/pois/search', {
    query: {
      ...query,
      ...locationFilter,
    },
  })
})
