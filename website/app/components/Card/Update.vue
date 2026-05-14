<template>
  <article class="card-update">
    <UiAspectRatio as="figure">
      <img v-if="image" v-bind="image">
    </UiAspectRatio>
    <div class="card-update__content">
      <NuxtLink :to class="stretched-link">
        <slot />
      </NuxtLink>
      <ul style="display: flex; gap: 4px; margin-top: auto;">
        <li v-for="label, key in labels" :key>
          <UiBadge :label size="sm" />
        </li>
      </ul>
    </div>
  </article>
</template>

<script setup lang="ts">
interface CardProp {
  to: string
  image?: {
    src: string
    alt: string
  }
  labels: string[]
}

defineProps<CardProp>()
</script>

<style lang="postcss" scoped>
.card-update {
  position: relative;
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: var(--app-gap);
  border-top: 1px solid var(--ui-neutral-solid);

  :deep(figure) {
    background-color: var(--ui-accent-solid);
    border-radius: var(--ui-radius);
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.card-update__content {
  display: flex;
  flex-direction: column;
  padding-top: 12px;
  padding-bottom: 8px;
}
</style>
