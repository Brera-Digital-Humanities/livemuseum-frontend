<template>
  <article :id="navigation?.anchor" class="app-padding">
    <h2 class="title title-large">
      {{ title }}
    </h2>
    <Primitive
      v-for="block, key in blocks"
      :key
      :as="resolveComponent(block.type)"
      v-bind="block"
    />
  </article>
</template>

<script setup lang="ts">
import type { EditorialBlock } from '#shared/types/editorial'
import { RecordEditorialGallery, RecordEditorialRichText } from '#components'

interface EditorialSection {
  id: number
  title: string
  navigation: {
    label: string
    anchor: string
  }
  blocks: EditorialBlock[]
}

defineProps<EditorialSection>()

function resolveComponent(type: 'richtext' | 'gallery') {
  if (type === 'richtext')
    return RecordEditorialRichText
  if (type === 'gallery')
    return RecordEditorialGallery
}
</script>

<style scoped>
article {
  display: flex;
  flex-direction: column;
  gap: 96px;
  margin-block: 96px;
  @supports not (margin-block: 0) {
    margin-top: 96px;
    margin-bottom: 96px;
  }
  padding-block: 96px;
  @supports not (padding-block: 0) {
    padding-top: 96px;
    padding-bottom: 96px;
  }

  h2 {
    text-align: center;
  }
}
</style>
