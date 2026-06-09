<template>
  <header ref="el" class="dark record-header">
    <div ref="containerRef" class="record-header__container">
      <h1 class="title app-padding">
        {{ title }}
      </h1>
      <div
        class="record-header-cover"
        :style="{
          width: `${lerp(coverStartWidth, coverEndWidth, coverProgress)}px`,
          height: `${lerp(coverStartHeight, coverEndHeight, coverProgress)}px`,
          opacity: Number.isNaN(scrollPercentage) ? 0 : 1,
        }"
        data-allow-mismatch="style"
      >
        <!-- Remove load when we have DB sizes -->
        <img
          ref="imageRef"
          :src="image_url"
          :style="{ transform: `scale(${1 + coverProgress / 8})` }"
          @load="onHeaderImageLoad"
        >
      </div>
      <div class="record-header__labels" :style="{ transform: `translateY(-${height * 2 * coverProgress}%)`, opacity: Math.max(1 - (coverProgress * 4), 0) }">
        <UiBadge :label="category_app" />
        <ul>
          <li v-if="region">
            <UiBadge :label="region" />
          </li>
          <li v-if="province || city">
            <UiBadge v-if="province && province !== city" :label="province" />
            <UiBadge v-if="city" :label="city" />
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { DatabaseRecord } from '#shared/types'

defineProps<Pick<DatabaseRecord, 'title' | 'image_url' | 'category_app' | 'region' | 'province' | 'city'>>()

const el = useTemplateRef('el')
const container = useTemplateRef('containerRef')
const image = useTemplateRef<HTMLImageElement>('imageRef')
const { height } = useElementSize(el)
const { width: containerWidth, height: containerHeight } = useElementBounding(container)
const { y } = useWindowScroll()

const scrollPercentage = computed(() => Math.max(0, Math.min(y.value / (height.value / 2) * 100, 100)) / 100)
const coverProgress = computed(() => Number.isNaN(scrollPercentage.value) ? 0 : scrollPercentage.value)
const scrollOpacity = computed(() => 1 - (Number.isNaN(scrollPercentage.value) ? 0 : scrollPercentage.value))

// Calculate from DB sizes
const imageAspectRatio = shallowRef(1)
const coverStartHeight = computed(() => Math.max(containerHeight.value * 0.5, 384))
const coverStartWidth = computed(() => coverStartHeight.value * imageAspectRatio.value)
const coverEndWidth = computed(() => Math.max(0, containerWidth.value - 32)) // --app-padding * 2
const coverEndHeight = computed(() => Math.max(0, containerHeight.value - 24)) // --app-gap * 2

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress
}

/** Remove when we have DB sizes */
function updateImageAspectRatio(img: HTMLImageElement | null | undefined) {
  if (!img?.naturalWidth || !img.naturalHeight)
    return

  imageAspectRatio.value = img.naturalWidth / img.naturalHeight
}

function onHeaderImageLoad(event: Event) {
  updateImageAspectRatio(event.currentTarget as HTMLImageElement | null)
}

onMounted(() => updateImageAspectRatio(image.value))
/** Remove when we have DB sizes */
</script>

<style lang="postcss" scoped>
header {
  position: relative;
  height: 200vh;
  color: var(--ui-neutral-text);
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    @supports not (inset: 0) {
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }
    width: 100%;
    height: 100%;
    z-index: -1;
    background-color: var(--ui-neutral-background);
    opacity: v-bind(scrollOpacity);
  }
}

.record-header__container {
  position: sticky;
  top: 0;
  inset-inline: 0;
  @supports not (inset-inline: 0) {
    left: 0;
    right: 0;
  }
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 96px var(--app-padding) var(--app-gap);

  h1 {
    max-width: 25ch;
    margin: auto;
    font-size: clamp(var(--title-large), 5vw, 72px);
    text-align: center;
    line-height: 1;
  }

  .record-header-cover {
    position: absolute;
    top: 50%;
    left: 50%;
    max-width: calc(100% - var(--app-padding) * 2);
    max-height: calc(100% - var(--app-gap) * 2);
    transform: translate(-50%, -50%);
    transition: all 200ms ease-out;
    overflow: hidden;
    z-index: -1;
    &::before {
      content: '';
      position: absolute;
      inset: 0;
      @supports not (inset: 0) {
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
      }
      background-color: var(--black-a3);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 200ms ease-out;
    }
  }

  .record-header__labels {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--app-gap);
    transition: all 200ms ease-out;

    ul {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 0;
    }

    @media (min-width: 768px) {
      flex-direction: row;
      align-items: flex-end;

      ul {
        margin-left: auto;
        text-align: right;
      }
    }
  }
}
</style>
