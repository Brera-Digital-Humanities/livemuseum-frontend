<template>
  <main class="saved">
    <header class="bar">
      <h1 class="title">
        Salvati
      </h1>
    </header>

    <!-- Not logged in -->
    <div v-if="!auth.isLoggedIn.value" class="state">
      <Icon name="lucide:bookmark" size="32" />
      <p>Accedi per vedere i luoghi e le foto che salvi.</p>
      <UiButton
        :to="loginLink"
        variant="accent"
        size="md"
        rounded
        label="Entra"
      />
    </div>

    <!-- First load -->
    <div v-else-if="pending && !loaded" class="state">
      <Icon name="lucide:loader-circle" size="28" class="spin" />
      <p>Caricamento dei salvati…</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="state">
      <Icon name="lucide:triangle-alert" size="28" />
      <p>{{ error }}</p>
      <button class="retry" @click="load">
        Riprova
      </button>
    </div>

    <!-- Nothing saved at all -->
    <div v-else-if="isEmpty" class="state">
      <Icon name="lucide:bookmark" size="32" />
      <p>Non hai ancora salvato nulla.<br>Tocca il segnalibro su un luogo o una foto.</p>
    </div>

    <!-- Content -->
    <template v-else>
      <nav class="tabs">
        <button :class="{ active: tab === 'places' }" @click="tab = 'places'">
          Luoghi <span>{{ places.length }}</span>
        </button>
        <button :class="{ active: tab === 'photos' }" @click="tab = 'photos'">
          Foto <span>{{ photos.length }}</span>
        </button>
        <button v-if="folders.length" :class="{ active: tab === 'folders' }" @click="tab = 'folders'">
          Cartelle <span>{{ folders.length }}</span>
        </button>
      </nav>

      <section v-if="tab === 'places'" class="pane">
        <p v-if="!places.length" class="empty">
          Nessun luogo salvato.
        </p>
        <div v-else class="list">
          <SnippetCard
            v-for="p in places"
            :key="p.id"
            :place="p"
            context="list"
          />
        </div>
      </section>

      <section v-else-if="tab === 'photos'" class="pane">
        <p v-if="!photos.length" class="empty">
          Nessuna foto salvata.
        </p>
        <div v-else class="grid">
          <NuxtLink
            v-for="ph in photos"
            :key="ph.id"
            :to="`/photos/${ph.id}`"
            class="cell"
          >
            <img :src="ph.url" :alt="ph.caption ?? ''" loading="lazy">
          </NuxtLink>
        </div>
      </section>

      <section v-else class="pane">
        <ul class="folders">
          <li v-for="f in folders" :key="f.id" class="folder">
            <Icon name="lucide:folder" size="18" />
            <span>{{ f.name }}</span>
          </li>
        </ul>
        <p class="hint">
          L'apertura delle cartelle arriverà a breve.
        </p>
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
// SCR-13 Salvati. Read view over GET /users/my/bookmarks ({ pois, pictures,
// folders }). Mappe / Itinerari are spec'd but have no API yet — omitted.
definePageMeta({ name: 'saved' })

const auth = useAuth()
const route = useRoute()
const loginLink = computed(() => ({ path: '/auth/login', query: { redirect: route.fullPath } }))

const { places, photos, folders, loaded, pending, error, load } = useSaved()
const tab = ref<'places' | 'photos' | 'folders'>('places')
const isEmpty = computed(() =>
  loaded.value && !places.value.length && !photos.value.length && !folders.value.length,
)

onMounted(() => {
  if (auth.isLoggedIn.value)
    load()
})
</script>

<style scoped>
.saved {
  min-height: 100dvh;
  padding-bottom: 96px;
}
.bar {
  padding: max(16px, env(safe-area-inset-top)) 16px 12px;
}
.title {
  font-size: 18px;
  margin: 0;
}
.tabs {
  display: flex;
  gap: 8px;
  padding: 4px 16px 12px;
  position: sticky;
  top: 0;
  background: var(--bg);
  z-index: 2;
}
.tabs button {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  background: var(--bg-elev);
  color: var(--fg-mute);
  font-size: 13px;
  font-weight: var(--bold);
}
.tabs button.active {
  background: var(--accent);
  color: var(--accent-fg);
}
.tabs button span {
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}
.pane {
  padding: 0 16px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
}
.cell {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-elev);
}
.cell img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.folders {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.folder {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  background: var(--bg-elev);
  border-radius: var(--radius);
  color: var(--fg);
  font-size: 15px;
}
.hint {
  margin: 16px 0 0;
  font-size: 12px;
  color: var(--fg-dim);
  text-align: center;
}
.empty {
  color: var(--fg-mute);
  text-align: center;
  padding: 40px 0;
  font-size: 14px;
}
.state {
  text-align: center;
  color: var(--fg-mute);
  padding: 60px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}
.retry {
  color: var(--accent);
  font-size: 14px;
  font-weight: var(--bold);
}
.spin {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
