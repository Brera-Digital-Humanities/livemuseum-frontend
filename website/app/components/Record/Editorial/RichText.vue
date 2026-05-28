<template>
  <div class="prose" v-html="content" />
</template>

<script setup lang="ts">
defineProps<{
  content: string
}>()
</script>

<style lang="postcss" scoped>
div {
  width: 100%;
  max-width: 65ch;
  margin: 96px auto;

  :deep(h3) {
    font-size: var(--title);
    font-weight: var(--bold);
    line-height: 1.15;
    letter-spacing: 0.1em;
  }
}
</style>
