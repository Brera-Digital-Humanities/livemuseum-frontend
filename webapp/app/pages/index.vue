<template>
  <main class="home">
    <header class="header">
      <div class="brand-row">
        <h1 class="brand title">
          livemuseum
        </h1>
        <div class="account">
          <template v-if="auth.isLoggedIn.value">
            <span class="me">@{{ auth.account.value?.username }}</span>
            <button
              class="logout"
              type="button"
              aria-label="Esci"
              @click="auth.logout()"
            >
              <Icon name="lucide:log-out" size="16" />
            </button>
          </template>
          <NuxtLink v-else to="/auth/login" class="enter">
            Entra
          </NuxtLink>
        </div>
      </div>

      <div id="pnrr__container">
        <img src="/images/IT_Finanziato_dall_Unione_europea_RGB_WHITE.png" alt="Emblema dell’Unione Europea">
        <img src="/images/MIT_marchio esteso bianco.png" alt="Marchio del MIT">
        <img src="/images/italia-domani-tracciato.png" alt="Logo di ItaliaDomani">
      </div>

      <div class="search-row">
        <form class="search" @submit.prevent="onSearch">
          <Icon name="lucide:search" size="18" class="search-icon" />
          <input
            v-model="query"
            class="search-input"
            type="search"
            enterkeyhint="search"
            placeholder="Cerca luogo, città, categoria…"
            aria-label="Cerca"
          >
        </form>
        <NuxtLink to="/explore" class="map-btn" aria-label="Esplora la mappa">
          <Icon name="lucide:map" size="20" />
        </NuxtLink>
      </div>
    </header>

    <div class="geo-bar">
      <button
        class="geo-toggle"
        :class="{ on: geoEnabled }"
        type="button"
        @click="toggleGeo"
      >
        <Icon :name="geoEnabled ? 'lucide:navigation' : 'lucide:navigation-off'" size="15" />
        solo vicino a me
      </button>

      <div v-if="geoEnabled" class="radii">
        <button
          v-for="r in RULES.GEO_RADII_M"
          :key="r"
          class="radius"
          :class="{ active: radius === r }"
          type="button"
          @click="setRadius(r)"
        >
          {{ r < 1000 ? `${r} m` : `${r / 1000} km` }}
        </button>
      </div>
    </div>

    <p v-if="geoError" class="notice notice-warn">
      {{ geoError }}
    </p>

    <!-- Stream -->
    <section class="stream">
      <template v-if="items.length">
        <SnippetCard
          v-for="item in items"
          :key="item.id"
          :place="item.place"
          context="feed"
          :trigger-event="item.triggerEvent"
          :show-distance="geoEnabled"
          :distance-m="item.distanceM"
        />
      </template>

      <div v-else-if="loading" class="state">
        <span class="spinner" aria-hidden="true" />
        Caricamento stream…
      </div>
      <div v-else-if="error" class="state state-error">
        {{ error }}
        <UiButton
          variant="outline"
          size="sm"
          rounded
          label="Riprova"
          @click="refresh"
        />
      </div>
      <div v-else-if="outsideItaly" class="state">
        Sei fuori dall'area coperta: livemuseum raccoglie il patrimonio culturale italiano. Disattiva il filtro per esplorare.
      </div>
      <div v-else-if="geoEnabled" class="state">
        Nessuna attività entro {{ radius < 1000 ? `${radius} m` : `${radius / 1000} km` }}. Allarga il raggio o disattiva il filtro.
      </div>
      <div v-else class="state">
        Lo stream è vuoto. Inizia da <NuxtLink to="/capture">
          +
        </NuxtLink>.
      </div>

      <div v-if="loading && items.length" class="state">
        Carico altro…
      </div>
      <div v-if="loadingHighlights" class="loading-more" aria-live="polite">
        <span class="spinner" aria-hidden="true" />
        Carico luoghi in evidenza…
      </div>
      <div ref="sentinel" class="sentinel" />
    </section>
  </main>
</template>

<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { inItaly } from '~/utils/geo'
import { RULES } from '~/utils/rules'

definePageMeta({ name: 'home' })

const auth = useAuth()

