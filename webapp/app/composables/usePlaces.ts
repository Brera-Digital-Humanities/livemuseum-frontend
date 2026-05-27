import type { Place } from '#shared/types/place'

export const usePlaces = () => {
  const places = useState<Place[]>('places:list', () => [])
  const loaded = useState<boolean>('places:loaded', () => false)
  const loading = useState<boolean>('places:loading', () => false)

  async function load() {
    if (loaded.value || loading.value)
      return
    loading.value = true
    try {
      const data = await $fetch<Place[]>('/data/mock-places.json')
      places.value = data
      loaded.value = true
    }
    catch (err) {
      console.error('[places] load failed', err)
    }
    finally {
      loading.value = false
    }
  }

  function getById(id: string): Place | null {
    return places.value.find(p => p.id === id) ?? null
  }

  return { places, loaded, loading, load, getById }
}
