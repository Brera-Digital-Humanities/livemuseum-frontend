<template>
  <form @submit="onSubmit">
    <UiInput
      v-model="searchInput"
      size="xl"
      variant="outline"
      placeholder="Search…"
    />
    <UiButton
      type="submit"
      size="xl"
      variant="accent"
      :icon="{ collection: 'app', name: 'search' }"
    />
  </form>
</template>

<script setup lang="ts">
const searchInput = ref<string>()

function onSubmit(e: any) {
  e.preventDefault()
  // eslint-disable-next-line no-alert
  alert(searchInput.value)
}
</script>

<style lang="postcss" scoped>
form {
  display: flex;
  gap: 1px;
}
</style>
