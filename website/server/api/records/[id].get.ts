import type { DatabaseRecord } from '#shared/types'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id || !/^[a-z0-9-]+$/i.test(id))
    throw createError({ statusCode: 400, statusMessage: 'ID non valido' })

  try {
    const poi = await api<DatabaseRecord>(`/pois/${id}/view`)
    return poi
  }
  catch (error) {
    console.error('[POIRead] Unexpected error:', { id, error })
    throw createError({
      status: 500,
      statusText: 'A server error occurred when attempting to read the POI. Please try again later',
    })
  }
})
