<template>
  <header class="record-header">
    <h1 class="title app-padding">
      {{ title }}
    </h1>
    <div class="record-header__labels">
      <UiBadge :label="category_app" />
      <ul>
        <li v-if="region">
          <UiBadge :label="region" />
        </li>
        <li v-if="province || city">
          <UiBadge v-if="province && province !== city" :label="province" />
          <UiBadge v-if="city" :label="city" />
        </li>
      </ul>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { DatabaseRecord } from '#shared/types'

defineProps<Pick<DatabaseRecord, 'title' | 'category_app' | 'region' | 'province' | 'city'>>()
</script>

<style lang="postcss" scoped>
header {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 96px var(--app-padding) var(--app-gap);
  background-color: var(--bg-color);

  h1 {
    max-width: 25ch;
    margin: auto;
    font-size: clamp(var(--title-large), 5vw, 72px);
    text-align: center;
    line-height: 1;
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
