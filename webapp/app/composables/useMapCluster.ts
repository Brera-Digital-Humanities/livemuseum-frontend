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

// Grid clustering at zoom <=14; at zoom >=15 the endpoint switches to individual
// POIs (cell_deg=null, capped at 500) so clusters resolve to pins as you zoom in.
// Cap at 18 to stay in tested range. (Earlier zoom>=15 500s were transient hiccups.)
const MAX_CLUSTER_ZOOM = 18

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
        query: {
          bbox,
          zoom: Math.min(Math.round(zoom), MAX_CLUSTER_ZOOM),
          ...filterQuery,
        },
      })
      clusters.value = (res.data ?? []).map(c => ({
        lat: c.lat,
        lng: c.lng,
        count: c.count,
        id: c.id != null
          ? String(c.id)
          : undefined,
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

  return {
    clusters,
    totalPois,
    pending,
    error,
    fetchClusters,
  }
}
