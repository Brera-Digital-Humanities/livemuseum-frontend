import type { DatabaseRecord } from '#shared/types'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !/^[a-z0-9-]+$/i.test(slug))
    throw createError({ statusCode: 400, statusMessage: 'Slug non valido' })

  try {
    const poi = await api<DatabaseRecord>(`/pois/${slug}/view`)
    if (slug === 'duomo-milano') {
      // Temp add editorial section
      const editorial = await useStorage('assets:server').getItem<Editorial>(`editorial.json`)
      poi.editorial = editorial!
    }

    if (slug === 'castello-sforzesco') {
      // Temp add footprint section
      const footprint = await useStorage('assets:server').getItem<Footprint>(`footprint.json`)
      poi.footprint = footprint!
      delete poi.image_url
    }

    if (!poi.related_records) {
      // Temp add related records section
      const related = await useStorage('assets:server').getItem<DatabaseRecord['related_records']>(`related.json`)
      poi.related_records = related!
    }

    return poi
  }
  catch (error) {
    console.error('[POIRead] Unexpected error:', { slug, error })
    throw createError({
      status: 500,
      statusText: 'A server error occurred when attempting to read the POI. Please try again later',
    })
  }
})
