<template>
  <header class="record-header">
    <FootprintModel :footprint="header.footprint" />
    <h1 class="title app-padding">
      {{ editorial_title ?? title }}
    </h1>
    <div class="record-header__labels">
      <UiBadge v-if="editorial_title" :label="title" />
      <ul>
        <li v-for="item, key in address" :key>
          <UiBadge :label="item" />
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  // eslint-disable-next-line vue/prop-name-casing
  editorial_title?: string
  address: string[]
  header: { caption?: string, footprint?: Footprint }
}>()
</script>

<style lang="postcss" scoped>
header {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 96px var(--app-padding) var(--app-gap);
  position: relative;

  background-color: var(--gray-11);
  color: var(--gray-2);

  h1 {
    max-width: 25ch;
    margin: auto;
    font-size: clamp(var(--title-large), 5vw, 72px);
    text-align: center;
    line-height: 1;

    position: relative;
    z-index: 100;
  }

  .record-header__labels {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--app-gap);
    transition: all 200ms ease-out;

    ul {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 0;
    }

    @media (min-width: 768px) {
      flex-direction: row;
      align-items: flex-end;

      ul {
        margin-left: auto;
        text-align: right;
      }
    }
  }
}
</style>
