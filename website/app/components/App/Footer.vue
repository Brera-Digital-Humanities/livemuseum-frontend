<template>
  <footer>
    <div class="app-content">
      Copyright © {{ year }} livemuseum.it. Tutti i diritti riservati.
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<style lang="postcss" scoped>
footer {
  display: flex;
  justify-content: center;
  padding: 28px var(--app-padding);
  font-size: var(--text-small);
  text-align: center;
  border-top: 1px solid var(--ui-neutral-solid);
}
</style>
