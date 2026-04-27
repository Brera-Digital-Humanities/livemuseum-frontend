<template>
  <div class="editor">
    <textarea
      v-model="caption"
      :maxlength="MAX"
      placeholder="Aggiungi una didascalia (opzionale)"
      rows="3"
    />
    <div class="row">
      <div class="privacy">
        <button
          type="button"
          class="pchip"
          :class="{ active: privacy === 'public' }"
          @click="privacy = 'public'"
        >
          <Icon name="lucide:globe" size="14" /> pubblico
        </button>
        <button
          type="button"
          class="pchip"
          :class="{ active: privacy === 'private' }"
          @click="privacy = 'private'"
        >
          <Icon name="lucide:lock" size="14" /> privato
        </button>
      </div>
      <div class="counter" :class="{ low: remaining < 50 }">
        {{ remaining }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const caption = defineModel<string>('caption', { required: true })
const privacy = defineModel<'public' | 'private'>('privacy', { required: true })

const MAX = 500
const remaining = computed(() => MAX - caption.value.length)
</script>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
textarea {
  width: 100%;
  background: var(--bg-elev);
  color: var(--fg);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 12px 14px;
  font: inherit;
  resize: vertical;
}
textarea:focus {
  outline: none;
  border-color: var(--accent);
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.privacy {
  display: flex;
  gap: 6px;
}
.pchip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  background: var(--bg-elev);
  font-size: 12px;
  text-transform: lowercase;
  border: 1px solid transparent;
  color: var(--fg-mute);
}
.pchip.active {
  border-color: var(--accent);
  color: var(--accent);
}
.counter {
  font-size: 12px;
  color: var(--fg-dim);
  font-variant-numeric: tabular-nums;
}
.counter.low {
  color: var(--accent);
}
</style>
