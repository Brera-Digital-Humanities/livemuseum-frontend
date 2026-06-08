<template>
  <main class="gallery">
    <header class="bar">
      <NuxtLink :to="`/places/${slug}`" class="back" aria-label="Indietro">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <span class="count">{{ totalCount }} foto · {{ place?.name ?? '' }}</span>
    </header>

    <div class="sorts">
      <button :class="{ active: uiSort === 'top' }" @click="uiSort = 'top'">
        più amate
      </button>
      <button :class="{ active: uiSort === 'recent' }" @click="uiSort = 'recent'">
        recenti
      </button>
      <button :class="{ active: uiSort === 'mine' }" @click="uiSort = 'mine'">
        mie
      </button>
    </div>

    <div v-if="pending && !photos.length" class="state">
      <span class="spinner" aria-hidden="true" />
      Caricamento foto…
    </div>

    <div v-else-if="uiSort === 'mine' && !auth.isLoggedIn.value" class="state">
      <p>Accedi per vedere le tue foto.</p>
      <UiButton
        :to="loginLink"
        variant="outline"
        size="sm"
        rounded
        label="Entra"
      />
    </div>

    <div v-else-if="error" class="state state-error">
      <p>{{ error }}</p>
      <UiButton
        variant="outline"
        size="sm"
        rounded
        label="Riprova"
        @click="loadPhotos"
      />
    </div>

    <div v-else-if="!displayed.length" class="state">
      <p>{{ uiSort === 'mine' ? 'Non hai ancora caricato foto di questo luogo.' : 'Ancora nessuna foto.' }}</p>
      <UiButton
        to="/capture"
        variant="accent"
        size="md"
        rounded
        label="Aggiungi la prima foto"
        icon="lucide:camera"
      />
    </div>

    <template v-else>
      <div class="grid">
        <button
          v-for="p in displayed"
          :key="p.id"
          class="cell"
          :title="`Foto di @${p.authorUsername}`"
          @click="selected = p"
        >
          <img :src="p.url" :alt="`Foto di ${p.authorUsername}`" loading="lazy">
          <span v-if="p.likes" class="like" :class="{ liked: p.viewer?.liked }">
            <Icon name="lucide:heart" size="11" />{{ compactNumber(p.likes) }}
          </span>
        </button>
      </div>
      <div v-if="hasMore" class="more">
        <UiButton
          variant="outline"
          size="sm"
          rounded
          :label="pending ? 'Carico…' : 'Carica altre foto'"
          :disabled="pending"
          @click="loadMore"
        />
      </div>
      <div ref="sentinel" class="sentinel" />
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
        <p v-if="selected.caption" class="detail-caption">
          {{ selected.caption }}
        </p>
        <div class="detail-stats">
          <span><Icon name="lucide:heart" size="14" />{{ compactNumber(selected.likes ?? 0) }}</span>
          <NuxtLink :to="`/photos/${selected.id}`" class="to-comments">
            <Icon name="lucide:message-circle" size="14" />{{ compactNumber(selected.commentsCount ?? 0) }}
          </NuxtLink>
        </div>
        <div class="detail-actions">
          <button :class="{ active: selected.viewer?.liked }" @click="toggleLike(selected)">
            <Icon name="lucide:heart" size="16" />{{ selected.viewer?.liked ? 'Ti piace' : 'Mi piace' }}
          </button>
          <button :class="{ active: selected.viewer?.bookmarked }" @click="toggleBookmark(selected)">
            <Icon :name="selected.viewer?.bookmarked ? 'lucide:bookmark-check' : 'lucide:bookmark'" size="16" />Salva
          </button>
          <button @click="stub('Segnalazione disponibile a breve')">
            <Icon name="lucide:flag" size="16" />Segnala
          </button>
        </div>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="toast" class="toast">
        {{ toast }}
      </div>
    </Transition>
  </main>
</template>

