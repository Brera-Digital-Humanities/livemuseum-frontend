import type { Picture } from '.'

interface GalleryBlock {
  id: number
  type: 'gallery'
  gallery: Picture[]
}

interface RichTextBlock {
  id: number
  type: 'richtext'
  content: string
}

type EditorialBlock = RichTextBlock | GalleryBlock

export interface EditorialSection {
  id: number
  title: string
  navigation: {
    label: string
    anchor: string
  }
  blocks: EditorialBlock[]
  credits: {
    colophon: string
    sources: {
      label: string
      url: string
    }[]

  }
}
