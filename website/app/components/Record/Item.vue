<template>
  <Primitive class="card-record" :as>
    <dt> {{ title }} </dt>
    <dd class="card-record__content">
      <slot />
    </dd>
  </Primitive>
</template>

<script setup lang="ts">
import type { PrimitiveProps } from 'reka-ui'

interface CardRecord extends Pick<PrimitiveProps, 'as'> {
  title: string
}

defineProps<CardRecord>()
</script>

<style lang="postcss" scoped>
.card-record {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: var(--app-gap);
  row-gap: 6px;
  font-size: var(--ui-text-small);
  line-height: 1.15;
  letter-spacing: 0.1em;
  border-top: 1px solid var(--ui-neutral-solid);

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: baseline;

    .card-record__content {
      justify-content: flex-end;
      align-items: baseline;
    }
  }

  .card-record__content {
    display: flex;
    flex-wrap: wrap;
    column-gap: 4px;
    row-gap: 2px;

    & > * {
      display: flex;
      flex-wrap: wrap;

      column-gap: 4px;
      row-gap: 2px;
    }

    :deep(li) {
      max-width: 100%;
    }
  }
}
</style>
