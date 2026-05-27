<template>
  <div class="actions">
    <button class="action" type="button" @click="onSave">
      <Icon name="lucide:bookmark" size="18" />
      <span>Salva</span>
    </button>
    <button class="action" type="button" @click="onShare">
      <Icon name="lucide:share" size="18" />
      <span>Condividi</span>
    </button>
    <NuxtLink to="/capture" class="action">
      <Icon name="lucide:camera" size="18" />
      <span>Aggiungi foto</span>
    </NuxtLink>

    <Transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { Place } from '#shared/types/place'

const props = defineProps<{ place: Place }>()

const toast = ref<string | null>(null)
function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => (toast.value = null), 2200)
}

function onSave() {
  // TODO Phase 6 — bookmarks need auth + users/my/bookmarks.
  showToast('Salvataggio disponibile a breve')
}

async function onShare() {
  const url = window.location.href
  if (navigator.share) {
    try {
      await navigator.share({ title: props.place.name, url })
    }
    catch { /* user cancelled */ }
    return
  }
  try {
    await navigator.clipboard.writeText(url)
    showToast('Link copiato')
  }
  catch {
    showToast(url)
  }
}
</script>

<style scoped>
.actions {
  position: relative;
  display: flex;
  gap: 8px;
}
.action {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px;
  border-radius: var(--radius);
  background: var(--bg-elev);
  border: 1px solid var(--line);
  color: var(--fg);
  font-size: 11px;
  text-decoration: none;
}
.action:active {
  background: var(--bg-elev-2);
}
.toast {
  position: fixed;
  left: 50%;
  bottom: 80px;
  transform: translateX(-50%);
  background: var(--bg-elev-2);
  color: var(--fg);
  padding: 10px 16px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  z-index: 50;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
