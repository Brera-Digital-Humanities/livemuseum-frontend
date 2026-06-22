import type { DatabasePin } from '~~/shared/types'

export default cachedEventHandler(async () => {
  try {
    const data = await api<DatabasePin[]>('/pois/pins')
    return data
  }
  catch (error) {
    console.error('[POIRead] Unexpected error: ', error)
    throw createError({
      status: 500,
      statusText: 'A server error occurred when attempting to read the POIs. Please try again later',
    })
  }
}, {
  maxAge: 60 * 60 * 24, // cache for 1 hour
  staleMaxAge: -1, // optional: serve stale while revalidating
  swr: true, // optional: stale-while-revalidate
})
