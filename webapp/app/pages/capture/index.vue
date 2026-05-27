<template>
  <main class="capture">
    <header class="bar top">
      <NuxtLink to="/" class="back">
        <Icon name="lucide:x" size="22" />
      </NuxtLink>
      <GpsIndicator :fix="geo.fix.value" :status="geo.status.value" />
    </header>

    <video
      ref="videoRef"
      class="preview"
      playsinline
      autoplay
      muted
    />

    <PermissionGate
      v-if="geo.status.value === 'denied' || geo.status.value === 'unavailable'"
      title="GPS richiesto"
      :message="geo.error.value ?? 'Per scattare devi abilitare la geolocalizzazione.'"
      cta-label="Riprova"
      @retry="bootstrap"
    >
      <UiButton
        variant="outline"
        size="lg"
        rounded
        label="Carica una foto"
        @click="open()"
      />
    </PermissionGate>

    <PermissionGate
      v-else-if="cam.status.value === 'denied' || cam.status.value === 'unavailable'"
      title="Fotocamera non disponibile"
      :message="cam.error.value ?? 'Abilita la fotocamera, oppure carica una foto dalla libreria.'"
      cta-label="Riprova fotocamera"
      @retry="bootstrap"
    >
      <UiButton
        variant="outline"
        size="lg"
        rounded
        label="Carica una foto"
        @click="open()"
      />
    </PermissionGate>

    <footer class="bar bottom">
      <button class="action" :disabled="busy" @click="open()">
        <Icon name="lucide:image" size="22" />
        <span>Carica</span>
      </button>
      <button class="shutter" :disabled="cantShoot || busy" @click="onShutter">
        <span class="shutter-inner" />
      </button>
      <button class="action" :disabled="cam.status.value !== 'active'" @click="cam.flip">
        <Icon name="lucide:refresh-cw" size="22" />
        <span>Flip</span>
      </button>
    </footer>

    <Transition name="fade">
      <div v-if="toast" class="toast">
        {{ toast }}
      </div>
    </Transition>

    <div v-if="uploadAlert" class="alert">
      <div class="alert-card">
        <p>{{ uploadAlert }}</p>
        <UiButton
          variant="primary"
          size="lg"
          rounded
          label="Capisco"
          @click="uploadAlert = null"
        />
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { extractExifGps } from '~/composables/useExif'
import { heicToJpeg, isHeic } from '~/utils/heic'
import { PHOTO_MAX_BYTES, RULES } from '~/utils/rules'

definePageMeta({ name: 'capture' })

const geo = useAppGeolocation()
const cam = useCamera()
const { videoRef } = cam
const session = useCaptureSession()

const { open, onChange } = useFileDialog({ accept: 'image/*', multiple: false })

const toast = ref<string | null>(null)
const busy = ref(false)
const uploadAlert = ref<string | null>(null)

function showToast(msg: string, ms = 2400) {
  toast.value = msg
  setTimeout(() => {
    toast.value = null
  }, ms)
}

async function bootstrap() {
  try {
    await geo.start()
  }
  catch {
    return
  }
  if (geo.status.value === 'active' || geo.status.value === 'low-accuracy') {
    try {
      await cam.start()
    }
    catch {}
  }
}

onMounted(bootstrap)
onBeforeUnmount(() => {
  cam.stop()
  geo.stop()
})

async function onShutter() {
  if (busy.value)
    return
  if (!geo.fix.value || geo.status.value === 'low-accuracy') {
    showToast('Attendi un GPS più preciso')
    return
  }
  if (cam.status.value !== 'active')
    return
  busy.value = true
  try {
    const blob = await cam.capture()
    session.initFromCamera(blob, geo.fix.value)
    cam.stop()
    await navigateTo('/capture/confirm')
  }
  catch (err) {
    console.error(err)
    showToast('Errore durante lo scatto')
  }
  finally {
    busy.value = false
  }
}

onChange(async (files) => {
  if (!files || files.length === 0)
    return
  if (files.length > 1)
    showToast('Solo una foto alla volta')
  const file = files[0]!
  if (file.size > PHOTO_MAX_BYTES) {
    uploadAlert.value = `Il file supera ${RULES.PHOTO_MAX_MB} MB.`
    return
  }
  busy.value = true
  try {
    const gps = await extractExifGps(file)
    if (!gps) {
      uploadAlert.value = 'Questa foto non contiene dati di posizione. Non posso caricarla.'
      return
    }
    let blob: Blob = file
    if (isHeic(file)) {
      try {
        blob = await heicToJpeg(file)
      }
      catch (err) {
        console.error('[heic] convert failed', err)
        uploadAlert.value = 'Impossibile leggere questa foto HEIC.'
        return
      }
    }
    session.initFromUpload(blob, gps)
    cam.stop()
    await navigateTo('/capture/confirm')
  }
  catch (err) {
    console.error(err)
    uploadAlert.value = 'Impossibile leggere questo file.'
  }
  finally {
    busy.value = false
  }
})

const cantShoot = computed(() =>
  cam.status.value !== 'active'
  || (geo.status.value !== 'active' && geo.status.value !== 'low-accuracy'),
)
</script>

<style scoped>
.capture {
  position: fixed;
  inset: 0;
  background: #000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.preview {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}
.bar {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
}
.bar.top {
  padding-top: max(16px, env(safe-area-inset-top));
}
.bar.bottom {
  margin-top: auto;
  padding: 24px 16px max(24px, env(safe-area-inset-bottom));
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent);
  gap: 16px;
  justify-content: space-between;
}
.back {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  display: grid;
  place-items: center;
  color: var(--fg);
  backdrop-filter: blur(6px);
  text-decoration: none;
}
.action {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--fg);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: var(--bold);
  opacity: 0.95;
}
.action:disabled {
  opacity: 0.4;
}
.shutter {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  border: 4px solid #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.shutter:disabled {
  opacity: 0.4;
}
.shutter-inner {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.08s;
}
.shutter:active:not(:disabled) .shutter-inner {
  transform: scale(0.9);
}

.alert {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: grid;
  place-items: center;
  padding: 24px;
  z-index: 1100;
}
.alert-card {
  background: var(--bg-elev);
  padding: 24px;
  border-radius: var(--radius);
  max-width: 360px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: center;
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
