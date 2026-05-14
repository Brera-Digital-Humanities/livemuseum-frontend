<template>
  <article class="card-record">
    <slot name="header">
      <div class="card-record__header">
        {{ address }}
      </div>
    </slot>
    <UiAspectRatio as="figure" :ratio="4 / 3">
      <h2 class="title">
        {{ title }}
      </h2>
      <img v-if="image_url" :src="image_url" :alt="title">
    </UiAspectRatio>
  </article>
</template>

<script setup lang="ts">
import type { Record } from '#shared/types'

const props = defineProps<Record>()

const address = computed(() => {
  const parts: string[] = []

  if (props.fulladdress) {
    let base = props.fulladdress
    if (props.zipcode)
      base += ` (${props.zipcode})`

    parts.push(base)
  }
  else if (props.zipcode) {
    parts.push(props.zipcode)
  }

  if (props.province && props.province !== props.city)
    parts.push(props.province)
  else if (parts.length === 0 && props.city)
    parts.push(props.city)

  return parts.join(', ')
})
</script>

<style lang="postcss" scoped>
.card-record {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid var(--ui-neutral-solid);

  .AspectratioWrapper {
    margin-top: auto;
  }

  :deep(figure) {
    width: 100%;
    background-color: var(--ui-accent-solid);
    border-radius: var(--ui-radius);
    overflow: hidden;

    h2 {
      position: absolute;
      inset-inline: 12px;
      inset-block-end: 12px;
      @supports not (inset-inline: 0) {
        left: 12px;
        right: 12px;
        bottom: 12px;
      }
      padding: 1px 3px;
      background-color: var(--ui-neutral-background);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.card-record__header {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  font-size: var(--ui-text-small);
  text-align: right;
  line-height: 1.15;
  letter-spacing: 0.1em;
}
</style>
