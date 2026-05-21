import { $fetch } from 'ofetch'

/**
 * Default number of items to return when the `limit` query parameter
 * is missing or invalid.
 */
export const DEFAULT_QUERY_LIMIT = 20

export const api = $fetch.create({
  baseURL: 'https://platform.staging.livemuseum.it/api/v1',
})
