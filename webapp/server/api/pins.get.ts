const BATCH_SIZE = 20_000

/**
 * Every POI's pin as NDJSON — one JSON array of `[id, lng, lat]` per line, in
 * batches so the map can draw while the rest arrives. Gzipped when accepted.
 */
export default defineEventHandler(async (event) => {
  const tuples = await getPins()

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
