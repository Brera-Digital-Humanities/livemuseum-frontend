<template>
  <div class="card-news">
    <slot name="header">
      <div class="card-news__header">
        <div class="labels">
          <span v-for="label in labels" :key="label">{{ label }}</span>
        </div>
        <div v-if="date" class="date">
          {{ date }}
        </div>
      </div>
    </slot>
    <figure :class="{ arc }">
      <img v-if="image" :src="image.src" :alt="image.alt">
    </figure>
    <component :is="as" class="card-news__title">
      <NuxtLink :to="to" class="stretched-link">
        {{ title }}
      </NuxtLink>
    </component>
  </div>
</template>

<script setup lang="ts">
interface CardProp {
  image?: {
    src: string
    alt: string
  }
  title: string
  to: string
  labels: string[]
  as?: string
  arc?: boolean
  date?: string

}

withDefaults(defineProps<CardProp>(), {
  as: 'h3',
  arc: true,
})
</script>

<style lang="postcss" scoped>
.card-news {
  position: relative;
  border-top: 1px solid var(--black);

  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 320px;

  &__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    font-size: var(--text-mini);
  }

  figure {
    &.arc {
      border-radius: 240px 240px 0 0;
    }

    width: 100%;
    aspect-ratio: 1;

    background-color: var(--accent);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__title {
    font-size: var(--text);
    font-weight: var(--bold);
    letter-spacing: 0.1em;
    line-height: 1.2;

    margin-block: 0;
  }

  .labels {
    margin-top: auto;
    display: flex;
    gap: 4px;

    font-size: var(--text-mini);
    font-weight: var(--medium);

    span {
      background-color: var(--black);
      color: var(--white);
      padding: 2px;
      border-radius: 2px;
    }
  }
}
</style>
