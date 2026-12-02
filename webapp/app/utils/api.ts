// Same-origin path — Nitro proxies /api/v1/** to the real backend (see
// server/api/v1/[...].ts). Keeps the browser off the cross-origin API, which
// rejects requests with an Origin header.
const API_PREFIX = '/api/v1'
const TOKEN_KEY = 'auth:token'

type ApiClient = ReturnType<typeof $fetch.create>
type ApiOptions = Parameters<ApiClient>[1]
export type ApiFetch = <T = unknown>(url: string, options?: ApiOptions) => Promise<T>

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

// SPA-only token storage (the bearer lives in localStorage; useAuth owns writes).
export function getAuthToken(): string | null {
  return import.meta.client
    ? localStorage.getItem(TOKEN_KEY)
    : null
}
export function setAuthToken(token: string) {
  if (import.meta.client)
    localStorage.setItem(TOKEN_KEY, token)
}
export function clearAuthToken() {
  if (import.meta.client)
    localStorage.removeItem(TOKEN_KEY)
}

/** True when the API definitively rejected the credentials (vs. a transient failure). */
export function isAuthRejection(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 400 || err.status === 401 || err.status === 403)
}

let base: ApiClient | null = null
let wrapped: ApiFetch | null = null
let refreshing: Promise<boolean> | null = null

function buildClient(): ApiClient {
  return $fetch.create({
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
}

// One in-flight refresh, shared across concurrent 401s.
async function refreshToken(): Promise<boolean> {
  if (refreshing)
    return refreshing
  refreshing = (async () => {
    try {
      const res = await base!<{ access_token?: string }>('/users/refresh', { method: 'POST' })
      if (res?.access_token) {
        setAuthToken(res.access_token)
        return true
      }
      clearAuthToken()
      return false
    }
    catch (err) {
      // Only a definitive rejection ends the session. Network errors / 5xx keep
      // the token so a flaky connection (or a cold start offline) doesn't log out.
      if (isAuthRejection(err))
        clearAuthToken()
      return false
    }
  })()
  try {
    return await refreshing
  }
  finally {
    refreshing = null
  }
}

/**
 * Authenticated client for `/api/v1/*`. Injects `Authorization: Bearer`, maps
 * errors to `ApiError`, and transparently refreshes + retries once on a 401.
 * Module-scoped singleton — safe here because the app is SPA-only (`ssr: false`).
 */
export function useApiClient(): ApiFetch {
  if (wrapped)
    return wrapped
  base = buildClient()
  wrapped = async <T>(url: string, options?: ApiOptions): Promise<T> => {
    try {
      return await base!<T>(url, options)
    }
    catch (err) {
      const isAuthCall = url.includes('/users/refresh') || url.includes('/users/login')
      if (err instanceof ApiError && err.isUnauthorized && getAuthToken() && !isAuthCall) {
        if (await refreshToken())
          return await base!<T>(url, options)
      }
      throw err
    }
  }
  return wrapped
}

/** Header bag for the API-key-gated public POI list (`pois/all`). */
export function poisApiKeyHeader(): Record<string, string> {
  const config = useRuntimeConfig()
  return { 'X-API-KEY': config.public.poisApiKey }
}
