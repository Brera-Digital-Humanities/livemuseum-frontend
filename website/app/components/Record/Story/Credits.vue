<template>
  <section class="story-credits app-padding">
    <p v-if="author" class="author">
      Testo di {{ author }}
    </p>
    <div v-if="coverCaption" class="cover-caption" v-html="coverCaption" />
    <div v-for="group in groups" :key="group.label" class="sources">
      <h3>{{ group.label }}</h3>
      <ul>
        <li v-for="source in group.links" :key="source.url">
          <UiButton :to="source.url" :label="source.label || source.url" />
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Story } from '#layers/api/shared/types/api'

const props = defineProps<{
  author: Story['author']
  coverCaption: Story['cover_caption']
  sources: Story['sources']
  photoSources: Story['photo_sources']
}>()

const groups = computed(() => [
  { label: 'Fonti', links: props.sources },
  { label: 'Fonti fotografiche', links: props.photoSources },
].filter(({ links }) => links.length))
</script>

<style scoped>
section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--app-padding);
  padding-block: 96px;
  @supports not (padding-block: 0) {
    padding-top: 96px;
    padding-bottom: 96px;
  }

  .author {
    font-size: var(--text-large);
    font-weight: var(--bold);
    text-align: center;
  }

  .cover-caption {
    max-width: 65ch;
    font-size: var(--ui-text-small);
    text-align: center;
  }

  .sources {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: center;
    gap: var(--app-gap);

    h3 {
      font-size: var(--text);
      font-weight: var(--regular);
    }

    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  }
}

.story-credits :deep(a) {
  text-decoration: underline;
}
</style>
