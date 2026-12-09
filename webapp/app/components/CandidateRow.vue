<template>
  <button
    class="row"
    :class="{ selected, unlock }"
    @click="$emit('select')"
  >
    <div class="row-main">
      <div class="row-name">
        {{ place.name }}
      </div>
      <div class="row-meta">
        <span class="cat">{{ place.category }}</span>
        <span class="sep">·</span>
        <span class="dist">a {{ Math.round(place.distance) }} m</span>
        <template v-if="chip">
          <span class="sep">·</span>
          <UiBadge
            size="xs"
            rounded
            :variant="chip.kind === 'unlock' ? 'accent' : 'soft'"
            :label="chip.label"
          />
        </template>
      </div>
    </div>
    <div class="row-icon">
      <Icon v-if="selected" name="lucide:check" size="20" />
    </div>
  </button>
</template>

<script setup lang="ts">
import type { CandidatePlace } from '~/composables/usePlaceMatch'

export interface CandidateChip {
  label: string
  kind: 'preselect' | 'unlock'
}

defineProps<{
  place: CandidatePlace
  selected: boolean
  unlock?: boolean
  chip?: CandidateChip | null
}>()

defineEmits<{
  select: []
}>()
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--bg-elev);
  border: 1px solid transparent;
  border-radius: var(--radius);
  text-align: left;
  width: 100%;
  transition:
    border-color 0.1s,
    background 0.1s;
}
.row:hover {
  background: var(--bg-elev-2);
}
.row.selected {
  border-color: var(--accent);
  background: rgba(255, 216, 74, 0.08);
}
.row.unlock {
  border-color: rgba(255, 216, 74, 0.4);
}
.row-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.row-name {
  font-weight: var(--bold);
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.row-meta {
  font-size: 12px;
  color: var(--fg-mute);
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.cat {
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.sep {
  color: var(--fg-dim);
}
.dist {
  font-variant-numeric: tabular-nums;
}
.row-icon {
  width: 24px;
  display: grid;
  place-items: center;
  color: var(--accent);
}
</style>
