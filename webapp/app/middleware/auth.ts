// Opt-in guard for user-scoped pages: definePageMeta({ middleware: 'auth' }).
// Used by saved / profile-editing (Phase 6). Capture stays guest-browsable and
// prompts on publish instead.
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuth()
  if (!auth.hydrated.value)
    await auth.hydrate()
  if (!auth.isLoggedIn.value) {
    return navigateTo({ path: '/auth/login', query: { redirect: to.fullPath } })
  }
})
