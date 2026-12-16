<template>
  <AuthShell title="Password dimenticata" subtitle="Ti invieremo un codice di reset via email.">
    <form v-if="!sent" @submit.prevent="onSubmit">
      <label class="field">
        <span>Email</span>
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          required
        >
      </label>

      <p v-if="error" class="error">
        {{ error }}
      </p>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Invio…' : 'Invia codice' }}
      </button>

      <p class="alt">
        <NuxtLink to="/auth/login">Torna all'accesso</NuxtLink>
      </p>
    </form>

    <template v-else>
      <p class="notice">
        Se l'email è registrata, riceverai un codice di reset.
      </p>
      <p class="alt">
        <NuxtLink to="/password/reset">Ho già un codice →</NuxtLink>
      </p>
    </template>
  </AuthShell>
</template>

<script setup lang="ts">
import { ApiError } from '~/utils/api'

// The old /auth/forgot keeps working for existing links.
definePageMeta({
  name: 'password-forgot',
  alias: ['/auth/forgot'],
})

const auth = useAuth()
const email = ref('')
const loading = ref(false)
const error = ref<string | null>(null)
const sent = ref(false)

async function onSubmit() {
  if (loading.value)
    return
  loading.value = true
  error.value = null
  try {
    await auth.forgotPassword(email.value)
    sent.value = true
  }
  catch (err) {
    error.value = err instanceof ApiError
      ? err.message
      : 'Richiesta non riuscita'
  }
  finally {
    loading.value = false
  }
}
</script>
