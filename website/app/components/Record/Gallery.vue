<template>
  <UiCarousel
    :items
    :slides-per-view="3"
    spacing="20px"
    align="center"
    class="record-gallery"
    drag-free
  >
    <template #default="{ item }">
      <figure class="record-gallery__photo" :style="{ aspectRatio: `${item.width} / ${item.height}` }">
        <img :src="item.src" :alt="item.alt">
        <span v-if="item.username" class="record-gallery__user">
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
  width: number
  height: number
}

defineProps<{ items: GalleryItem[] }>()
</script>

<style lang="postcss" scoped>
.record-gallery {
  --slide-spacing: 20px;
  margin: auto 0;

  :deep(.CarouselControls) {
    padding-inline: var(--app-padding);
  }

  :deep(.CarouselContainer) {
    padding-left: var(--app-padding);
    padding-right: var(--app-padding);
  }

  :deep(.CarouselSlide) {
    flex: 0 0 auto;
  }

  :deep(.CarouselViewport) {
    overflow: hidden;
  }

  .record-gallery__photo {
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

  .record-gallery__user {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    display: inline-flex;
    align-items: center;
    padding: 0 6px;
    background-color: var(--ui-neutral-background);
    color: var(--ui-neutral-text);
    font-size: 13px;
    font-weight: var(--medium);
    letter-spacing: 0.1em;
    line-height: 1.2;
    height: 19px;
    opacity: 0;
    transition: opacity 0.2s ease;
    pointer-events: none;
  }

  .record-gallery__photo:hover .record-gallery__user,
  .record-gallery__photo:focus-within .record-gallery__user {
    opacity: 1;
  }

  @media (min-width: 1024px) {
    .record-gallery__photo {
      height: 640px;
    }
  }
  @media (max-width: 767px) {
    .record-gallery__photo {
      height: 320px;
    }
  }
}
</style>
