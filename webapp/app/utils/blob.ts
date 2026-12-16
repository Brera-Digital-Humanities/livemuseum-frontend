import { RULES } from '~/utils/rules'

const QUALITY_START = 0.92
const QUALITY_MIN = 0.8
const MIN_EDGE_PX = 1600

/**
 * Re-encode a photo for upload, once: cap the longest side, then fit the size
 * budget by lowering the JPEG quality a little (never below 0.8) and only then
 * shrinking. Drawing through a canvas bakes in the EXIF orientation and strips
 * the EXIF (the place coords are sent separately).
 */
export async function compressImage(
  file: Blob,
  maxBytes: number = RULES.PHOTO_UPLOAD_MAX_BYTES,
  maxEdge: number = RULES.PHOTO_UPLOAD_MAX_EDGE_PX,
): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const longEdge = Math.max(img.naturalWidth, img.naturalHeight)
    let scale = Math.min(1, maxEdge / longEdge)
    let quality = QUALITY_START
    let out = await draw(img, scale, quality)

    while (out.size > maxBytes) {
      if (quality > QUALITY_MIN + 0.001)
        quality = Math.max(QUALITY_MIN, quality - 0.04)
      else if (longEdge * scale > MIN_EDGE_PX)
        scale *= 0.85
      else
        break
      out = await draw(img, scale, quality)
    }
    return out
  }
  finally {
    URL.revokeObjectURL(url)
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image-decode-failed'))
    img.src = url
  })
}

function draw(img: HTMLImageElement, scale: number, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const w = Math.max(1, Math.round(img.naturalWidth * scale))
    const h = Math.max(1, Math.round(img.naturalHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx)
      return reject(new Error('canvas-no-context'))
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)
    canvas.toBlob(
      (blob) => {
        if (!blob)
          reject(new Error('canvas-toblob-failed'))
        else resolve(blob)
      },
      'image/jpeg',
      quality,
    )
  })
}

// Near-lossless: the frame is re-encoded once more by compressImage on publish.
export async function captureVideoFrame(video: HTMLVideoElement, quality = 0.95): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext('2d')
  if (!ctx)
    throw new Error('canvas-no-context')
  ctx.drawImage(video, 0, 0)
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob)
          reject(new Error('canvas-toblob-failed'))
        else resolve(blob)
      },
      'image/jpeg',
      quality,
    )
  })
}
