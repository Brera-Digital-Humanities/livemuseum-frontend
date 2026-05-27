export interface Collection {
  id: string
  name: string
  ownerUsername: string
  visibility: 'private' | 'public'
  items: Array<
    | { kind: 'place', placeId: string }
    | { kind: 'photo', photoId: string }
    | { kind: 'itinerary', itineraryId: string }
  >
}

export interface Itinerary {
  id: string
  name: string
  ownerUsername: string
  stops: Array<{ placeId: string, order: number }>
}
