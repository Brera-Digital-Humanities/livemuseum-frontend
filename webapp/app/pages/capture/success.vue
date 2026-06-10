<template>
  <main class="success">
    <header class="hero">
      <Icon name="lucide:check" size="48" />
      <h1 class="title">
        pubblicato
      </h1>
    </header>

    <div class="thumb">
      <img v-if="photoUrl" :src="photoUrl" alt="">
    </div>

    <p v-if="published?.placeName" class="place">
      a {{ published.placeName }}
    </p>

    <p v-if="published?.isFirstPhoto && published.placeName" class="unlock">
      Hai sbloccato <strong>{{ published.placeName }}</strong>!
    </p>

    <div class="ctas">
      <UiButton
        to="/capture"
        variant="outline"
        size="lg"
        rounded
        block
        label="Cattura un'altra"
      />
      <UiButton
        to="/"
        variant="primary"
        size="lg"
        rounded
        block
        label="Vedi la home"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
definePageMeta({ name: 'capture-success' })

// publish() leaves a snapshot of what was just published; nothing is persisted
// locally (the API is the source of truth). Direct visits fall back to home.
const { lastPublished: published } = useCaptureSession()

if (!published.value) {
  await navigateTo('/')
}

const blob = computed(() => published.value?.photoBlob ?? null)
const photoUrl = useObjectUrl(blob)
</script>

<style scoped>
.success {
  min-height: 100dvh;
  padding: max(40px, env(safe-area-inset-top)) 24px max(24px, env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  text-align: center;
}
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: var(--accent);
}
.thumb {
  width: 220px;
  aspect-ratio: 1 / 1;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--bg-elev);
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.place {
  font-weight: var(--bold);
  font-size: 18px;
  margin: 0;
}
.unlock {
  background: var(--accent);
  color: var(--accent-fg);
  padding: 12px 18px;
  border-radius: var(--radius);
  margin: 0;
  font-weight: var(--medium);
}
.ctas {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-width: 320px;
  margin-top: auto;
}
</style>
