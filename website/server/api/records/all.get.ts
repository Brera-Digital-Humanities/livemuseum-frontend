import type { PinTuple, PoiPin } from '#layers/api/shared/types/api'
import { defineCachedFunction } from 'nitropack/runtime'
import { defineHandler, getRequestHeader } from 'nuxt/server'

/** Every POI’s pin (~156k) */
export const getPins = defineCachedFunction(() => api<PoiPin[]>('/pois/pins'), {
  name: 'pins',
  maxAge: 60 * 60 * 24, // 1 day
  staleMaxAge: -1, // serve stale while revalidating, however old
  swr: true,
})

const BATCH_SIZE = 20_000

function round(value: number) {
  return Math.round(value * 1e5) / 1e5
}

function toTuples(pins: PoiPin[]): PinTuple[] {
  return pins
    .filter((pin): pin is PoiPin & { lat: number, lng: number } => pin.lat !== null && pin.lng !== null)
    .map(pin => [
      pin.id,
      round(pin.lng),
      round(pin.lat),
    ])
}

/** Every POI's pin as NDJSON, batches of `[id, lng, lat]`, gzipped when the client accepts it */
export default defineHandler(async (event) => {
  const tuples = toTuples(await getPins())

  let index = 0
  const lines = new ReadableStream<string>({
    pull(controller) {
      if (index >= tuples.length) {
        controller.close()
        return
      }
      controller.enqueue(`${JSON.stringify(tuples.slice(index, index + BATCH_SIZE))}\n`)
      index += BATCH_SIZE
    },
  })

  const bytes = lines.pipeThrough(new TextEncoderStream())
  const gzip = getRequestHeader(event, 'accept-encoding')?.includes('gzip') ?? false

  return new Response(gzip
    ? bytes.pipeThrough(new CompressionStream('gzip'))
    : bytes, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Vary': 'Accept-Encoding',
      ...(gzip && { 'Content-Encoding': 'gzip' }),
    },
  })
})
