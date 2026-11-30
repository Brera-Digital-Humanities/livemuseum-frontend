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

definePageMeta({ name: 'auth-reset' })

const auth = useAuth()
const route = useRoute()

const code = ref(typeof route.query.code === 'string'
  ? route.query.code
  : '')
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
