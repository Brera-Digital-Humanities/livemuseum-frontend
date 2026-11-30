import type { Photo } from '#shared/types/photo'

/**
 * Optimistic like/bookmark toggles for a photo: flips the viewer flag and the
 * counter immediately, then rolls both back (and calls `onError`) if the API
 * write fails. Anonymous users are redirected to login with a redirect back
 * to the current route.
 */
export function usePhotoEngagement(onError?: (msg: string) => void) {
  const route = useRoute()
  const { isLoggedIn, setPhotoLike, setPhotoBookmark } = useEngagement()

  function requireAuth(): boolean {
    if (isLoggedIn.value)
      return true
    navigateTo({
      path: '/auth/login',
      query: { redirect: route.fullPath },
    })
    return false
  }

  function bump(photo: Photo, key: 'likes' | 'bookmarks', delta: 1 | -1) {
    photo[key] = Math.max(0, (photo[key] ?? 0) + delta)
  }

  async function toggleLike(photo: Photo) {
    if (!requireAuth())
      return
    const v = (photo.viewer ??= {})
    const next = !v.liked
    v.liked = next
    bump(photo, 'likes', next
      ? 1
      : -1)
    try {
      await setPhotoLike(photo.id, next)
    }
    catch {
      v.liked = !next
      bump(photo, 'likes', next
        ? -1
        : 1)
      onError?.('Operazione non riuscita, riprova')
    }
  }

  async function toggleBookmark(photo: Photo) {
    if (!requireAuth())
      return
    const v = (photo.viewer ??= {})
    const next = !v.bookmarked
    v.bookmarked = next
    bump(photo, 'bookmarks', next
      ? 1
      : -1)
    try {
      await setPhotoBookmark(photo.id, next)
    }
    catch {
      v.bookmarked = !next
      bump(photo, 'bookmarks', next
        ? -1
        : 1)
      onError?.('Operazione non riuscita, riprova')
    }
  }

  return {
    isLoggedIn,
    requireAuth,
    toggleLike,
    toggleBookmark,
  }
}
