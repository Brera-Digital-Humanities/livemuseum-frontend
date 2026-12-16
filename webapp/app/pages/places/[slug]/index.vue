<template>
  <main class="place">
    <div v-if="pending && !place" class="state">
      Caricamento luogo…
    </div>

    <div v-else-if="error || !place" class="state state-error">
      <p>{{ error ?? 'Luogo non trovato' }}</p>
      <UiButton
        to="/"
        variant="outline"
        size="sm"
        rounded
        label="Torna alla home"
      />
    </div>

    <!-- Dispatch on schedaType (SCR-02/03/04). base + livemuseum share SchedaLivemuseum. -->
    <CommunityPlace
      v-else-if="place.schedaType === 'community'"
      :place="place"
      :photos="photos"
      :comments="comments"
    />
    <SchedaUnlockable
      v-else-if="place.schedaType === 'unlockable'"
      :place="place"
    />
    <SchedaLivemuseum
      v-else
      :place="place"
      :photos="photos"
      :comments="comments"
    />
  </main>
</template>

<script setup lang="ts">
import { hasPlaceId, placePath } from '~/utils/placeUrl'

const route = useRoute()
const router = useRouter()
const slug = computed(() => String(route.params.slug))

const { place, photos, comments, pending, error, load } = usePlace(slug)

// immediate → load() runs synchronously in setup, flipping `pending` true before
// first paint (so the loading state shows, not a "not found" flash); re-runs on nav.
watch(slug, () => load(), { immediate: true })

// Old slug-only URLs (/places/chiesa-di-san-marco) still open the place, but
// slugs aren't unique: switch the address to `/places/{id}-{slug}` so a
// refresh or a shared link keeps pointing at this exact place.
watch(place, (p) => {
  if (p?.id && !hasPlaceId(slug.value)) {
    void router.replace({
      path: placePath(p),
      query: route.query,
      hash: route.hash,
    })
  }
})
</script>

<style scoped>
.place {
  min-height: 100dvh;
}
.state {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: var(--fg-mute);
  text-align: center;
}
.state-error {
  color: var(--danger);
}
</style>
