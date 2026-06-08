import type { Place } from './place'

export type TriggerEventKind
  = | 'photo_uploaded'
    | 'place_unlocked'
    | 'comment_added'
    | 'editorial_highlight'

// The trigger-action that surfaces a place in the feed (SCR-01). The place is
// always the subject; the event is why it appears now.
export interface TriggerEvent {
  kind: TriggerEventKind
  actor?: string // @username
  actorId?: string // numeric user id (for the cover-credit → profile link)
  actorAvatar?: string
  at?: string // ISO timestamp
  photoUrl?: string // photo_uploaded → becomes the card cover
  commentText?: string // comment_added → shown in quote
}

export interface FeedItem {
  id: string
  place: Place
  triggerEvent?: TriggerEvent
  distanceM?: number // distance from the user, set for the geo-on local stream
}
