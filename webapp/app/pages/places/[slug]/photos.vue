<template>
  <main class="gallery">
    <header class="bar">
      <NuxtLink :to="`/places/${slug}`" class="back" aria-label="Indietro">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <span class="count">{{ totalCount }} foto · {{ place?.name ?? '' }}</span>
    </header>

    <div class="sorts">
      <button :class="{ active: sort === 'top' }" @click="sort = 'top'">più amate</button>
      <button :class="{ active: sort === 'recent' }" @click="sort = 'recent'">recenti</button>
      <button :class="{ active: sort === 'mine' }" @click="sort = 'mine'">mie</button>
    </div>

    <div v-if="pending" class="state">Caricamento foto…</div>

    <div v-else-if="sort === 'mine'" class="state">
      Accedi per vedere le tue foto.
    </div>

    <div v-else-if="!sorted.length" class="state">
      <p>Ancora nessuna foto.</p>
      <UiButton to="/capture" variant="accent" size="md" rounded label="Aggiungi la prima foto" icon="lucide:camera" />
    </div>

    <template v-else>
      <p v-if="isSample" class="sample-note">
        <Icon name="lucide:info" size="13" />
        Anteprima: l'API non espone ancora tutte le foto del luogo.
      </p>
      <div class="grid">
      <button
        v-for="p in sorted"
        :key="p.id"
        class="cell"
        :title="`Foto di @${p.authorUsername}`"
        @click="selected = p"
      >
        <img :src="p.url" :alt="`Foto di ${p.authorUsername}`" loading="lazy">
        <span v-if="p.likes" class="like"><Icon name="lucide:heart" size="11" />{{ compactNumber(p.likes) }}</span>
      </button>
      </div>
    </template>

    <NuxtLink to="/capture" class="fab" aria-label="Aggiungi foto">
      <Icon name="lucide:plus" size="28" />
    </NuxtLink>

    <!-- Fullscreen detail -->
    <div v-if="selected" class="detail" @click.self="selected = null">
      <button class="close" aria-label="Chiudi" @click="selected = null">
        <Icon name="lucide:x" size="22" />
      </button>
      <img :src="selected.url" :alt="`Foto di ${selected.authorUsername}`" class="detail-img">
      <div class="detail-meta">
        <div class="detail-author">
          <span class="author">@{{ selected.authorUsername }}</span>
          <span class="date">{{ timeAgo(selected.createdAt) }}</span>
        </div>
        <div class="detail-stats">
          <span><Icon name="lucide:heart" size="14" />{{ compactNumber(selected.likes ?? 0) }}</span>
          <span><Icon name="lucide:message-circle" size="14" />{{ compactNumber(selected.commentsCount ?? 0) }}</span>
        </div>
        <div class="detail-actions">
          <button @click="stub('Salvataggio disponibile a breve')"><Icon name="lucide:bookmark" size="16" />Salva</button>
          <button @click="stub('Segnalazione disponibile a breve')"><Icon name="lucide:flag" size="16" />Segnala</button>
        </div>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </Transition>
  </main>
</template>

<script setup lang="ts">
import type { Photo } from '#shared/types/photo'
import { compactNumber, timeAgo } from '~/utils/format'

const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { place, photos, pending, load } = usePlace(slug)
watch(slug, () => load(), { immediate: true })

// pois/view ships only a sample of pictures inline (the count can be far
// larger), and there's no per-POI photo-list endpoint yet — see NOTES.md.
const totalCount = computed(() => place.value?.stats?.photos ?? photos.value.length)
const isSample = computed(() => totalCount.value > photos.value.length)

const sort = ref<'top' | 'recent' | 'mine'>('top')
const sorted = computed<Photo[]>(() => {
  if (sort.value === 'mine')
    return [] // needs auth (Phase 3 → users/my/pictures ∩ this place)
  const list = [...photos.value]
  return sort.value === 'top'
    ? list.sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
    : list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
})

const selected = ref<Photo | null>(null)

const toast = ref<string | null>(null)
function stub(msg: string) {
  toast.value = msg
  setTimeout(() => (toast.value = null), 2200)
}
</script>

<style scoped>
.gallery {
  min-height: 100dvh;
  padding-bottom: 96px;
}
.bar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: max(14px, env(safe-area-inset-top)) 16px 12px;
  background: var(--bg);
}
.back {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-elev);
  display: grid;
  place-items: center;
  color: var(--fg);
  text-decoration: none;
  flex-shrink: 0;
}
.count {
  font-size: 13px;
  color: var(--fg-mute);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sorts {
  display: flex;
  gap: 6px;
  padding: 0 16px 12px;
}
.sorts button {
  font-size: 12px;
  color: var(--fg-mute);
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
}
.sorts button.active {
  border-color: var(--accent);
  color: var(--accent);
}
.sample-note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 16px 12px;
  font-size: 12px;
  color: var(--fg-dim);
  font-style: italic;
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
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 0 4px;
}
.cell {
  position: relative;
  aspect-ratio: 1 / 1;
  background: var(--bg-elev-2);
  overflow: hidden;
}
.cell img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.like {
  position: absolute;
  right: 6px;
  bottom: 6px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
  padding: 2px 7px;
  border-radius: var(--radius-pill);
  font-variant-numeric: tabular-nums;
}
.fab {
  position: fixed;
  right: 20px;
  bottom: max(24px, env(safe-area-inset-bottom));
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-fg);
  display: grid;
  place-items: center;
  text-decoration: none;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5);
  z-index: 10;
}
.detail {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.92);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.close {
  position: absolute;
  top: max(16px, env(safe-area-inset-top));
  right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  display: grid;
  place-items: center;
  color: #fff;
  z-index: 1;
}
.detail-img {
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
}
.detail-meta {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.detail-author {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.detail-author .author {
  font-weight: var(--bold);
}
.detail-author .date {
  font-size: 12px;
  color: var(--fg-dim);
}
.detail-stats {
  display: flex;
  gap: 16px;
  color: var(--fg-mute);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.detail-stats span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.detail-actions {
  display: flex;
  gap: 8px;
}
.detail-actions button {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  color: var(--fg);
  font-size: 13px;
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
  z-index: 200;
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
