// Server-side proxy for the Winter CMS API. The backend returns 403 to any
// request carrying an `Origin`/`Referer` header (no CORS for our origins), so
// the browser can't call it directly. Nitro forwards here with those headers
// stripped → the upstream sees a plain server request and responds 200.
export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig(event).public.apiBase
  if (!base) {
    throw createError({ statusCode: 503, statusMessage: 'API base not configured' })
  }

  // event.path is the full incoming path incl. query, e.g. /api/v1/pictures/list?lat=…
  const target = `${base}${event.path}`

  // Drop the headers that trip the upstream's origin check.
  delete event.node.req.headers.origin
  delete event.node.req.headers.referer

  return proxyRequest(event, target)
})
