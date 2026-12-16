export const RULES = {
  UNLOCK_RADIUS_M: 20,
  PIN_DRAG_MAX_M: 30,
  CANDIDATES_RADIUS_M: 50,
  // Nothing within CANDIDATES_RADIUS_M → offer the nearest places up to here.
  NEARBY_FALLBACK_RADIUS_M: 500,
  NEARBY_FALLBACK_COUNT: 5,
  STRONG_MATCH_M: 10,
  NEW_PLACE_DEDUP_M: 100,
  STREAM_PAGE_SIZE: 20,
  STREAM_LOAD_AT_PCT: 0.70,
  PHOTO_MAX_MB: 10,
  // What a published photo is re-encoded to: longest side and size budget.
  // 2 MB is the budget the upload has always used (the server's limit isn't
  // documented); raise it once the backend confirms a higher one.
  PHOTO_UPLOAD_MAX_EDGE_PX: 3072,
  PHOTO_UPLOAD_MAX_BYTES: 2_000_000,
  UPLOAD_BATCH_MAX: 10,
  CAPTION_MAX_CHARS: 500,
  COMMENT_MAX_CHARS: 500,
  COMMENT_AUTOHIDE_REPORTS: 3,
  GEO_RADII_M: [500, 2000, 5000],
  MOD_SLA_HOURS: 48,
  GPS_ACCURACY_THRESHOLD_M: 50,
} as const

export const PHOTO_MAX_BYTES = RULES.PHOTO_MAX_MB * 1024 * 1024
