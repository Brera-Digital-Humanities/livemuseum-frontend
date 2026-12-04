<template>
  <div class="list">
    <!-- Still looking: don't claim "nothing nearby" before we know. -->
    <div v-if="loading && !candidates.length && !nearby.length" class="empty">
      <span class="spinner" aria-hidden="true" />
      <p>Cerco luoghi vicini…</p>
    </div>

    <template v-else-if="!candidates.length">
      <div class="empty">
        <p>Nessun luogo nel raggio di {{ RULES.CANDIDATES_RADIUS_M }} m.</p>
        <p v-if="nearby.length" class="sub">
          Forse è uno di questi luoghi vicini?
        </p>
      </div>
      <CandidateRow
        v-for="p in nearby"
        :key="p.id"
        :place="p"
        :selected="p.id === selectedId"
        @select="$emit('select', p.id)"
      />
      <div class="actions">
        <UiButton
          variant="accent"
          size="md"
          rounded
          label="Proponi nuovo luogo"
          icon="lucide:map-pin-plus"
          @click="$emit('propose')"
        />
        <UiButton
          variant="outline"
          size="md"
          rounded
          label="Annulla cattura"
          @click="$emit('cancel')"
        />
      </div>
    </template>

    <CandidateRow
      v-for="p in candidates"
      :key="p.id"
      :place="p"
      :selected="p.id === selectedId"
      :unlock="p.id === unlockableInRangeId && p.schedaType === 'unlockable'"
      :chip="chipFor(p)"
      @select="$emit('select', p.id)"
    />
  </div>
</template>

<script setup lang="ts">
import type { CandidateChip } from '~/components/CandidateRow.vue'
import type { CandidatePlace } from '~/composables/usePlaceMatch'
import { RULES } from '~/utils/rules'

const props = defineProps<{
  candidates: CandidatePlace[]
  // Fallback suggestions beyond the candidate radius (only when there are none inside).
  nearby: CandidatePlace[]
  loading: boolean
  selectedId: string | null
  unlockableInRangeId: string | null
}>()

defineEmits<{
  select: [id: string]
  cancel: []
  propose: []
}>()

function chipFor(p: CandidatePlace): CandidateChip | null {
  if (p.id === props.unlockableInRangeId && p.schedaType === 'unlockable') {
    return { label: 'da sbloccare', kind: 'unlock' }
  }
  if (p.distance <= RULES.STRONG_MATCH_M && p.id === props.selectedId) {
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
.empty .sub {
  margin: 0;
  color: var(--fg);
}
.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  padding: 8px 0;
}
</style>
