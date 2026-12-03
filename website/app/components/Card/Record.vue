<template>
  <article class="card-record">
    <slot name="header">
      <div class="card-record__header">
        {{ address }}
      </div>
    </slot>
    <UiAspectRatio as="figure" :ratio="4 / 3">
      <NuxtLink :to="`/schede/${id}`" class="stretched-link">
        <h2 class="title">
          {{ title }}
        </h2>
      </NuxtLink>
      <img v-if="image_url" :src="image_url" :alt="title">
      <RecordHeaderFootprintModel
        v-else-if="footprint"
        :footprint="footprint"
        :scroll="1"
        :camera="[0, 10, 0]"
        :zoom="5"
        :color="0xFFFFFF"
      />
    </UiAspectRatio>
    <ul v-if="services?.length">
      <UiBadge
        v-for="service in services.slice(0, slice)"
        :key="service"
        as="li"
        size="sm"
        rounded
        padded
        variant="outline"
        :label="service"
      />
      <UiButton
        v-if="slice && services.length > slice"
        as="li"
        size="sm"
        rounded
        padded
        variant="outline"
        :icon="{ collection: 'app', name: 'plus' }"
        @click="slice = undefined"
      />
    </ul>
  </article>
</template>

<script setup lang="ts">
import type { Poi } from '#layers/api/shared/types/api'
import type { WithFootprint } from '#shared/types'

const props = defineProps<WithFootprint<Poi>>()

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

const slice = ref<number | undefined>(2)
</script>

<style scoped>
.card-record {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid var(--ui-neutral-solid);

  &:deep(figure) {
    width: 100%;
    background-color: var(--ui-accent-solid);
    border-radius: var(--ui-radius);
    overflow: hidden;

    @media (hover) {
      &:hover img {
        transform: scale(1.025);
      }
    }

    h2 {
      position: absolute;
      inset-inline: 8px;
      inset-block-end: 8px;
      @supports not (inset-inline: 0) {
        left: 8px;
        right: 8px;
        bottom: 8px;
      }
      padding: 1px 3px;
      background-color: var(--ui-neutral-background);
      z-index: 5;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 200ms ease-out;
    }
  }
}

.card-record__header {
  /* flex: 0 1 calc(1.15 * 2 * var(--ui-text-small)); */
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  font-size: var(--ui-text-small);
  text-align: right;
  line-height: 1.15;
  letter-spacing: 0.1em;
}

ul {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
</style>