<script setup lang="ts">
import type { Photo } from '#shared/types/photo'
import { useIntersectionObserver } from '@vueuse/core'
import { compactNumber, timeAgo } from '~/utils/format'

const route = useRoute()
const auth = useAuth()
const slug = computed(() => String(route.params.slug))

// usePlace gives the place header; usePlacePhotos owns the real photo list.
const { place, load: loadPlace } = usePlace(slug)
const { photos, total, hasMore, pending, error, load: loadPhotos, loadMore, setSort }
  = usePlacePhotos(slug, () => place.value?.coordinates)

watch(slug, () => {
  loadPlace()
  loadPhotos()
}, { immediate: true })

const totalCount = computed(() => total.value || photos.value.length)

// 'top'/'recent' are server sorts; 'mine' filters the loaded set client-side
// (proper impl needs users/my/pictures ∩ this place — Phase 6).
const uiSort = ref<'top' | 'recent' | 'mine'>('top')
watch(uiSort, (s) => {
  if (s !== 'mine')
    setSort(s)
})

const displayed = computed<Photo[]>(() => {
  if (uiSort.value === 'mine') {
    const me = auth.account.value?.username
    return me ? photos.value.filter(p => p.authorUsername === me) : []
  }
  return photos.value
})

const loginLink = computed(() => ({ path: '/auth/login', query: { redirect: route.fullPath } }))

const selected = ref<Photo | null>(null)

const { isLoggedIn, setPhotoLike, setPhotoBookmark } = useEngagement()

function requireAuth(): boolean {
  if (isLoggedIn.value)
    return true
  navigateTo(loginLink.value)
  return false
}

async function toggleLike(photo: Photo) {
  if (!requireAuth())
    return
  const v = (photo.viewer ??= {})
  const next = !v.liked
  v.liked = next
  photo.likes = Math.max(0, (photo.likes ?? 0) + (next ? 1 : -1))
  try {
    await setPhotoLike(photo.id, next)
  }
  catch {
    v.liked = !next
    photo.likes = Math.max(0, (photo.likes ?? 0) + (next ? -1 : 1))
    stub('Operazione non riuscita, riprova')
  }
}

async function toggleBookmark(photo: Photo) {
  if (!requireAuth())
    return
  const v = (photo.viewer ??= {})
  const next = !v.bookmarked
  v.bookmarked = next
  photo.bookmarks = Math.max(0, (photo.bookmarks ?? 0) + (next ? 1 : -1))
  try {
    await setPhotoBookmark(photo.id, next)
  }
  catch {
    v.bookmarked = !next
    photo.bookmarks = Math.max(0, (photo.bookmarks ?? 0) + (next ? -1 : 1))
    stub('Operazione non riuscita, riprova')
  }
}

const toast = ref<string | null>(null)
function stub(msg: string) {
  toast.value = msg
  setTimeout(() => (toast.value = null), 2200)
}

// Infinite scroll — load the next page as the sentinel nears the viewport.
const sentinel = ref<HTMLElement | null>(null)
useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting && hasMore.value && !pending.value)
    loadMore()
}, { rootMargin: '400px 0px' })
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
.state {
  text-align: center;
  color: var(--fg-mute);
  padding: 60px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}
.state-error {
  color: var(--danger);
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
.like.liked {
  background: var(--accent);
  color: var(--accent-fg);
}
.more {
  display: flex;
  justify-content: center;
  padding: 16px;
}
.sentinel {
  height: 1px;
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
.detail-caption {
  margin: 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--fg);
}
.detail-stats {
  display: flex;
  gap: 16px;
  color: var(--fg-mute);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.detail-stats span,
.detail-stats .to-comments {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.detail-stats .to-comments {
  color: var(--accent);
  text-decoration: none;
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
.detail-actions button.active {
  border-color: var(--accent);
  color: var(--accent);
}
.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid var(--line);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation: none;
  }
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
