import type { Footprint } from '../schede/[slug].get'

async function getBuildingGeoJSON(address: string) {
  try {
    // 1. Geocode the address using Nominatim
    const geocodeUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
    const geoData = await $fetch(geocodeUrl, {
      headers: { 'User-Agent': 'LiveMuseum/0.1' },
    }) as any

    if (geoData.length === 0)
      throw new Error('Address not found.')

    const { lat, lon } = geoData[0]

    // 2. Query Overpass API
    const overpassUrl = 'https://overpass-api.de/api/interpreter'
    const overpassQuery = `
            [out:json];
            (
              way["building"](around:15, ${lat}, ${lon});
              relation["building"](around:15, ${lat}, ${lon});
            );
            out geom;
        `

    const data = await $fetch(overpassUrl, {
      method: 'POST',
      body: `data=${encodeURIComponent(overpassQuery)}`,
    }) as { elements: Footprint[] }

    const el = data.elements[0] // Get the primary match

    if (!el) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Failed to fetch building',
      })
    }

    return el
  }
  catch (error) {
    console.error('Error fetching building:', error)
    return null
  }
}

export default defineEventHandler(async (event) => {
  const { title, address } = await readBody(event)

  console.log(title, address)

  // const footprint = await getBuildingGeoJSON([title, ...address].join(', '))

  const footprint = await getBuildingGeoJSON(title)

  console.log(footprint)

  // POST footprint to the entry in the database
  //   if (footprint) {
  //     await fetch('/api/footprint', {
  //       method: 'POST',
  //       body: {
  //         id,
  //         footprint,
  //       },
  //     })
  //   }

  return footprint
})
