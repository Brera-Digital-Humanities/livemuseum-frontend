<template>
  <section class="editorial--credits app-padding">
    <div class="colophon" v-html="colophon" />
    <div class="sources">
      <h3>Fonti</h3>
      <ul>
        <li v-for="source in sources" :key="source.url">
          <UiButton :to="source.url">
            {{ source.label }}
          </UiButton>
        </li>
      </ul>
    </div>
    <slot />
  </section>
</template>

<script setup lang="ts">
interface Credits {
  colophon: string
  sources: {
    label: string
    url: string
  }[]
}

defineProps<Credits>()
</script>

<style lang="postcss" scoped>
section {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;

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

  .colophon {
    text-align: center;
    font-size: var(--text-large);
    font-weight: var(--bold);
  }

  .sources {
    display: flex;
    flex-wrap: wrap;
    gap: var(--app-gap);
    justify-content: center;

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
</style>
