<template>
  <article :id="snakeCase(id)" class="app-padding">
    <h2 class="title title-large">
      {{ title }}
    </h2>
    <Primitive
      v-for="{ type, value }, key in blocks"
      :key
      :as="resolveComponent(type)"
      :value
    />
  </article>
</template>

<script setup lang="ts">
import { snakeCase } from 'scule'
import { RecordEditorialGallery, RecordEditorialRichText } from '#components'

defineProps<{
  id: string
  title: string
  blocks: Array<{
    type: 'richtext'
    value: string
  } | {
    type: 'gallery'
    value: { src: string, alt?: string, caption?: string }[]
  }>
}>()

function resolveComponent(type: 'richtext' | 'gallery') {
  if (type === 'richtext')
    return RecordEditorialRichText
  if (type === 'gallery')
    return RecordEditorialGallery
}
</script>

<style lang="postcss" scoped>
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
  @supports not (margin-block: 0) {
    padding-top: 96px;
    padding-bottom: 96px;
  }

  h2 {
    text-align: center;
  }
}
</style>
