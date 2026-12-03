<template>
  <article :id="anchor ?? undefined" class="story-section app-padding">
    <h2 v-if="title" class="title title-large">
      {{ title }}
    </h2>
    <template v-for="chunk, key in chunks" :key>
      <div v-if="chunk.kind === 'text'" class="prose story-section__text">
        <template v-for="block, index in chunk.blocks" :key="index">
          <component :is="block.level" v-if="block.type === 'heading' && block.text">
            {{ block.text }}
          </component>
          <div v-else-if="block.type === 'paragraph' && block.text" v-html="block.text" />
          <figure v-else-if="block.type === 'quote' && block.text" class="story-quote">
            <blockquote>{{ block.text }}</blockquote>
            <figcaption v-if="block.cite">
              {{ block.cite }}
            </figcaption>
          </figure>
          <table v-else-if="block.type === 'table' && block.rows.length" class="story-table">
            <caption v-if="block.caption">
              {{ block.caption }}
            </caption>
            <tbody>
              <tr v-for="row, rowKey in block.rows" :key="rowKey">
                <th scope="row">
                  {{ row.label }}
                </th>
                <td>{{ row.value }}</td>
              </tr>
            </tbody>
          </table>
        </template>
      </div>

      <RecordStoryGallery v-else-if="chunk.block.type === 'gallery'" :images="chunk.block.images" :caption="chunk.block.caption" />

      <figure
        v-else-if="chunk.block.type === 'image' && chunk.block.image_url"
        class="story-image"
        :class="`story-image--${chunk.block.size}`"
      >
        <img :src="chunk.block.image_url" :alt="chunk.block.alt ?? ''" loading="lazy">
        <figcaption v-if="chunk.block.caption" v-html="chunk.block.caption" />
      </figure>

      <div
        v-else-if="chunk.block.type === 'media_text'"
        class="story-media-text"
        :class="[`story-media-text--${chunk.block.image_position}`, `story-media-text--${chunk.block.image_width}`]"
      >
        <figure v-if="chunk.block.image_url">
          <img :src="chunk.block.image_url" :alt="chunk.block.alt ?? ''" loading="lazy">
          <figcaption v-if="chunk.block.caption" v-html="chunk.block.caption" />
        </figure>
        <div v-if="chunk.block.text" class="prose" v-html="chunk.block.text" />
      </div>
    </template>
  </article>
</template>

<script setup lang="ts">
import type { StorySection } from '~/utils/story'

defineProps<StorySection>()
</script>

<style scoped>
.story-section {
  display: flex;
  flex-direction: column;
  gap: 96px;
  padding-block: 96px;
  @supports not (padding-block: 0) {
    padding-top: 96px;
    padding-bottom: 96px;
  }

  > h2 {
    text-align: center;
  }
}

.story-section__text {
  width: 100%;
  max-width: 65ch;
  margin-inline: auto;
  @supports not (margin-inline: 0) {
    margin-left: auto;
    margin-right: auto;
  }
}

/* Top level: a `:deep()` nested in another rule needs a scoped element between the two */
.story-section__text h3,
.story-section__text h4 {
  font-weight: var(--bold);
  line-height: 1.15;
  letter-spacing: 0.1em;
}
.story-section__text h3 {
  font-size: var(--title);
  margin-top: 2em;
}
.story-section__text h4 {
  font-size: var(--text-large);
  margin-top: 1.5em;
}

/* The API's HTML (paragraphs, captions) */
.story-section :deep(a) {
  text-decoration: underline;
}
.story-section :deep(ul),
.story-section :deep(ol) {
  padding-left: 1.25em;
}
.story-section :deep(ul) {
  list-style: disc;
}
.story-section :deep(ol) {
  list-style: decimal;
}
.story-section :deep(li + li) {
  margin-top: 0.25em;
}

figcaption {
  font-size: var(--ui-text-small);
  text-align: center;
}

.story-quote {
  margin-block: 1.5em;
  text-align: center;

  blockquote {
    font-size: var(--title);
    font-weight: var(--bold);
    line-height: 1.25;
  }
  figcaption {
    margin-top: 0.5em;
  }
}

.story-table {
  width: 100%;
  font-size: var(--ui-text-small);
  border-collapse: collapse;

  caption {
    margin-bottom: 8px;
    text-align: left;
    font-weight: var(--bold);
  }
  th,
  td {
    padding: 6px 0;
    text-align: left;
    vertical-align: baseline;
    border-top: 1px solid var(--ui-neutral-solid);
  }
  th {
    width: 40%;
    padding-right: var(--app-gap);
    font-weight: var(--regular);
  }
}

.story-image {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--app-gap);
  width: 100%;
  margin-inline: auto;

  img {
    display: block;
    width: 100%;
    height: auto;
  }

  &.story-image--small {
    max-width: 480px;
  }
  &.story-image--standard {
    max-width: 960px;
  }
}

.story-media-text {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--app-padding);
  align-items: center;
  width: 100%;
  max-width: var(--app-content);
  margin-inline: auto;

  figure {
    display: flex;
    flex-direction: column;
    gap: var(--app-gap);

    img {
      display: block;
      width: 100%;
      height: auto;
    }
  }

  @media (min-width: 768px) {
    &.story-media-text--half {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    &.story-media-text--third {
      grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    }
    &.story-media-text--third.story-media-text--right {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    }
    &.story-media-text--right figure {
      order: 1;
    }
  }
}
</style>
