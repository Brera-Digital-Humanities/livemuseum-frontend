import type { StoryBlock, StoryGalleryBlock, StoryImageBlock, StoryMediaTextBlock } from '#layers/api/shared/types/api'

export type StoryMediaBlock = StoryImageBlock | StoryGalleryBlock | StoryMediaTextBlock
export type StoryTextBlock = Exclude<StoryBlock, StoryMediaBlock>

/** A section's body: text blocks in a row read as one column, a media block stands on its own */
export type StoryChunk
  = | { kind: 'text', blocks: StoryTextBlock[] }
    | { kind: 'media', block: StoryMediaBlock }

export interface StorySection {
  /** The `h2` heading that opens it; the blocks before the first one have none */
  title: string | null
  anchor: string | null
  chunks: StoryChunk[]
}

const STORY_BLOCK_TYPES = new Set<StoryBlock['type']>([
  'heading',
  'paragraph',
  'image',
  'gallery',
  'media_text',
  'quote',
  'table',
])
const MEDIA_BLOCK_TYPES = new Set<StoryBlock['type']>(['image', 'gallery', 'media_text'])

function toAnchor(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** A story's blocks split into sections at each `h2`, skipping the block types this site doesn't know */
export function storySections(blocks: StoryBlock[]): StorySection[] {
  const sections: StorySection[] = []
  const anchors = new Set<string>()
  let section: StorySection | undefined

  for (const block of blocks) {
    if (!STORY_BLOCK_TYPES.has(block.type))
      continue

    if (block.type === 'heading' && block.level === 'h2') {
      const title = block.text?.trim() || null
      let anchor = title
        ? toAnchor(title) || 'sezione'
        : null
      if (anchor) {
        const base = anchor
        for (let i = 2; anchors.has(anchor); i++)
          anchor = `${base}-${i}`
        anchors.add(anchor)
      }

      section = { title, anchor, chunks: [] }
      sections.push(section)
      continue
    }

    if (!section) {
      section = { title: null, anchor: null, chunks: [] }
      sections.push(section)
    }

    if (MEDIA_BLOCK_TYPES.has(block.type)) {
      section.chunks.push({ kind: 'media', block: block as StoryMediaBlock })
      continue
    }

    const last = section.chunks.at(-1)
    if (last?.kind === 'text') {
      last.blocks.push(block as StoryTextBlock)
    }
    else {
      section.chunks.push({
        kind: 'text',
        blocks: [block as StoryTextBlock],
      })
    }
  }

  return sections.filter(({ title, chunks }) => title || chunks.length)
}