const stream = useStream()
const { items, loading, loadingHighlights, done, error, geoEnabled, radius, refresh, loadMore, ensureLoaded } = stream

const geo = useAppGeolocation()
const geoError = ref<string | null>(null)

// GPS outside the Italian dataset → "near me" can't find anything at any radius,
// so the empty state says so rather than suggesting a wider radius.
const outsideItaly = computed(() => {
  const f = geo.fix.value
  return geoEnabled.value && !!f && !inItaly(f)
})

// Pre-fill last search query.
const lastQuery = useState<string>('search:lastQuery', () => '')
const query = ref(lastQuery.value)

function onSearch() {
  const q = query.value.trim()
  if (!q)
    return
  lastQuery.value = q
  navigateTo({ path: '/explore/list', query: { q } })
}

async function toggleGeo() {
  geoError.value = null
  if (geoEnabled.value) {
    geoEnabled.value = false
    geo.stop()
    await refresh()
    return
  }
  // turning on → need a fix first
  try {
    await geo.start()
  }
  catch {
    geoError.value = geo.error.value ?? 'Impossibile ottenere la posizione'
    return
  }
  if (!geo.fix.value) {
    geoError.value = geo.error.value ?? 'Posizione non disponibile'
    return
  }
  geoEnabled.value = true
  await refresh()
}

async function setRadius(r: number) {
  if (radius.value === r)
    return
  radius.value = r
  await refresh()
}

onMounted(() => {
  void ensureLoaded()
})

// Infinite scroll — load more when the sentinel approaches the viewport.
const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(
  sentinel,
  ([entry]) => {
    if (entry?.isIntersecting && !loading.value && !done.value)
      loadMore()
  },
  { rootMargin: '600px 0px' },
)
</script>

<style scoped>
.home {
  min-height: 100dvh;
  padding: 0 16px 96px;
}
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--bg);
  padding: max(16px, env(safe-area-inset-top)) 0 12px;
}
.brand-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}
.brand {
  font-size: 18px;
  margin: 0;
}
.account {
  display: flex;
  align-items: center;
  gap: 8px;
}
.enter {
  font-size: 13px;
  font-weight: var(--bold);
  color: var(--accent-fg);
  background: var(--accent);
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  text-decoration: none;
}
.me {
  font-size: 13px;
  color: var(--fg-mute);
  font-weight: var(--bold);
}
.logout {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--bg-elev);
  color: var(--fg-mute);
}
#pnrr__container {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 16px;
  width: 100%;
  max-width: 480px;
  margin-bottom: 32px;

  img {
    width: 100%;
    height: auto;
    max-width: 25%;
  }
}
.search-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
}
.map-btn {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg);
  display: grid;
  place-items: center;
  text-decoration: none;
}
.search-icon {
  position: absolute;
  left: 14px;
  color: var(--fg-dim);
  pointer-events: none;
}
.search-input {
  width: 100%;
  height: 44px;
  padding: 0 16px 0 42px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg);
  font-size: 14px;
  font-family: inherit;
}
.search-input:focus {
  outline: none;
  border-color: var(--accent);
}
.geo-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 12px 0;
}
.geo-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg-mute);
  font-size: 13px;
  font-weight: var(--bold);
}
.geo-toggle.on {
  background: var(--accent);
  color: var(--accent-fg);
  border-color: var(--accent);
}
.radii {
  display: flex;
  gap: 6px;
}
.radius {
  padding: 7px 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg-mute);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.radius.active {
  border-color: var(--accent);
  color: var(--accent);
}
.notice {
  margin: 0 0 12px;
  padding: 10px 14px;
  border-radius: var(--radius);
  font-size: 13px;
}
.notice-warn {
  background: rgba(255, 90, 90, 0.12);
  color: var(--danger);
}
.stream {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
@media (min-width: 720px) {
  .stream {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    align-items: start;
  }
}
.state {
  text-align: center;
  color: var(--fg-mute);
  padding: 48px 24px;
  border: 1px dashed var(--line);
  border-radius: var(--radius);
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}
.state a {
  color: var(--accent);
}
.state-error {
  color: var(--danger);
}
.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  color: var(--fg-mute);
  font-size: 13px;
}
.sentinel {
  height: 1px;
}
</style>
