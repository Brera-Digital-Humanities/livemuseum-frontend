export function isHeic(file: { type: string, name?: string }): boolean {
  if (file.type === 'image/heic' || file.type === 'image/heif')
    return true
  if (!file.type && file.name) {
    const lower = file.name.toLowerCase()
    return lower.endsWith('.heic') || lower.endsWith('.heif')
  }
  return false
}

export async function heicToJpeg(blob: Blob, quality = 0.85): Promise<Blob> {
  const heic2any = (await import('heic2any')).default
  const result = await heic2any({ blob, toType: 'image/jpeg', quality })
  return Array.isArray(result)
    ? result[0]!
    : result
}
