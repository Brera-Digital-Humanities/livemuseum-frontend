/** Compact engagement counts: 980 → "980", 1234 → "1.2k", 1_200_000 → "1.2M". */
export function compactNumber(n: number): string {
  if (n < 1000)
    return String(n)
  if (n < 1_000_000) {
    return `${(n / 1000).toFixed(n < 10_000
      ? 1
      : 0)}k`.replace('.0k', 'k')
  }
  return `${(n / 1_000_000).toFixed(1)}M`.replace('.0M', 'M')
}

/** Relative Italian timestamp: "ora", "5m", "3h", "2g", then a short date. */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then))
    return ''
  const mins = Math.floor((Date.now() - then) / 60_000)
  if (mins < 1)
    return 'ora'
  if (mins < 60)
    return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24)
    return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7)
    return `${days}g`
  return new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
}

/** Distance for the snippet location row: "a 80 m da te" / "a 1.2 km da te". */
export function formatDistance(meters: number): string {
  if (meters < 1000)
    return `a ${Math.round(meters)} m da te`
  return `a ${(meters / 1000).toFixed(1).replace('.0', '')} km da te`
}
