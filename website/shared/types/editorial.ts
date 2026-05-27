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

interface EditorialSection {
  id: number
  title: string
  navigation: {
    label: string
    anchor: string
  }
  blocks: EditorialBlock[]
}

export interface Editorial {
  sections: EditorialSection[]
  credits: {
    colophon: string
    sources: {
      label: string
      url: string
    }[]
  }
}
