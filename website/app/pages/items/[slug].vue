<template>
  <article v-if="item" class="item-page">
    <ItemHeader
      :image="item.header.image"
      :mask="item.header.mask"
      :title="item.title"
      :subtitle="item.subtitle"
      :caption="item.header.caption"
      :location="item.location"
    />

    <ItemIntro :paragraphs="item.intro" />

    <ItemMeta
      :top-rows="item.metaTop"
      :bottom-rows="item.metaBottom"
      :map="item.map"
    />

    <section class="item-page__gallery">
      <ItemGallery :items="item.gallery" />
    </section>

    <ItemStorytelling :sections="item.story" />

    <ItemCredits :author="item.credits.author" :groups="item.credits.groups" />

    <ItemRelated :items="item.related" />
  </article>
</template>

<script setup lang="ts">
interface Pill { text: string, href?: string }
interface MetaRow { label: string, value?: string, pills?: Pill[] }
interface ImageRef { src: string, alt: string }

interface RichTextBlock { type: 'richtext', html: string }
interface SubsectionBlock { type: 'subsection', title: string, html: string }
interface EmbeddedGalleryBlock {
  type: 'embeddedGallery'
  items: { src: string, alt: string, ratio?: string }[]
  caption?: string
}
type StoryBlock = RichTextBlock | SubsectionBlock | EmbeddedGalleryBlock

interface StorySection {
  id: string
  title: string
  navTitle?: string
  blocks: StoryBlock[]
}

interface Item {
  slug: string
  title: string
  subtitle: string
  location: string[]
  header: { image: ImageRef, mask?: string, caption?: string }
  intro: string[]
  metaTop: MetaRow[]
  metaBottom: MetaRow[]
  map: { center: [number, number], zoom: number, marker?: [number, number] }
  gallery: { src: string, alt: string, username?: string, ratio?: string }[]
  story: StorySection[]
  credits: { author: string, groups: { label: string, pills: Pill[] }[] }
  related: { slug: string, title: string, address: string }[]
}

const route = useRoute('items-slug')

const { data: item } = await useFetch<Item>(
  () => `/api/items/${route.params.slug}`,
  { key: `item-${route.params.slug}` },
)

if (!item.value)
  throw createError({ statusCode: 404, statusMessage: 'Scheda non trovata' })

useHead(() => ({
  title: item.value ? `${item.value.title} — Livemuseum` : 'Livemuseum',
  meta: item.value?.header.caption
    ? [{ name: 'description', content: item.value.header.caption }]
    : [],
}))
</script>

<style lang="postcss">
.item-page {
  margin-top: 0;
  background-color: var(--light);
}

.item-page__gallery {
  padding-block: 32px 96px;
  background-color: var(--light);
}

html {
  scroll-behavior: smooth;
}
</style>
