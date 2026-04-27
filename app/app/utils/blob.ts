export async function compressImage(file: Blob, maxBytes = 2_000_000): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    let scale = 1
    let quality = 0.85
    let out = await draw(img, scale, quality)

    while (out.size > maxBytes && (scale > 0.4 || quality > 0.5)) {
      if (quality > 0.5)
        quality = Math.max(0.5, quality - 0.1)
      else scale = Math.max(0.4, scale - 0.15)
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

export async function captureVideoFrame(video: HTMLVideoElement, quality = 0.85): Promise<Blob> {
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
