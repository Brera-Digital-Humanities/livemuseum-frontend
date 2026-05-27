import type { ApiUser } from '#shared/types/api'
import { apiUserToUser } from '~/utils/adapters'
import { clearAuthToken, getAuthToken, setAuthToken, useApiClient } from '~/utils/api'

export interface RegisterPayload {
  name: string
  surname: string
  username: string
  email: string
  birth_date: string
  password: string
  password_confirmation: string
}

interface LoginResponse {
  access_token?: string
}

// `users/logged` may come back bare or wrapped in { data }.
function unwrapUser(res: unknown): ApiUser {
  const r = res as { data?: ApiUser } & ApiUser
  return (r.data ?? r)
}

export const useAuth = () => {
  // Raw logged account (snake_case, includes id/email) — drives display + user-scoped ids.
  const account = useState<ApiUser | null>('auth:account', () => null)
  const hydrated = useState<boolean>('auth:hydrated', () => false)

  const isLoggedIn = computed(() => !!account.value)
  const userId = computed(() => account.value?.id ?? null)
  const user = computed(() => (account.value ? apiUserToUser(account.value) : null))

  async function fetchLogged(): Promise<ApiUser | null> {
    if (!getAuthToken())
      return null
    try {
      const res = await useApiClient()<unknown>('/users/logged')
      account.value = unwrapUser(res)
      return account.value
    }
    catch {
      // token invalid/expired and refresh failed → treat as logged out
      clearAuthToken()
      account.value = null
      return null
    }
  }

  // Run once on app start to restore a session from the stored token.
  async function hydrate() {
    if (hydrated.value)
      return
    await fetchLogged()
    hydrated.value = true
  }

  async function login(loginId: string, password: string): Promise<void> {
    const res = await useApiClient()<LoginResponse>('/users/login', {
      method: 'POST',
      body: { login: loginId, password },
    })
    if (!res.access_token)
      throw new Error('login-no-token')
    setAuthToken(res.access_token)
    await fetchLogged()
  }

  // Returns true if registration also logged the user in; false if it needs
  // email activation before login (the API may respond either way).
  async function register(payload: RegisterPayload): Promise<boolean> {
    const res = await useApiClient()<LoginResponse>('/users/register', {
      method: 'POST',
      body: payload,
    })
    if (res.access_token) {
      setAuthToken(res.access_token)
      await fetchLogged()
      return true
    }
    return false
  }

  async function logout(): Promise<void> {
    try {
      await useApiClient()('/users/logout', { method: 'POST' })
    }
    catch {
      // best-effort; clear locally regardless
    }
    clearAuthToken()
    account.value = null
  }

  async function checkAvailability(username: string, email: string) {
    return useApiClient()<Record<string, boolean>>('/users/check', {
      query: { username, email },
    })
  }

  async function forgotPassword(email: string): Promise<void> {
    await useApiClient()('/users/password/forgot', { method: 'POST', body: { email } })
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
    checkAvailability,
    forgotPassword,
    resetPassword,
  }
}
