<template>
  <div class="list">
    <div v-if="candidates.length === 0" class="empty">
      <p>Nessun luogo nel raggio di 50 m.</p>
      <button class="btn btn-ghost" @click="$emit('cancel')">
        Annulla cattura
      </button>
    </div>

    <button
      v-for="p in candidates"
      :key="p.id"
      class="row"
      :class="{ selected: p.id === selectedId, unlock: p.id === unlockableInRangeId && p.schedaType === 'unlockable' }"
      @click="$emit('select', p.id)"
    >
      <div class="row-main">
        <div class="row-name">
          {{ p.name }}
        </div>
        <div class="row-meta">
          <span class="cat">{{ categoryLabel(p.category) }}</span>
          <span class="sep">·</span>
          <span class="dist">a {{ Math.round(p.distance) }} m</span>
          <template v-if="chipFor(p)">
            <span class="sep">·</span>
            <span class="chip" :class="chipFor(p)!.kind">{{ chipFor(p)!.label }}</span>
          </template>
        </div>
      </div>
      <div class="row-icon">
        <Icon v-if="p.id === selectedId" name="lucide:check" size="20" />
      </div>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { CandidatePlace } from '~/composables/usePlaceMatch'

const props = defineProps<{
  candidates: CandidatePlace[]
  selectedId: string | null
  unlockableInRangeId: string | null
}>()

defineEmits<{
  select: [id: string]
  cancel: []
}>()

function categoryLabel(c: string) {
  return c
}

function chipFor(p: CandidatePlace): { label: string, kind: 'preselect' | 'unlock' } | null {
  if (p.id === props.unlockableInRangeId && p.schedaType === 'unlockable') {
    return { label: 'da sbloccare', kind: 'unlock' }
  }
  if (p.distance <= 10 && p.id === props.selectedId) {
    return { label: 'preselezionato', kind: 'preselect' }
  }
  return null
}
</script>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.empty {
  background: var(--bg-elev);
  padding: 24px;
  border-radius: var(--radius);
  text-align: center;
  color: var(--fg-mute);
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}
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
.chip {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  font-size: 10px;
  font-weight: var(--bold);
}
.chip.preselect {
  background: rgba(255, 216, 74, 0.15);
  color: var(--accent);
}
.chip.unlock {
  background: var(--accent);
  color: var(--accent-fg);
}
.row-icon {
  width: 24px;
  display: grid;
  place-items: center;
  color: var(--accent);
}
</style>
