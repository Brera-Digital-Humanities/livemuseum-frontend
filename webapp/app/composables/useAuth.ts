import type { ApiUser } from '#shared/types/api'
import type { TokenResponse } from '~/utils/api'
import { apiUserToUser } from '~/utils/adapters'
import { ApiError, clearAuthToken, getAuthToken, getRefreshToken, setAuthTokens, useApiClient } from '~/utils/api'

export interface RegisterPayload {
  name: string
  surname: string
  username: string
  email: string
  birth_date: string
  password: string
  password_confirmation: string
}

// `users/logged` may come back bare or wrapped in { data }.
function unwrapUser(res: unknown): ApiUser {
  const r = res as { data?: ApiUser } & ApiUser
  return (r.data ?? r)
}

// Last known account, persisted next to the token so a reopened app renders as
// logged-in immediately (and offline) while the session is revalidated.
const ACCOUNT_KEY = 'auth:account'

function readCachedAccount(): ApiUser | null {
  if (!import.meta.client || !getAuthToken())
    return null
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    return raw
      ? JSON.parse(raw) as ApiUser
      : null
  }
  catch {
    return null
  }
}

function writeCachedAccount(value: ApiUser | null) {
  if (!import.meta.client)
    return
  if (value)
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(value))
  else
    localStorage.removeItem(ACCOUNT_KEY)
}

export const useAuth = () => {
  // Raw logged account (snake_case, includes id/email) — drives display + user-scoped ids.
  const account = useState<ApiUser | null>('auth:account', readCachedAccount)
  const hydrated = useState<boolean>('auth:hydrated', () => false)

  function setAccount(value: ApiUser | null) {
    account.value = value
    writeCachedAccount(value)
  }

  function endSession() {
    clearAuthToken()
    setAccount(null)
  }

  const isLoggedIn = computed(() => !!account.value)
  const userId = computed(() => account.value?.id ?? null)
  const user = computed(() => (account.value
    ? apiUserToUser(account.value)
    : null))

  async function fetchLogged(): Promise<ApiUser | null> {
    if (!getAuthToken())
      return null
    try {
      const res = await useApiClient()<unknown>('/users/logged')
      setAccount(unwrapUser(res))
      return account.value
    }
    catch (err) {
      // A 401 has already been through the client's refresh, which clears the
      // token only when the API rejects it — so a missing token means logged
      // out. 400/403 are direct rejections (e.g. a malformed token). Offline,
      // 5xx or a refresh that merely failed to reach the server keep the
      // session and the cached account.
      const rejected = err instanceof ApiError && (err.status === 400 || err.status === 403)
      if (rejected || !getAuthToken())
        endSession()
      return account.value
    }
  }

  // Run once on app start to restore a session from the stored token. With a
  // cached account the UI is already logged-in, so revalidate in the background
  // instead of blocking startup on the network.
  async function hydrate() {
    if (hydrated.value)
      return
    hydrated.value = true
    if (account.value) {
      void fetchLogged()
      return
    }
    await fetchLogged()
  }

  async function login(loginId: string, password: string): Promise<void> {
    // mobile_session: a refresh token keeps the user logged in for up to 90
    // days, instead of having to log in again once the 60-min JWT expires.
    const res = await useApiClient()<TokenResponse>('/users/login', {
      method: 'POST',
      body: { login: loginId, password, mobile_session: true },
    })
    if (!setAuthTokens(res))
      throw new Error('login-no-token')
    await fetchLogged()
  }

  // Returns true if registration also logged the user in; false if it needs
  // email activation before login (the API may respond either way).
  async function register(payload: RegisterPayload): Promise<boolean> {
    const res = await useApiClient()<TokenResponse>('/users/register', {
      method: 'POST',
      body: { ...payload, mobile_session: true },
    })
    if (setAuthTokens(res)) {
      await fetchLogged()
      return true
    }
    return false
  }

  async function logout(): Promise<void> {
    try {
      // The refresh token in the body revokes the mobile session server-side.
      const refresh = getRefreshToken()
      await useApiClient()('/users/logout', {
        method: 'POST',
        body: refresh
          ? { refresh_token: refresh }
          : undefined,
      })
    }
    catch {
      // best-effort; clear locally regardless
    }
    endSession()
  }

  async function forgotPassword(email: string): Promise<void> {
    await useApiClient()('/users/password/forgot', {
      method: 'POST',
      body: { email },
    })
  }

  async function resetPassword(code: string, password: string): Promise<void> {
    await useApiClient()('/users/password/reset', {
      method: 'POST',
      body: { code, password, password_confirmation: password },
    })
  }

  return {
    account,
    user,
    userId,
    isLoggedIn,
    hydrated,
    hydrate,
    fetchLogged,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
  }
}
