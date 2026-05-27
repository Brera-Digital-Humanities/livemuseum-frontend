<template>
  <UiBadge
    size="sm"
    rounded
    variant="soft"
    class="gps"
  >
    <span class="dot" :class="dotClass" />
    <span class="label">{{ label }}</span>
    <span v-if="fix" class="coords">{{ fix.lat.toFixed(5) }}, {{ fix.lng.toFixed(5) }}</span>
  </UiBadge>
</template>

<script setup lang="ts">
import type { GpsFix } from '#shared/types/capture'
import type { GeoStatus } from '~/composables/useGeolocation'

const props = defineProps<{
  fix: GpsFix | null
  status: GeoStatus
}>()

const dotClass = computed(() => {
  switch (props.status) {
    case 'active': return 'dot-ok'
    case 'low-accuracy': return 'dot-warn'
    case 'requesting': return 'dot-pulse'
    default: return 'dot-bad'
  }
})

const label = computed(() => {
  switch (props.status) {
    case 'active': return `GPS ${props.fix?.accuracy.toFixed(0) ?? '?'}m`
    case 'low-accuracy': return `GPS ~${props.fix?.accuracy.toFixed(0) ?? '?'}m`
    case 'requesting': return 'Acquisizione GPS…'
    case 'denied': return 'GPS negato'
    case 'unavailable': return 'GPS non disponibile'
    default: return 'GPS inattivo'
  }
})
</script>

<style scoped>
.gps {
  gap: 8px;
  background: rgba(0, 0, 0, 0.6);
  letter-spacing: 0.04em;
  backdrop-filter: blur(8px);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--fg-dim);
}
.dot-ok {
  background: var(--ok);
}
.dot-warn {
  background: var(--accent);
}
.dot-bad {
  background: var(--danger);
}
.dot-pulse {
  background: var(--accent);
  animation: pulse 1.2s infinite;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}
.label {
  font-weight: var(--bold);
}
.coords {
  color: var(--fg-mute);
  font-variant-numeric: tabular-nums;
}
</style>
