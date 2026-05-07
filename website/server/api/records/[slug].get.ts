import type { ButtonProps } from '#layers/ui/app/types'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

interface ImageRef { src: string, alt?: string }
interface RichTextBlock { type: 'richtext', value: string }
interface GalleryBlock {
  type: 'gallery'
  value: Array<ImageRef & { caption?: string }>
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
  header: { image?: ImageRef, caption?: string }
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

  try {
    const content = await readFile(resolve(process.cwd(), 'public/data/records', `${slug}.json`), 'utf-8')
    return JSON.parse(content) as Item
  }
  catch {
    throw createError({ statusCode: 404, statusMessage: 'Scheda non trovata' })
  }
})
