// Place URLs are `/places/{id}-{slug}`, e.g. /places/16705-chiesa-di-san-marco.
// Slugs aren't unique (there's a "chiesa-di-san-marco" in Venice and one in
// Abruzzo), so the id is what identifies the place; the slug only keeps the
// URL readable. Old slug-only URLs still resolve (by slug, as before).

/** Path of a place's page (or a sub-page, e.g. `photos`). */
export function placePath(place: { id?: string | number | null, slug: string }, sub?: string): string {
  const key = place.id != null && place.id !== ''
    ? `${place.id}-${place.slug}`
    : place.slug
  return sub
    ? `/places/${key}/${sub}`
    : `/places/${key}`
}

/**
 * What to ask the API for, from the `/places/[slug]` param: the id when the
 * URL has one (`16705-chiesa-di-san-marco` → `16705`), else the bare slug.
 */
export function placeApiKey(param: string): string {
  const m = /^(\d+)(?:-|$)/.exec(param)
  return m
    ? m[1]!
    : param
}

/** True when the param carries an id (i.e. it's already the canonical form). */
export function hasPlaceId(param: string): boolean {
  return /^\d+(?:-|$)/.test(param)
}
