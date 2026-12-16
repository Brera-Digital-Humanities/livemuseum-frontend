<template>
  <AuthShell title="Entra" subtitle="Accedi per contribuire e salvare i luoghi.">
    <form @submit.prevent="onSubmit">
      <label class="field">
        <span>Email o username</span>
        <input
          v-model="loginId"
          type="text"
          autocomplete="username"
          required
        >
      </label>
      <label class="field">
        <span>Password</span>
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
        >
      </label>

      <p v-if="error" class="error">
        {{ error }}
      </p>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Accesso…' : 'Entra' }}
      </button>

      <p class="alt">
        <NuxtLink to="/password/forgot">Password dimenticata?</NuxtLink>
      </p>
      <p class="alt">
        Non hai un account? <NuxtLink to="/auth/register">Registrati</NuxtLink>
      </p>
    </form>
  </AuthShell>
</template>

<script setup lang="ts">
import { ApiError } from '~/utils/api'

definePageMeta({ name: 'auth-login' })

const auth = useAuth()
const route = useRoute()

const loginId = ref('')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

async function onSubmit() {
  if (loading.value)
    return
  loading.value = true
  error.value = null
  try {
    await auth.login(loginId.value, password.value)
    const redirect = typeof route.query.redirect === 'string'
      ? route.query.redirect
      : '/'
    await navigateTo(redirect)
  }
  catch (err) {
    error.value = err instanceof ApiError
      ? err.message
      : 'Credenziali non valide'
  }
  finally {
    loading.value = false
  }
}
</script>
