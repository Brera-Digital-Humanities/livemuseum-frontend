<template>
  <UiCarousel
    :items
    :slides-per-view="3"
    spacing="20px"
    drag-free
    align="start"
    class="item-gallery"
  >
    <template #default="{ item }">
      <figure class="item-gallery__photo" :style="{ aspectRatio: aspectRatio(item.ratio) }">
        <img :src="item.src" :alt="item.alt">
        <span v-if="item.username" class="item-gallery__user">
          {{ item.username }}
        </span>
      </figure>
    </template>
  </UiCarousel>
</template>

<script setup lang="ts">
interface GalleryItem {
  src: string
  alt: string
  username?: string
  ratio?: string
}

defineProps<{ items: GalleryItem[] }>()

function aspectRatio(value?: string) {
  if (!value)
    return '1 / 1'
  return value.replace('/', ' / ')
}
</script>

<style lang="postcss" scoped>
.item-gallery {
  --slide-spacing: 20px;
  width: 100%;
}

.item-gallery :deep(.CarouselContainer) {
  padding-left: clamp(40px, 14vw, 200px);
  padding-right: var(--app-padding);
}

.item-gallery :deep(.CarouselSlide) {
  flex: 0 0 auto;
}

.item-gallery :deep(.CarouselViewport) {
  overflow: hidden;
}

.item-gallery :deep(.CarouselControls) {
  display: none;
}

.item-gallery__photo {
  position: relative;
  height: 480px;
  margin: 0;
  overflow: hidden;
  background-color: var(--accent-3);

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.item-gallery__user {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  background-color: var(--light);
  color: var(--black);
  font-size: 13px;
  font-weight: var(--medium);
  letter-spacing: 0.1em;
  line-height: 1.2;
  height: 19px;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.item-gallery__photo:hover .item-gallery__user,
.item-gallery__photo:focus-within .item-gallery__user {
  opacity: 1;
}

@media (max-width: 767px) {
  .item-gallery__photo {
    height: 320px;
  }
}
</style>
