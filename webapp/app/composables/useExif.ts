import type { GpsFix } from '#shared/types/capture'

export async function extractExifGps(file: File | Blob): Promise<GpsFix | null> {
  const exifr = await import('exifr')
  try {
    const gps = await exifr.gps(file as File).catch(() => null)
    if (!gps || typeof gps.latitude !== 'number' || typeof gps.longitude !== 'number') {
      return null
    }
    let timestamp = Date.now()
    try {
      const parsed = await exifr.parse(file as File, ['DateTimeOriginal']).catch(() => null)
      if (parsed?.DateTimeOriginal instanceof Date) {
        timestamp = parsed.DateTimeOriginal.getTime()
      }
      else if ('lastModified' in (file as File)) {
        timestamp = (file as File).lastModified
      }
    }
    catch {}
    return {
      lat: gps.latitude,
      lng: gps.longitude,
      accuracy: 30,
      timestamp,
    }
  }
  catch {
    return null
  }
}
