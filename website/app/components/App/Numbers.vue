<template>
  <section ref="numbers">
    <figure v-for="(item, index) in items" :key="item.label" :class="{ 'is-visible': hasAnimated }">
      <blockquote> {{ Math.round(animatedValues[index] ?? 0) }}{{ item.suffix }} </blockquote>
      <figcaption>
        {{ item.label }}
      </figcaption>
    </figure>
  </section>
</template>

<script lang="ts" setup>
import { TransitionPresets } from '@vueuse/core'

const { data } = await useFetch('/api/statistics')

const items = computed(() => {
  if (!data.value)
    return []

  return [
    { ...formatNumber(data.value.tipologie), label: 'Tipologie' },
    { ...formatNumber(data.value.servizi), label: 'Servizi' },
    { ...formatNumber(data.value.schede), label: 'Schede' },
    { ...formatNumber(data.value.poi), label: 'Luoghi di interesse' },
  ]
})

const sourceValues = ref([0, 0, 0])
const animatedValues = useTransition(sourceValues, {
  duration: 2000,
  transition: TransitionPresets.easeOutCubic,
})

const numbersSection = useTemplateRef('numbers')
const hasAnimated = ref(false)
const sectionVisible = ref(false)
function triggerAnimation() {
  if (hasAnimated.value || items.value.length === 0)
    return

  hasAnimated.value = true
  sourceValues.value = items.value.map(item => item.value)
}

useIntersectionObserver(numbersSection, (entries) => {
  const entry = entries[0]
  if (entry?.isIntersecting) {
    sectionVisible.value = true
    triggerAnimation()
  }
}, { threshold: 0.5, rootMargin: '-48px' })

watch(items, () => {
  if (sectionVisible.value)
    triggerAnimation()
})

function formatNumber(n: number): { value: number, suffix: string } {
  if (n >= 1000)
    return { value: Math.round(n / 1000), suffix: 'k' }

  return { value: n, suffix: '' }
}
</script>

<style lang="postcss" scoped>
section {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--app-gap);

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

  @media (min-width: 1024px) {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }
}
</style>
