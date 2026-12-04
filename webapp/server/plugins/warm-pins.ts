// Fill the pins cache on boot: the upstream /pois/pins takes ~40s, and without
// this the first visitor after every deploy/restart would wait for it.
export default defineNitroPlugin(() => {
  if (!useRuntimeConfig().public.apiBase)
    return
  getPins().catch(err => console.error('[pins] warm-up failed', err))
})
