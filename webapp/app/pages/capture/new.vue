<template>
  <main class="new">
    <header class="header">
      <NuxtLink to="/capture" class="back" aria-label="Indietro">
        <Icon name="lucide:arrow-left" size="22" />
      </NuxtLink>
      <h1 class="title">
        nuovo luogo
      </h1>
      <span />
    </header>

    <!-- Submitted → in review -->
    <section v-if="submitted" class="done">
      <Icon name="lucide:clock" size="44" />
      <h2>Inviato per revisione</h2>
      <p>La proposta sarà valutata entro {{ RULES.MOD_SLA_HOURS }} ore. Riceverai l'esito.</p>
      <UiButton
        to="/"
        variant="primary"
        size="lg"
        rounded
        block
        label="Torna alla home"
      />
    </section>

    <form v-else class="form" @submit.prevent="onSubmit">
      <p class="lead">
        Che luogo vuoi segnalare?
      </p>

      <div v-if="capturedUrl" class="captured">
        <img :src="capturedUrl" alt="">
        <span>La tua foto verrà caricata con la proposta.</span>
      </div>

      <label class="field">
        <span>Nome *</span>
        <input
          v-model="name"
          type="text"
          required
          maxlength="120"
          placeholder="Es. Cappella di San Rocco"
        >
      </label>

      <label class="field">
        <span>Categoria *</span>
        <select v-model="categoryId" required>
          <option :value="null" disabled>Seleziona…</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name_it }}</option>
        </select>
      </label>

      <div class="field">
        <span>Posizione * <em>trascina il pin per posizionarlo</em></span>
        <div class="map-wrap">
          <ConfirmMap
            v-if="pin"
            :origin="pin"
            :current="pin"
            :candidates="[]"
            :selected-place-id="null"
            :constrain="false"
            @move="onPinMove"
          />
          <div v-else class="map-ph">
            In attesa della posizione…
          </div>
        </div>
        <p v-if="pin" class="coords">
          {{ pin.lat.toFixed(5) }}, {{ pin.lng.toFixed(5) }}
        </p>
      </div>

      <label class="field">
        <span>Descrizione</span>
        <textarea
          v-model="descr"
          rows="3"
          maxlength="500"
          placeholder="Opzionale, max 500 caratteri"
        />
      </label>

      <label class="field">
        <span>URL immagine</span>
        <input
          v-model="imageUrl"
          type="url"
          inputmode="url"
          placeholder="Opzionale — https://…"
        >
      </label>

      <label class="field">
        <span>Fonte (URL)</span>
        <input
          v-model="sourceUrl"
          type="url"
          inputmode="url"
          maxlength="512"
          placeholder="Opzionale — Wikipedia, sito istituzionale…"
        >
      </label>

      <!-- Dedup block -->
      <div v-if="duplicate" class="dup">
        <Icon name="lucide:alert-triangle" size="16" />
        <div>
          <strong>Esiste già un luogo con questo nome qui vicino.</strong>
          <NuxtLink :to="placePath(duplicate)">
            Vai a “{{ duplicate.name }}” →
          </NuxtLink>
          <p>Cambia il nome se è un luogo diverso.</p>
        </div>
      </div>

      <p v-if="error" class="error">
        {{ error }}
      </p>

      <button class="submit" type="submit" :disabled="!canSubmit || submitting">
        {{ submitting ? 'Invio…' : 'Invia per revisione' }}
      </button>
    </form>
  </main>
</template>

<script setup lang="ts">
import type { Place } from '#shared/types/place'
import { AuthRequiredError } from '~/composables/useEngagement'
import { ApiError } from '~/utils/api'
import { compressImage } from '~/utils/blob'
import { placePath } from '~/utils/placeUrl'
import { RULES } from '~/utils/rules'

definePageMeta({ name: 'capture-new' })

const ITALY_CENTER = { lat: 41.8719, lng: 12.5674 }

const session = useCaptureSession()
const geo = useAppGeolocation()
const { categories, loadCategories, findDuplicate, submit } = useProposePlace()
const { uploadFile } = usePictureUpload()

const pin = ref<{ lat: number, lng: number } | null>(
  session.session.value.currentCoords ?? geo.fix.value ?? null,
)

const capturedBlob = computed(() => session.session.value.photoBlob)
const capturedUrl = useObjectUrl(capturedBlob)

