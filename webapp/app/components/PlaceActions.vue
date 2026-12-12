<template>
  <div class="actions">
    <button
      class="action"
      :class="{ active: saved }"
      type="button"
      :disabled="savingBookmark"
      :aria-pressed="saved"
      @click="onSave"
    >
      <Icon :name="saved ? 'lucide:bookmark-check' : 'lucide:bookmark'" size="18" />
      <span>{{ saved ? 'Salvato' : 'Salva' }}</span>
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
      <div v-if="toast" class="toast">
        {{ toast }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { Place } from '#shared/types/place'

const props = defineProps<{ place: Place }>()

const route = useRoute()
const router = useRouter()
const { isLoggedIn, setPlaceBookmark } = useEngagement()

// Saved-state is seeded by usePlace from the POI's inline bookmark list.
const saved = ref(props.place.viewer?.bookmarked ?? false)
const savingBookmark = ref(false)
watch(() => props.place.viewer?.bookmarked, (v) => {
  if (v != null && !savingBookmark.value)
    saved.value = v
})

const toast = ref<string | null>(null)
function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => (toast.value = null), 2200)
}

async function onSave() {
  if (!isLoggedIn.value) {
    navigateTo({
      path: '/auth/login',
      query: { redirect: route.fullPath },
    })
    return
  }
  if (savingBookmark.value)
    return
  const next = !saved.value
  saved.value = next // optimistic; rollback on failure
  savingBookmark.value = true
  try {
    await setPlaceBookmark(props.place.id, next)
    showToast(next ? 'Salvato nei tuoi luoghi' : 'Rimosso dai salvati')
  }
  catch {
    saved.value = !next
    showToast('Operazione non riuscita, riprova')
  }
  finally {
    savingBookmark.value = false
  }
}

async function onShare() {
  const path = router.resolve(`/places/${props.place.id}`).href
  const url = new URL(path, window.location.origin).href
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
.action.active {
  color: var(--accent);
  border-color: var(--accent);
}
.action:disabled {
  opacity: 0.6;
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
