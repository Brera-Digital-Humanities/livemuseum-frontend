<template>
  <section ref="root" class="item-story">
    <article
      v-for="section in sections"
      :id="section.id"
      :key="section.id"
      ref="sectionEls"
      class="item-story__section"
    >
      <h2 class="item-story__heading">
        {{ section.title }}
      </h2>

      <div class="item-story__blocks">
        <template v-for="(block, i) in section.blocks" :key="i">
          <div
            v-if="block.type === 'richtext'"
            class="item-story__prose item-story__prose--centered"
            v-html="block.html"
          />

          <div v-else-if="block.type === 'subsection'" class="item-story__subsection">
            <h3 class="item-story__subheading">
              {{ block.title }}
            </h3>
            <div class="item-story__prose" v-html="block.html" />
          </div>

          <div v-else-if="block.type === 'embeddedGallery'" class="item-story__embedded">
            <ItemEmbeddedGallery :items="block.items" :caption="block.caption" />
          </div>
        </template>
      </div>
    </article>

    <ItemStoryNav :sections :active-id="activeId" :visible="isInView" />
  </section>
</template>

<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'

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

defineProps<{ sections: StorySection[] }>()

const root = ref<HTMLElement>()
const sectionEls = ref<HTMLElement[]>([])
const activeId = ref<string>('')
const isInView = ref(false)

useIntersectionObserver(
  root,
  ([entry]) => {
    isInView.value = entry?.isIntersecting ?? false
  },
  { threshold: 0 },
)

useIntersectionObserver(
  sectionEls,
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.target instanceof HTMLElement)
        activeId.value = entry.target.id
    }
  },
  { rootMargin: '-30% 0px -60% 0px', threshold: 0 },
)
</script>

<style lang="postcss" scoped>
.item-story {
  position: relative;
  background-color: var(--story-bg);
  color: var(--black);
}

.item-story__section {
  padding-block: 256px;
  padding-inline: var(--app-padding);
  scroll-margin-top: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 144px;
}

.item-story__heading {
  margin: 0;
  max-width: 768px;
  font-family: 'Instrument Sans', sans-serif;
  font-weight: 600;
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1;
  letter-spacing: 0.1em;
  text-align: center;
  text-wrap: balance;
}

.item-story__blocks {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 64px;
  align-items: center;
}

.item-story__prose {
  width: 100%;
  max-width: 678px;
  font-size: var(--text);
  font-weight: var(--medium);
  line-height: 1.5;
  text-align: left;

  :deep(p) {
    margin: 0 0 1em;

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(strong) {
    font-weight: 700;
  }
}

.item-story__prose--centered {
  max-width: 768px;
}

.item-story__subsection {
  width: 100%;
  max-width: 678px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.item-story__subheading {
  margin: 0;
  font-family: 'Instrument Sans', sans-serif;
  font-weight: 600;
  font-size: clamp(24px, 3vw, 32px);
  line-height: 1;
  letter-spacing: 0.1em;
  text-align: left;
}

.item-story__embedded {
  width: 100vw;
  margin-left: calc(50% - 50vw);
}

@media (max-width: 767px) {
  .item-story__section {
    padding-block: 96px;
    gap: 64px;
  }

  .item-story__blocks {
    gap: 40px;
  }
}
</style>
