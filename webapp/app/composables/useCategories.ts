import type { ApiEnvelope } from '#shared/types/api'
import type { CategoryRef } from '#shared/types/place'
import { useApiClient } from '~/utils/api'

/** POI categories (`/pois/categories`) — shared across explore + propose, fetched once per session. */
export const useCategories = () => {
  const categories = useState<CategoryRef[]>('categories:list', () => [])

  async function load(): Promise<void> {
    if (categories.value.length)
      return
    const res = await useApiClient()<ApiEnvelope<CategoryRef[]>>('/pois/categories')
      .catch(() => ({ data: [] as CategoryRef[] }))
    categories.value = res.data ?? []
  }

  return { categories, load }
}
