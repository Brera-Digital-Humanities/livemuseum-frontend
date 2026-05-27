// Restore a session from the stored token on app start, so the UI reflects the
// logged-in user immediately. SPA-only (ssr: false) → client plugin.
export default defineNuxtPlugin(async () => {
  await useAuth().hydrate()
})
