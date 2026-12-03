import { defineHandler, getValidatedQuery } from 'nuxt/server'
import { z } from 'zod'

const querySchema = z.object({
  q: z.string().trim().default(''),
})

export default defineHandler(async (event) => {
  const { q } = await getValidatedQuery(event, querySchema)
  if (!q)
    return []

  return searchLocations(q)
})
