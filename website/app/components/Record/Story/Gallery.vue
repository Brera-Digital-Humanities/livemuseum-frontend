<template>
  <figure class="story-gallery">
    <div ref="emblaRef" class="embla gallery-single">
      <div class="embla__container">
        <figure
          v-for="{ image_url, alt, caption }, key in slides"
          :key
          class="embla__slide"
          :class="{ 'is-active': key === activeIndex, 'is-prev': key === activeIndex - 1, 'is-next': key === activeIndex + 1 }"
        >
          <div class="embla__slide__content">
            <img :src="image_url" :alt="alt ?? ''" loading="lazy">

            <p v-if="caption">
              {{ caption }}
            </p>
          </div>
        </figure>
      </div>

      <UiButton
        class="embla__prev"
        size="xl"
        variant="secondary"
        icon="chevron-left"
        @click="emblaApi?.goToPrev()"
      />

      <UiButton
        class="embla__next"
        size="xl"
        variant="secondary"
        icon="chevron-right"
        @click="emblaApi?.goToNext()"
      />
    </div>
    <figcaption v-if="caption">
      {{ caption }}
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import type { EmblaCarouselType } from 'embla-carousel'
import type { StoryGalleryBlock } from '#layers/api/shared/types/api'
import useEmblaCarousel from 'embla-carousel-vue'

const props = defineProps<Pick<StoryGalleryBlock, 'images' | 'caption'>>()

const slides = computed(() => props.images.filter((image): image is typeof image & { image_url: string } => !!image.image_url))

const activeIndex = ref(0)
const [emblaRef, emblaApi] = useEmblaCarousel(
  { align: 'start' },
  [],
)

const updateActiveIndex = (emblaApi: EmblaCarouselType) => {
  activeIndex.value = emblaApi.selectedSnap()
}

watch(emblaApi, (api) => {
  if (!api)
    return

  updateActiveIndex(api)
  api.on('select', updateActiveIndex)
  api.on('reinit', updateActiveIndex)
}, { immediate: true })
</script>

<style scoped>
.story-gallery {
  display: flex;
  flex-direction: column;
  gap: var(--app-gap);

  > figcaption {
    font-size: var(--ui-text-small);
    text-align: center;
  }
}

.gallery-single {
  --slide-peek: var(--app-padding);
  position: relative;
  margin-inline: calc(var(--app-padding) * -1);
  @supports not (margin-inline: 0) {
    margin-left: calc(var(--app-padding) * -1);
    margin-right: calc(var(--app-padding) * -1);
  }
  overflow: hidden;
}

.embla__container {
  display: flex;

  &:deep(.embla__slide) {
    flex: 0 0 100%;
    display: flex;
    justify-content: center;
    min-width: 0;
  }
}

.embla__slide__content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--app-gap);
  max-width: 100%;
  transition: transform 400ms ease;

  img {
    display: block;
    width: auto;
    max-width: 100%;
    max-height: 480px;
    object-fit: contain;

    @media (min-width: 768px) {
      max-height: 600px;
    }
  }

  p {
    max-width: 35ch;
    font-size: var(--ui-text-small);
    text-align: center;
  }
}

.embla__slide.is-active .embla__slide__content {
  transform: translateX(0);
}
.embla__slide.is-prev .embla__slide__content {
  transform: translateX(calc(50vw + var(--slide-peek) - 50%));
}
.embla__slide.is-next .embla__slide__content {
  transform: translateX(calc(-50vw - var(--slide-peek) + 50%));
}
</style>

<style>
.embla__prev,
.embla__next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.embla__prev {
  inset-inline-start: var(--app-gap);
  @supports not (inset-inline-start: 0) {
    left: var(--app-gap);
  }
}
.embla__next {
  inset-inline-end: var(--app-gap);
  @supports not (inset-inline-end: 0) {
    right: var(--app-gap);
  }
}
</style>
