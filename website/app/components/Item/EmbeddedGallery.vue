<template>
  <div class="embedded-gallery">
    <UiCarousel
      :items
      :slides-per-view="1.4"
      spacing="20px"
      arrows
      align="center"
      :contain-scroll="false"
      class="embedded-gallery__carousel"
    >
      <template #default="{ item }">
        <figure class="embedded-gallery__photo" :style="{ aspectRatio: aspectRatio(item.ratio) }">
          <img :src="item.src" :alt="item.alt">
        </figure>
      </template>
    </UiCarousel>
    <p v-if="caption" class="embedded-gallery__caption">
      {{ caption }}
    </p>
  </div>
</template>

<script setup lang="ts">
interface GalleryItem {
  src: string
  alt: string
  ratio?: string
}

defineProps<{
  items: GalleryItem[]
  caption?: string
}>()

function aspectRatio(value?: string) {
  if (!value)
    return '4 / 3'
  return value.replace('/', ' / ')
}
</script>

<style lang="postcss" scoped>
.embedded-gallery {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.embedded-gallery__carousel {
  --slide-spacing: 20px;
  position: relative;
}

.embedded-gallery__carousel :deep(.CarouselViewport) {
  overflow: visible;
}

.embedded-gallery__carousel :deep(.CarouselControls) {
  position: absolute;
  inset: 0;
  margin: 0;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-inline: 32px;
  z-index: 2;
}

.embedded-gallery__carousel :deep(.CarouselButtons) {
  width: 100%;
  display: flex;
  justify-content: space-between;
  pointer-events: auto;
}

.embedded-gallery__carousel :deep(.CarouselButtons button) {
  background-color: var(--light);
  border: none;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--black);
}

.embedded-gallery__carousel :deep(.CarouselButtons button:disabled) {
  opacity: 0.5;
  cursor: default;
}

.embedded-gallery__photo {
  position: relative;
  height: clamp(360px, 56vw, 600px);
  margin: 0;
  overflow: hidden;
  background-color: rgba(34, 25, 25, 0.04);

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.embedded-gallery__caption {
  margin: 0;
  padding-inline: var(--app-padding);
  max-width: 384px;
  font-size: 13px;
  font-weight: var(--medium);
  line-height: 1.2;
  color: var(--black);
}
</style>
