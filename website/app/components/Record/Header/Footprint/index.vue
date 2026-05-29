<template>
  <header ref="el" class="record-header">
    <div class="record-header__container">
      <h1 class="title app-padding">
        {{ editorial_title ?? title }}
      </h1>

      <div class="record-header-cover">
        <RecordHeaderFootprintModel rotate :scroll="scrollPercentage" :footprint="footprint" />
      </div>
      <div class="record-header__labels" :style="{ opacity: Math.max(1 - scrollPercentage * 4, 0) }">
        <UiBadge v-if="editorial_title" :label="title" variant="secondary" />
        <ul>
          <li v-for="item, key in address" :key>
            <UiBadge :label="item" variant="secondary" />
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { Footprint } from '#shared/types/footprint'

defineProps<{
  title: string
  // eslint-disable-next-line vue/prop-name-casing
  editorial_title?: string
  address: string[]
  footprint: Footprint
}>()

const el = useTemplateRef('el')
const { height } = useElementSize(el)
const { y } = useWindowScroll()
const { height: windowHeight } = useWindowSize()
const scrollPercentage = computed(() => {
  const range = height.value - windowHeight.value
  if (range <= 0)
    return 0
  return Math.max(0, Math.min(y.value / range, 1))
})
</script>

<style lang="postcss" scoped>
header {
  position: relative;
  height: 160vh;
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
    background-color: var(--bg-color);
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
    width: 100%;
    height: calc(100% - var(--app-gap) * 2);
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
      background-color: var(--bg-color);
    }

    @media (min-width: 768px) {
      min-height: max(50vh, 384px);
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