const name = ref('')
const categoryId = ref<number | null>(null)
const descr = ref('')
const imageUrl = ref('')
const sourceUrl = ref('')

const submitting = ref(false)
const submitted = ref(false)
const error = ref<string | null>(null)
const duplicate = ref<Place | null>(null)

const canSubmit = computed(() => !!name.value.trim() && categoryId.value != null && !!pin.value)

function onPinMove(c: { lat: number, lng: number }) {
  pin.value = c
}

onMounted(async () => {
  void loadCategories()
  if (!pin.value) {
    try {
      await geo.start()
    }
    catch { /* ignore */ }
    pin.value = geo.fix.value
      ? { lat: geo.fix.value.lat, lng: geo.fix.value.lng }
      : { ...ITALY_CENTER }
  }
})

async function onSubmit() {
  if (!canSubmit.value || submitting.value)
    return
  submitting.value = true
  error.value = null
  duplicate.value = null
  try {
    const dup = await findDuplicate(name.value, pin.value!)
    if (dup) {
      duplicate.value = dup
      return
    }
    // Upload the captured photo (if any) so the new place is born with a cover.
    let coverUrl = imageUrl.value.trim()
    if (!coverUrl && capturedBlob.value)
      coverUrl = await uploadFile(await compressImage(capturedBlob.value))
    const result = await submit({
      title: name.value.trim(),
      category: categoryId.value!,
      coords: pin.value!,
      descr: descr.value.trim(),
      imageUrl: coverUrl,
      sourceUrl: sourceUrl.value.trim(),
    })
    if (result.outcome === 'ok')
      submitted.value = true
    else if (result.outcome === 'duplicate')
      duplicate.value = result.place
    else
      error.value = 'Invio non riuscito. Riprova.'
  }
  catch (err) {
    if (err instanceof AuthRequiredError) {
      error.value = 'Accedi per proporre un luogo.'
    }
    else {
      error.value = err instanceof ApiError
        ? err.message
        : 'Invio non riuscito'
    }
  }
  finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.new {
  min-height: 100dvh;
  padding-bottom: 40px;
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
.title {
  text-align: center;
  font-size: 13px;
  font-weight: var(--bold);
  text-transform: lowercase;
}
.back {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-elev);
  display: grid;
  place-items: center;
  color: var(--fg);
  text-decoration: none;
}
.form {
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.lead {
  margin: 0;
  font-size: 15px;
  color: var(--fg-mute);
}
.captured {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 10px;
  background: var(--bg-elev);
  border-radius: var(--radius);
}
.captured img {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  object-fit: cover;
}
.captured span {
  font-size: 12px;
  color: var(--fg-mute);
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field > span {
  font-size: 13px;
  color: var(--fg-mute);
}
.field em {
  font-style: normal;
  color: var(--fg-dim);
}
.field input,
.field select,
.field textarea {
  background: var(--bg-elev);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  color: var(--fg);
  font-family: inherit;
  font-size: 15px;
  padding: 12px 14px;
  width: 100%;
}
.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--accent);
}
.field textarea {
  resize: vertical;
}
.map-wrap {
  height: 240px;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--bg-elev);
}
.map-ph {
  display: grid;
  place-items: center;
  height: 100%;
  color: var(--fg-dim);
  font-size: 13px;
}
.coords {
  margin: 0;
  font-size: 12px;
  color: var(--fg-dim);
  font-variant-numeric: tabular-nums;
}
.dup {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: rgba(255, 90, 90, 0.12);
  border: 1px solid rgba(255, 90, 90, 0.4);
  color: var(--danger);
}
.dup strong {
  display: block;
  font-size: 14px;
}
.dup a {
  color: var(--accent);
  font-size: 13px;
}
.dup p {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--fg-mute);
}
.error {
  margin: 0;
  color: var(--danger);
  font-size: 13px;
}
.submit {
  height: 52px;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--accent-fg);
  font-weight: var(--bold);
  font-size: 15px;
}
.submit:disabled {
  opacity: 0.5;
}
.done {
  padding: 80px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
  color: var(--fg);
}
.done h2 {
  margin: 0;
  font-size: 20px;
}
.done p {
  margin: 0;
  color: var(--fg-mute);
}
.done :deep(.ui-button) {
  margin-top: 16px;
  width: 100%;
  max-width: 320px;
}
</style>
