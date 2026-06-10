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
        <UiButton
          size="xs"
          rounded
          :variant="privacy === 'public' ? 'outline' : 'ghost'"
          :icon="{ collection: 'lucide', name: 'globe' }"
          label="pubblico"
          @click="privacy = 'public'"
        />
        <UiButton
          size="xs"
          rounded
          :variant="privacy === 'private' ? 'outline' : 'ghost'"
          :icon="{ collection: 'lucide', name: 'lock' }"
          label="privato"
          @click="privacy = 'private'"
        />
      </div>
      <div class="counter" :class="{ low: remaining < 50 }">
        {{ remaining }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RULES } from '~/utils/rules'

const caption = defineModel<string>('caption', { required: true })
const privacy = defineModel<'public' | 'private'>('privacy', { required: true })

const MAX = RULES.CAPTION_MAX_CHARS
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
.counter {
  font-size: 12px;
  color: var(--fg-dim);
  font-variant-numeric: tabular-nums;
}
.counter.low {
  color: var(--accent);
}
</style>
