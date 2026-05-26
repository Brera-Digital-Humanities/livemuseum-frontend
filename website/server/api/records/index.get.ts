import type { DatabaseRecord } from '#shared/types'

export default defineCachedEventHandler(async (_event) => {
  const { data } = await api<{ data: DatabaseRecord[] }>('/pois/all', {
    headers: {
      'X-Api-Key': process.env.NUXT_API_SECRET!,
    },
  })

  return data
}, {
  maxAge: 60 * 60 * 24 * 30, // 30 days
  swr: true,
})
