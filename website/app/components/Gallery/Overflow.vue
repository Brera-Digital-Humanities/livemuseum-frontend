<template>
  <div ref="emblaRef" class="embla gallery-overflow">
    <div class="embla__container">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import useEmblaCarousel from 'embla-carousel-vue'
import { WheelGesturesPlugin } from 'embla-carousel-wheel-gestures'

const [emblaRef] = useEmblaCarousel({}, [
  WheelGesturesPlugin({ forceWheelAxis: 'x' }),
])
</script>

<style lang="postcss" scoped>
.embla__container {
  display: flex;
  gap: var(--app-gap);

  :deep(.embla__slide) {
    flex: 0 0 auto;
    min-width: 0;
    max-width: 100%;
  }
}
</style>
