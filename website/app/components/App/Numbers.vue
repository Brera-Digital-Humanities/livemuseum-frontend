<template>
  <section
    ref="numbers"
    class="numbers wide"
  >
    <h2 class="numbers-title">
      {{ title }}
    </h2>
    <div
      v-for="(item, index) in items"
      :key="item.label"
      class="number-item"
      :class="{ 'is-visible': hasAnimated }"
    >
      <span class="number-value">{{ Math.round(animatedValues[index] ?? 0) }}<span class="number-suffix">{{ item.suffix }}</span></span>
      <span class="number-label">
        {{ item.label }}
      </span>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { TransitionPresets, useTransition } from '@vueuse/core'

interface StatisticsResponse {
  summary: {
    datasets: number
    historical_records: number
    observations: number
    points_of_interest: number
    areas: number
    maps: number
    geometries: number
  }
}

defineProps<{
  title: string
}>()

const { data: statistics } = await useFetch<StatisticsResponse>(
  '/api/statistics',
)

function formatNumber(n: number): { value: number, suffix: string } {
  if (n >= 1000)
    return { value: Math.round(n / 1000), suffix: 'k' }
  return { value: n, suffix: '' }
}

const items = computed(() => {
  console.log(statistics)
  const s = statistics.value
  if (!s)
    return []
  return [
    { ...formatNumber(s.settori), label: 'Settori' },
    { ...formatNumber(s.servizi), label: 'Servizi' },
    { ...formatNumber(s.schede), label: 'Schede' },
    { ...formatNumber(s.poi), label: 'Luoghi di interesse' },
  ]
})

const sourceValues = ref([0, 0, 0])
const animatedValues = useTransition(sourceValues, {
  duration: 2000,
  transition: TransitionPresets.easeOutCubic,
})

const numbersSection = useTemplateRef<HTMLElement>('numbers')
const hasAnimated = ref(false)
const sectionVisible = ref(false)

function triggerAnimation() {
  if (hasAnimated.value || items.value.length === 0)
    return
  hasAnimated.value = true
  sourceValues.value = items.value.map(item => item.value)
}

useIntersectionObserver(
  numbersSection,
  (entries) => {
    const entry = entries[0]
    if (entry?.isIntersecting) {
      sectionVisible.value = true
      triggerAnimation()
    }
  },
  { threshold: 0.5, rootMargin: '-50px' },
)

watch(items, () => {
  if (sectionVisible.value)
    triggerAnimation()
})
</script>

<style lang="postcss">
.numbers {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  margin: 48px 0;

  .numbers-title {
    grid-column: 1 / -1;
    font-size: var(--ui-text-extralarge);
    font-weight: var(--bold);
    text-align: left;
    margin-bottom: var(--app-margin);
  }
  .number-item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    border: 1px solid var(--border-color);

    border-radius: var(--border-radius);
    padding: 16px;
    height: 140px;

    opacity: 0;
    transition: opacity 0.5s ease-out;

    &.is-visible {
      opacity: 1;
    }
  }
  .number-value {
    font-size: clamp(36px, 6vw, 72px);
    font-weight: var(--regular);
    color: var(--accent-12);

    line-height: 1;
  }
  .number-label {
    font-size: var(--text);
    font-weight: var(--regular);
    color: var(--accent-12);
    line-height: 1;
  }
}
</style>
