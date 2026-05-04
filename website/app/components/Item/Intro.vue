<template>
  <section class="item-intro">
    <div class="item-intro__body">
      <p v-for="(p, i) in paragraphs" :key="i">
        {{ p }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ paragraphs: string[] }>()
</script>

<style lang="postcss" scoped>
.item-intro {
  display: flex;
  justify-content: center;
  padding: 64px var(--app-padding) 32px;
}

.item-intro__body {
  width: 100%;
  max-width: 678px;
  display: flex;
  flex-direction: column;
  gap: 1.5em;
  font-size: var(--text);
  font-weight: var(--medium);
  line-height: 1.5;
  color: var(--black);
}

.item-intro__body p {
  margin: 0;
}
</style>
