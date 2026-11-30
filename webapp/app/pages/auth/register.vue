<template>
  <AuthShell title="Registrati" subtitle="Unisciti alla community del patrimonio.">
    <form v-if="!awaitingActivation" @submit.prevent="onSubmit">
      <div class="row2">
        <label class="field">
          <span>Nome</span>
          <input
            v-model="form.name"
            type="text"
            autocomplete="given-name"
            required
          >
        </label>
        <label class="field">
          <span>Cognome</span>
          <input
            v-model="form.surname"
            type="text"
            autocomplete="family-name"
            required
          >
        </label>
      </div>
      <label class="field">
        <span>Username</span>
        <input
          v-model="form.username"
          type="text"
          autocomplete="username"
          required
        >
      </label>
      <label class="field">
        <span>Email</span>
        <input
          v-model="form.email"
          type="email"
          autocomplete="email"
          required
        >
      </label>
      <label class="field">
        <span>Data di nascita</span>
        <input v-model="form.birth_date" type="date" required>
      </label>
      <label class="field">
        <span>Password</span>
        <input
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          required
        >
      </label>
      <label class="field">
        <span>Conferma password</span>
        <input
          v-model="form.password_confirmation"
          type="password"
          autocomplete="new-password"
          required
        >
      </label>

      <p v-if="error" class="error">
        {{ error }}
      </p>

      <button class="submit" type="submit" :disabled="loading">
        {{ loading ? 'Creazione…' : 'Crea account' }}
      </button>

      <p class="alt">
        Hai già un account? <NuxtLink to="/auth/login">Entra</NuxtLink>
      </p>
    </form>

    <p v-else class="notice">
      Account creato. Controlla la tua email per attivarlo, poi
      <NuxtLink to="/auth/login">accedi</NuxtLink>.
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
import type { RegisterPayload } from '~/composables/useAuth'
import { ApiError } from '~/utils/api'

definePageMeta({ name: 'auth-register' })

const auth = useAuth()

const form = reactive<RegisterPayload>({
  name: '',
  surname: '',
  username: '',
  email: '',
  birth_date: '',
  password: '',
  password_confirmation: '',
})
const loading = ref(false)
const error = ref<string | null>(null)
const awaitingActivation = ref(false)

async function onSubmit() {
  if (loading.value)
    return
  if (form.password !== form.password_confirmation) {
    error.value = 'Le password non coincidono'
    return
  }
  loading.value = true
  error.value = null
  try {
    const loggedIn = await auth.register({ ...form })
    if (loggedIn)
      await navigateTo('/')
    else
      awaitingActivation.value = true
  }
  catch (err) {
    error.value = err instanceof ApiError
      ? err.message
      : 'Registrazione non riuscita'
  }
  finally {
    loading.value = false
  }
}
</script>
