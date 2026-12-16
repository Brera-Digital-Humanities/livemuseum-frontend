<template>
  <AuthShell title="Reimposta password" subtitle="Inserisci il codice ricevuto via email.">
    <form v-if="!done" @submit.prevent="onSubmit">
      <label class="field">
        <span>Codice</span>
        <input
          v-model="code"
          type="text"
          inputmode="text"
          required
        >
      </label>
      <label class="field">
        <span>Nuova password</span>
        <input
          v-model="password"
          type="password"
          autocomplete="new-password"
          required
        >
      </label>

      <p v-if="error" class="error">
        {{ error }}
      </p>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Salvataggio…' : 'Reimposta' }}
      </button>

      <p class="alt">
        <NuxtLink to="/auth/login">Torna all'accesso</NuxtLink>
      </p>
    </form>

    <template v-else>
      <p class="notice">
        Password aggiornata.
      </p>
      <p class="alt">
        <NuxtLink to="/auth/login">Accedi →</NuxtLink>
      </p>
    </template>
  </AuthShell>
</template>

<script setup lang="ts">
import { ApiError } from '~/utils/api'

// /password/reset is where the API's reset email points (PASSWORD_RESET_URL,
// else APP_URL/password/reset). The code may come as a path segment
// (/password/reset/CODE) or a query (?code= or Winter's ?reset=); the old
// /auth/reset keeps working for existing links.
definePageMeta({
  name: 'password-reset',
  alias: ['/auth/reset/:code?'],
})

const auth = useAuth()
const route = useRoute()

function first(v: unknown): string {
  const s = Array.isArray(v)
    ? v[0]
    : v
  return typeof s === 'string'
    ? s
    : ''
}
const code = ref(first(route.params.code) || first(route.query.code) || first(route.query.reset))
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)
const done = ref(false)

async function onSubmit() {
  if (loading.value)
    return
  loading.value = true
  error.value = null
  try {
    await auth.resetPassword(code.value, password.value)
    done.value = true
  }
  catch (err) {
    error.value = err instanceof ApiError
      ? err.message
      : 'Reset non riuscito'
  }
  finally {
    loading.value = false
  }
}
</script>
