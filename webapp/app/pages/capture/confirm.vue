<template>
  <main class="confirm">
    <header class="header">
      <NuxtLink to="/capture" class="back">
        <Icon name="lucide:arrow-left" size="22" />
      </NuxtLink>
      <h1 class="title">
        conferma
      </h1>
      <span />
    </header>

    <section class="photo">
      <img v-if="photoUrl" :src="photoUrl" alt="">
      <div v-if="state.originalCoords" class="overlay">
        <span class="dot" />
        coordinate rilevate · {{ state.originalCoords.lat.toFixed(5) }} · {{ state.originalCoords.lng.toFixed(5) }}
      </div>
    </section>

    <section class="block">
      <div class="caplet">
        conferma posizione
      </div>
      <div class="map-wrap">
        <ConfirmMap
          v-if="state.originalCoords && state.currentCoords"
          :origin="state.originalCoords"
          :current="state.currentCoords"
          :candidates="[...candidates, ...nearby]"
          :selected-place-id="state.selectedPlaceId"
          @move="onMapMove"
          @clamp="onMapClamp"
        />
      </div>
      <p class="hint">
        Puoi spostare il pin per maggiore precisione (max {{ RULES.PIN_DRAG_MAX_M }} m).
        <span v-if="pinDistanceFromOrigin > 0" class="hint-meta">
          spostamento: {{ Math.round(pinDistanceFromOrigin) }} m
        </span>
      </p>
    </section>

    <section class="block">
      <div class="caplet">
        candidati entro {{ RULES.CANDIDATES_RADIUS_M }} m
      </div>
      <CandidateList
        :candidates="candidates"
        :nearby="nearby"
        :loading="loadingCandidates"
        :selected-id="state.selectedPlaceId"
        :unlockable-in-range-id="unlockableInRange?.id ?? null"
        @select="session.selectPlace"
        @cancel="onCancel"
        @propose="onPropose"
      />
    </section>

    <section class="block">
      <CaptionEditor v-model:caption="caption" v-model:privacy="privacy" />
    </section>

    <div class="cta-bar">
      <UiButton
        class="publish"
        variant="primary"
        size="xl"
        rounded
        block
        :loading="publishing"
        :disabled="!canPublish || publishing"
        :label="publishing ? 'Pubblicazione…' : 'Conferma e pubblica'"
        @click="publish"
      />
    </div>

    <Transition name="fade">
      <div v-if="toast" class="toast">
        {{ toast }}
      </div>
    </Transition>
  </main>
</template>

<script setup lang="ts">
import { AuthRequiredError } from '~/composables/useEngagement'
import { RULES } from '~/utils/rules'

definePageMeta({ name: 'capture-confirm' })

const session = useCaptureSession()
const { session: state, canPublish, pinDistanceFromOrigin } = session

if (!state.value.photoBlob || !state.value.originalCoords) {
  await navigateTo('/capture')
}

const photoBlobRef = computed(() => state.value.photoBlob)
const photoUrl = useObjectUrl(photoBlobRef)

const currentCoords = computed(() => state.value.currentCoords)
const { candidates, nearby, loading: loadingCandidates, strongMatch, unlockableInRange } = usePlaceMatch(currentCoords)

watch(strongMatch, (m) => {
  if (m && state.value.selectedPlaceId == null) {
    session.selectPlace(m.id)
  }
}, { immediate: true })

// Drop the selection if it's no longer offered (pin moved away from it).
watch([candidates, nearby], ([list, extra]) => {
  const sel = state.value.selectedPlaceId
  if (sel && !list.some(c => c.id === sel) && !extra.some(c => c.id === sel)) {
    session.selectPlace(null)
  }
}, { deep: true })

const toast = ref<string | null>(null)
function showToast(msg: string, ms = 2400) {
  toast.value = msg
  setTimeout(() => {
    toast.value = null
  }, ms)
}

function onMapMove(c: { lat: number, lng: number }) {
  session.updatePinPosition(c)
}
function onMapClamp() {
  showToast(`Limite massimo ${RULES.PIN_DRAG_MAX_M} m dalla posizione originale`)
}
function onCancel() {
  session.reset()
  void navigateTo('/capture')
}
function onPropose() {
  // Keep the session (position + photo) so /capture/new can default to it.
  void navigateTo('/capture/new')
}

const publishing = ref(false)
async function publish() {
  if (!canPublish.value || publishing.value)
    return
  publishing.value = true
  try {
    await session.publish()
    await navigateTo('/capture/success')
  }
  catch (err) {
    if (err instanceof AuthRequiredError) {
      await navigateTo({
        path: '/auth/login',
        query: { redirect: '/capture/confirm' },
      })
      return
    }
    console.error(err)
    showToast('Errore in pubblicazione')
  }
  finally {
    publishing.value = false
  }
}

const caption = computed({
  get: () => state.value.caption,
  set: (v: string) => session.setCaption(v),
})
const privacy = computed({
  get: () => state.value.privacy,
  set: (v: 'public' | 'private') => session.setPrivacy(v),
})
</script>

<style scoped>
.confirm {
  min-height: 100dvh;
  padding-bottom: 110px;
  display: flex;
  flex-direction: column;
}
.header {
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: center;
  padding: max(16px, env(safe-area-inset-top)) 16px 12px;
  position: sticky;
  top: 0;
  background: var(--bg);
  z-index: 5;
}
.header .title {
  text-align: center;
  font-size: 13px;
  font-weight: var(--bold);
}
.back {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-elev);
  display: grid;
  place-items: center;
  text-decoration: none;
  color: var(--fg);
}
.photo {
  position: relative;
  margin: 0 16px;
  border-radius: var(--radius);
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: #000;
}
.photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.overlay {
  position: absolute;
  left: 12px;
  bottom: 12px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(6px);
  color: var(--fg);
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  letter-spacing: 0.04em;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-variant-numeric: tabular-nums;
}
.overlay .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ok);
}
.block {
  padding: 20px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.map-wrap {
  height: 320px;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--bg-elev);
}
.hint {
  margin: 0;
  font-size: 12px;
  color: var(--fg-mute);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.hint-meta {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
.cta-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 16px max(16px, env(safe-area-inset-bottom));
  background: linear-gradient(to top, var(--bg) 65%, transparent);
  z-index: 10;
}
.publish {
  width: 100%;
  height: 56px;
  font-size: 14px;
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
