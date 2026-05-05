<template>
  <article class="card-news">
    <slot name="header">
      <div class="card-news__header">
        <div style="display: flex; gap: 4px;">
          <UiBadge
            v-for="label in labels"
            :key="label"
            :label
            size="sm"
          />
        </div>
        <div v-if="date" class="date">
          {{ date }}
        </div>
      </div>
    </slot>
    <UiAspectRatio as="figure" :class="{ arc }">
      <img v-if="image" v-bind="image">
    </UiAspectRatio>
    <NuxtLink :to class="stretched-link">
      <slot />
    </NuxtLink>
  </article>
</template>

<script setup lang="ts">
interface CardProp {
  to: string
  labels: string[]
  image?: {
    src: string
    alt: string
  }
  arc?: boolean
  date?: string
}

withDefaults(defineProps<CardProp>(), {
  arc: true,
})
</script>

<style lang="postcss" scoped>
.card-news {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--app-gap);
  border-top: 1px solid var(--ui-neutral-solid);

  :deep(figure) {
    width: 100%;
    background-color: var(--ui-accent-solid);
    border-radius: var(--ui-radius);
    &.arc {
      border-top-left-radius: var(--ui-radius-full);
      border-top-right-radius: var(--ui-radius-full);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.card-news__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  font-size: var(--ui-text-small);
  line-height: 1.15;
  letter-spacing: 0.1em;
}
</style>
