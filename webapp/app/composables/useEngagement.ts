import { useApiClient } from '~/utils/api'

/** Thrown by engagement mutations when no user is logged in. */
export class AuthRequiredError extends Error {
  constructor() {
    super('auth-required')
    this.name = 'AuthRequiredError'
  }
}

/** Returns a getter for the current user id that throws `AuthRequiredError` for anonymous visitors. */
export function useRequireUserId() {
  const { userId } = useAuth()
  return (): string => {
    if (userId.value == null)
      throw new AuthRequiredError()
    return String(userId.value)
  }
}

/**
 * Engagement writes (likes / bookmarks) — added in the 2026-06-05 API update,
 * which introduced `POST|DELETE` endpoints for picture-like, picture-bookmark,
 * comment-like and POI bookmark. Each needs the current user id and throws
 * `AuthRequiredError` for anonymous visitors so the caller can prompt for login.
 *
 * These perform only the network write; the component owns optimistic UI +
 * rollback (the API returns the mutated row, not a fresh count, so toggling
 * locally is the cheapest correct UX).
 */
export function useEngagement() {
  const { isLoggedIn } = useAuth()
  const api = useApiClient()
  const requireUserId = useRequireUserId()

  /** Save / unsave a place (POI). `POST /bookmarks/create` · `DELETE /bookmarks/delete`. */
  async function setPlaceBookmark(placeId: string, saved: boolean): Promise<void> {
    const user_id = requireUserId()
    if (saved) {
      await api('/bookmarks/create', {
        method: 'POST',
        body: { target_type: 'poi', target_id: placeId, user_id },
      })
    }
    else {
      await api('/bookmarks/delete', {
        method: 'DELETE',
        query: { target_type: 'poi', target_id: placeId, user_id },
      })
    }
  }

  /** Like / unlike a photo. `POST|DELETE /pictures/{id}/like`. */
  async function setPhotoLike(photoId: string, liked: boolean): Promise<void> {
    const user_id = requireUserId()
    await api(`/pictures/${photoId}/like`, {
      method: liked ? 'POST' : 'DELETE',
      query: { user_id },
    })
  }

  /** Save / unsave a photo. `POST|DELETE /pictures/{id}/bookmark`. */
  async function setPhotoBookmark(photoId: string, saved: boolean): Promise<void> {
    const user_id = requireUserId()
    if (saved) {
      await api(`/pictures/${photoId}/bookmark`, {
        method: 'POST',
        body: { user_id },
      })
    }
    else {
      await api(`/pictures/${photoId}/bookmark`, {
        method: 'DELETE',
        query: { user_id },
      })
    }
  }

  /** Like / unlike a comment. `POST|DELETE /comments/{id}/like`. */
  async function setCommentLike(commentId: string, liked: boolean): Promise<void> {
    const user_id = requireUserId()
    await api(`/comments/${commentId}/like`, {
      method: liked ? 'POST' : 'DELETE',
      query: { user_id },
    })
  }

  /** Post a comment on a target — `targetId` is polymorphic (POI or picture id). */
  async function createComment(targetId: string, text: string): Promise<void> {
    const user_id = requireUserId()
    await api(`/comments/${targetId}/create`, {
      method: 'POST',
      body: { comment_text: text, user_id },
    })
  }

  return {
    isLoggedIn,
    setPlaceBookmark,
    setPhotoLike,
    setPhotoBookmark,
    setCommentLike,
    createComment,
  }
}
