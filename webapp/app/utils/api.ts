// Same-origin path — Nitro proxies /api/v1/** to the real backend (see
// nuxt.config routeRules). Keeps the browser off the cross-origin API, which
// rejects requests with an Origin header.
const API_PREFIX = '/api/v1'

type ApiClient = ReturnType<typeof $fetch.create>

/** Typed error surfaced by the API client for non-2xx responses. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly data: unknown,
    message?: string,
  ) {
    super(message ?? `API ${status}`)
    this.name = 'ApiError'
  }

  get isUnauthorized() {
    return this.status === 401
  }

  get isValidation() {
    return this.status === 422
  }

  get isRateLimited() {
    return this.status === 429
  }
}

/** SPA-only: the bearer token lives in localStorage (written by useAuth, Phase 3). */
function getAuthToken(): string | null {
  if (!import.meta.client)
    return null
  return localStorage.getItem('auth:token')
}

let client: ApiClient | null = null

/**
 * Authenticated client for `/api/v1/*`. Injects `Authorization: Bearer` when a
 * token is present and maps response errors to `ApiError`. Module-scoped
 * singleton — safe here because the app runs SPA-only (`ssr: false`).
 */
export function useApiClient(): ApiClient {
  if (client)
    return client

  client = $fetch.create({
    baseURL: API_PREFIX,
    onRequest({ options }) {
      const token = getAuthToken()
      const headers = new Headers(options.headers)
      headers.set('Accept', 'application/json')
      if (token)
        headers.set('Authorization', `Bearer ${token}`)
      options.headers = headers
    },
    onResponseError({ response }) {
      throw new ApiError(
        response.status,
        response._data,
        typeof response._data === 'object' && response._data && 'error' in response._data
          ? String((response._data as { error: unknown }).error)
          : response.statusText,
      )
    },
  })

  return client
}

/** Header bag for the API-key-gated public POI list (`pois/all`). */
export function poisApiKeyHeader(): Record<string, string> {
  const config = useRuntimeConfig()
  return { 'X-API-KEY': config.public.poisApiKey }
}
