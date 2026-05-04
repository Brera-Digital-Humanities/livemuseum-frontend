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
  text-align: center;
  padding: 16px 32px;
  font-size: var(--text-small);
  border-top: 1px solid var(--ui-neutral-solid);

  margin-top: auto;
}
</style>
