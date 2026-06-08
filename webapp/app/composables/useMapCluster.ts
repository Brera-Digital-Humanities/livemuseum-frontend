import { poisApiKeyHeader, useApiClient } from '~/utils/api'

export interface ClusterPoint {
  lat: number
  lng: number
  count: number
  // Populated only for single-POI cells (count === 1) → render as a plain pin.
  id?: string
  slug?: string
  title?: string
  type?: string
  imageUrl?: string
}

interface ApiCluster {
  lat: number
  lng: number
  count: number
  id?: number | null
  slug?: string | null
  title?: string | null
  type?: string | null
  image_url?: string | null
}
interface ApiClusterResponse {
  data: ApiCluster[]
  meta?: { total_pois?: number, cell_deg?: number }
}

// Staging 500s on /pois/cluster at zoom >= 15 (the individual-POI mode) and on
// /pois/list?bbox — so we cap the cluster zoom param. At zoom 14 (~0.025° cells)
// dense areas already resolve to single-POI pins. Lift once the backend fixes >=15.
const MAX_CLUSTER_ZOOM = 14

/**
 * Server-side map clustering (SCR-09) — `GET /pois/cluster?bbox&zoom` (2026-06-05).
 * Replaces the client-side Supercluster + pois/all stopgap: the backend returns
 * grid clusters for the viewport (cap 500), so the map scales to ~107k POIs.
 * `bbox` is `south,west,north,east`; existing category/schedaType filters apply.
 */
export const useMapCluster = () => {
  const clusters = ref<ClusterPoint[]>([])
  const totalPois = ref(0)
  const pending = ref(false)
  const error = ref<string | null>(null)

  async function fetchClusters(
    bounds: { west: number, south: number, east: number, north: number },
    zoom: number,
    filterQuery: Record<string, string> = {},
  ) {
    pending.value = true
    error.value = null
    try {
      const bbox = `${bounds.south},${bounds.west},${bounds.north},${bounds.east}`
      const res = await useApiClient()<ApiClusterResponse>('/pois/cluster', {
        headers: poisApiKeyHeader(),
        query: { bbox, zoom: Math.min(Math.round(zoom), MAX_CLUSTER_ZOOM), ...filterQuery },
      })
      clusters.value = (res.data ?? []).map(c => ({
        lat: c.lat,
        lng: c.lng,
        count: c.count,
        id: c.id != null ? String(c.id) : undefined,
        slug: c.slug ?? undefined,
        title: c.title ?? undefined,
        type: c.type ?? undefined,
        imageUrl: c.image_url ?? undefined,
      }))
      totalPois.value = res.meta?.total_pois ?? clusters.value.length
    }
    catch (err) {
      console.error('[map-cluster] fetch failed', err)
      error.value = 'Errore nel caricamento della mappa'
    }
    finally {
      pending.value = false
    }
  }

  return { clusters, totalPois, pending, error, fetchClusters }
}
