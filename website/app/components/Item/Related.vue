<template>
  <AppBlock divider class="app-padding item-related">
    <template #header>
      <h2 class="text-small uppercase">
        Schede correlate
      </h2>
    </template>
    <div class="item-related__grid">
      <article v-for="card in items" :key="card.slug" class="related-card">
        <div class="related-card__address">
          {{ card.address }}
        </div>
        <NuxtLink :to="`/items/${card.slug}`" class="related-card__cover stretched-link">
          <span class="related-card__title-pill">
            <span class="related-card__title">{{ card.title }}</span>
          </span>
        </NuxtLink>
      </article>
    </div>
  </AppBlock>
</template>

<script setup lang="ts">
interface RelatedItem {
  slug: string
  title: string
  address: string
}

defineProps<{ items: RelatedItem[] }>()
</script>

<style lang="postcss" scoped>
.item-related {
  background-color: var(--light);
}

.item-related__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--app-gap);

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.related-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid var(--black);
  padding-top: 8px;
}

.related-card__address {
  width: 100%;
  font-size: 13px;
  font-weight: var(--medium);
  letter-spacing: 0.1em;
  line-height: 1.2;
  text-align: right;
  color: var(--black);
}

.related-card__cover {
  position: relative;
  display: flex;
  align-items: flex-end;
  aspect-ratio: 512 / 384;
  padding: 12px;
  background-color: var(--accent-vivid);
  text-decoration: none;
  color: inherit;
}

.related-card__title-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 3px;
  background-color: var(--light);
  max-width: 100%;
}

.related-card__title {
  font-family: 'Instrument Sans', sans-serif;
  font-weight: 600;
  font-size: clamp(20px, 2vw, 32px);
  line-height: 1;
  letter-spacing: 0.1em;
  color: var(--black);
}
</style>
