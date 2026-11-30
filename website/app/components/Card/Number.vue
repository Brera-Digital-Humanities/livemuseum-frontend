<template>
  <figure ref="numberRef">
    <blockquote> {{ Math.round(animatedValue ?? 0) }}{{ item.suffix }} </blockquote>
    <figcaption>
      {{ item.label }}
    </figcaption>
  </figure>
</template>

<script lang="ts" setup>
import { TransitionPresets } from '@vueuse/core'

const props = defineProps<{
  label: string
  value: number
}>()

const item = computed(() => ({
  label: props.label,
  ...formatNumber(props.value),
}))

const number = useTemplateRef('numberRef')
const sourceValue = ref(0)
const animatedValue = useTransition(sourceValue, {
  duration: 2000,
  transition: TransitionPresets.easeOutCubic,
})

useIntersectionObserver(number, (entries) => {
  const entry = entries[0]
  if (entry?.isIntersecting) {
    if (sourceValue.value !== 0)
      return

    sourceValue.value = item.value.value
  }
}, { threshold: 0.5, rootMargin: '-48px' })

function formatNumber(n: number): { value: number, suffix: string } {
  if (n >= 1000) {
    return {
      value: Math.round(n / 1000),
      suffix: 'k',
    }
  }

  return { value: n, suffix: '' }
}
</script>

<style scoped>
figure {
  letter-spacing: 0.1em;

  blockquote {
    font-size: clamp(36px, 6vw, 72px);
    font-weight: var(--medium);
    line-height: 1.15;
    white-space: nowrap;
  }

  figcaption {
    font-size: var(--text);
  }
}
</style>
