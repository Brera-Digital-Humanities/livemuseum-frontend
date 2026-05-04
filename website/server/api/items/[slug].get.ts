import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')

  if (!slug || !/^[a-z0-9-]+$/i.test(slug))
    throw createError({ statusCode: 400, statusMessage: 'Slug non valido' })

  try {
    const content = await readFile(
      resolve(process.cwd(), 'public/data/items', `${slug}.json`),
      'utf-8',
    )
    return JSON.parse(content)
  }
  catch {
    throw createError({ statusCode: 404, statusMessage: 'Scheda non trovata' })
  }
})
