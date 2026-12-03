import type { PoiDetail } from '#layers/api/shared/types/api'
import type { WithFootprint } from '#shared/types'
import { createError, defineHandler, getRouterParam } from 'nuxt/server'

const ID_REGEX = /^[a-z0-9-]+$/i // An id or a slug: the API takes both

export default defineHandler(async (event) => {
  const id = getRouterParam(event, 'id', { decode: true })
  if (!id || !ID_REGEX.test(id))
    throw createError({ status: 400, message: 'ID non valido' })

  try {
    return await api<WithFootprint<PoiDetail>>(`/pois/${id}/view`)
  }
  catch (error) {
    if ((error as { status?: number }).status === 404)
      throw createError({ status: 404, message: 'Scheda non trovata' })

    console.error('[POIRead]', { id, error })
    throw createError({ status: 502, message: 'Impossibile leggere la scheda, riprova più tardi' })
  }
})
