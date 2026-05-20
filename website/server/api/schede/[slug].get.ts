import type { ButtonProps } from '#layers/ui/app/types'

interface ImageRef { src: string, alt?: string }
interface RichTextBlock { type: 'richtext', value: string }
interface GalleryBlock {
  type: 'gallery'
  value: Array<ImageRef & { caption?: string }>
}

export interface Coords {
  lat: number
  lon: number
}

export interface Footprint {
  id: number
  bounds: {
    minlat: number
    minlon: number
    maxlat: number
    maxlon: number
  }
  type: 'way' | 'relation'
  geometry?: Coords[]
  members: Array<{
    type: string
    role: 'inner' | 'outer'
    geometry: Coords[]
  }>
  tags: { [key: string]: string }
}

export interface StorySection {
  id: string
  title: string
  blocks: Array<RichTextBlock | GalleryBlock>
}
interface Item {
  id: string
  slug: string
  title: string
  editorial_title?: string
  address: string[]
  location: [number, number]
  header: { image?: ImageRef, footprint?: Footprint, caption?: string }
  intro: string[]
  details: {
    label: string
    content: Array<string | ButtonProps>
    type?: 'top' | 'bottom'
  }[]
  gallery: { src: string, alt: string, username?: string }[]
  editorial: StorySection[]
  // credits: { author: string, groups: { label: string, pills: Pill[] }[] }
  // related: { slug: string, title: string, address: string }[]
}

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !/^[a-z0-9-]+$/i.test(slug))
    throw createError({ statusCode: 400, statusMessage: 'Slug non valido' })

  const content = await useStorage('assets:server').getItem<Item>(`${slug}.json`)
  if (!content)
    throw createError({ status: 404, statusText: 'Scheda non trovata' })

  if (!content.header?.footprint) {
    const footprint = await $fetch('/api/footprint', {
      method: 'POST',
      body: {
        title: content.title,
        address: content.address,
      },
    }) as Footprint

    if (footprint) {
      content.header.footprint = footprint
    }
  }

  return content
})
