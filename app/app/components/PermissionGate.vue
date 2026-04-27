<template>
  <div class="gate">
    <div class="card">
      <div class="title">
        {{ title }}
      </div>
      <p class="msg">
        {{ message }}
      </p>
      <UiButton
        v-if="ctaLabel"
        variant="primary"
        size="lg"
        rounded
        :label="ctaLabel"
        @click="$emit('retry')"
      />
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  message: string
  ctaLabel?: string
}>()

defineEmits<{
  retry: []
}>()
</script>

<style scoped>
.gate {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: grid;
  place-items: center;
  z-index: 1000;
  padding: 24px;
}
.card {
  background: var(--bg-elev);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 28px;
  max-width: 360px;
  width: 100%;
  text-align: center;
}
.title {
  font-size: 14px;
  margin-bottom: 12px;
  color: var(--accent);
}
.msg {
  color: var(--fg-mute);
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.5;
}
</style>
