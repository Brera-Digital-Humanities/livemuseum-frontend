import { useRuntimeConfig } from 'nuxt/server'

const { apiBase } = useRuntimeConfig()
export const api = $fetch.create({
  baseURL: apiBase,
})
