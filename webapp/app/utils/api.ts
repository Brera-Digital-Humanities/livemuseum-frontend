// Same-origin path — Nitro proxies /api/v1/** to the real backend (see
// server/api/v1/[...].ts). Keeps the browser off the cross-origin API, which
// rejects requests with an Origin header.
const API_PREFIX = '/api/v1'
const TOKEN_KEY = 'auth:token'
// Mobile session (login with `mobile_session: true`): a long-lived refresh
// token that renews the 60-min JWT even after it has expired. The session lasts
// 30 days without a refresh, up to 90 days from login; every refresh rotates
// the token, and reusing a rotated one revokes the session.
const REFRESH_KEY = 'auth:refresh'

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

/** `users/login`, `users/register` and `users/refresh` */
export interface TokenResponse {
  access_token?: string
  refresh_token?: string
}

// SPA-only token storage (the bearer lives in localStorage; useAuth owns writes).
export function getAuthToken(): string | null {
  return import.meta.client
    ? localStorage.getItem(TOKEN_KEY)
    : null
}
export function getRefreshToken(): string | null {
  return import.meta.client
    ? localStorage.getItem(REFRESH_KEY)
    : null
}
/** Store a login/refresh response. False when it carries no access token. */
export function setAuthTokens(res: TokenResponse | null | undefined): boolean {
  if (!import.meta.client || !res?.access_token)
    return false
  localStorage.setItem(TOKEN_KEY, res.access_token)
  // A standard (non-mobile) session has no refresh token: drop any stale one.
  if (res.refresh_token)
    localStorage.setItem(REFRESH_KEY, res.refresh_token)
  else
    localStorage.removeItem(REFRESH_KEY)
  return true
}
export function clearAuthToken() {
  if (!import.meta.client)
    return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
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

// Renew the session. With a refresh token (mobile session) this works even after
// the JWT has expired; without one (sessions from before mobile_session) it
// falls back to the standard refresh, which needs a still-valid JWT.
async function requestRefresh(): Promise<boolean> {
  const refresh = getRefreshToken()
  try {
    const res = refresh
      ? await $fetch<TokenResponse>(`${API_PREFIX}/users/refresh`, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: { refresh_token: refresh },
        })
      : await base!<TokenResponse>('/users/refresh', { method: 'POST' })
    if (refresh && !res?.refresh_token) {
      // Keep the mobile session going even if the API ever omits the rotation.
      return setAuthTokens({ ...res, refresh_token: refresh })
    }
    if (setAuthTokens(res))
      return true
    clearAuthToken()
    return false
  }
  catch (err) {
    // Only a definitive rejection ends the session. Network errors / 5xx keep
    // the tokens so a flaky connection (or a cold start offline) doesn't log out.
    // ($fetch's own error carries the status; ApiError comes from `base`.)
    const status = err instanceof ApiError
      ? err.status
      : (err as { statusCode?: number })?.statusCode
    if (status === 400 || status === 401 || status === 403)
      clearAuthToken()
    return false
  }
}

// One refresh at a time, also across tabs (Web Locks): refresh tokens rotate,
// and a second refresh with the same, already-rotated token would revoke the
// session. `failedToken` is the JWT the 401 came back for — if another tab or
// request has stored a new one meanwhile, just retry with it.
async function refreshToken(failedToken: string | null): Promise<boolean> {
  if (refreshing)
    return refreshing
  const run = async () => {
    const current = getAuthToken()
    if (!current)
      return false
    if (current !== failedToken)
      return true
    return requestRefresh()
  }
  refreshing = (async () => {
    const locks = import.meta.client
      ? navigator.locks
      : undefined
    return locks
      ? await locks.request('livemuseum:auth-refresh', run)
      : await run()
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
    const sentToken = getAuthToken()
    try {
      return await base!<T>(url, options)
    }
    catch (err) {
      const isAuthCall = url.includes('/users/refresh') || url.includes('/users/login')
      if (err instanceof ApiError && err.isUnauthorized && sentToken && !isAuthCall) {
        if (await refreshToken(sentToken))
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
