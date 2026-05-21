import type { Record } from '#shared/types'

// defineCachedEventHandler
export default defineCachedEventHandler(async (_event) => {
  const { data } = await api<{ data: Record[] }>('/pois/all', {
    headers: {
      'X-Api-Key': 'badf42f84a6e622add5fd742a041e98b',
    },
  })

  return data
}, {
  maxAge: 60 * 60 * 24 * 30, // 30 days
  swr: true,
})
