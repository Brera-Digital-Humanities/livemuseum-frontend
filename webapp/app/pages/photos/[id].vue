<template>
  <main class="photo">
    <header class="bar">
      <button
        class="back"
        type="button"
        aria-label="Indietro"
        @click="goBack"
      >
        <Icon name="lucide:arrow-left" size="20" />
      </button>
      <span v-if="placeName" class="ctx">
        da
        <NuxtLink v-if="placeSlug" :to="`/places/${placeSlug}`">{{ placeName }}</NuxtLink>
        <template v-else>{{ placeName }}</template>
      </span>
    </header>

    <div v-if="pending && !photo" class="state">
      <span class="spinner" aria-hidden="true" />
      Caricamento…
    </div>

    <div v-else-if="error || !photo" class="state state-error">
      <p>{{ error ?? 'Foto non trovata' }}</p>
      <UiButton
        to="/"
        variant="outline"
        size="sm"
        rounded
        label="Torna alla home"
      />
    </div>

    <template v-else>
      <img :src="photo.url" :alt="`Foto di ${photo.authorUsername}`" class="hero">

      <div class="meta">
        <div class="author">
          <NuxtLink v-if="photo.authorId" :to="`/u/${photo.authorId}`" class="name">
            @{{ photo.authorUsername }}
          </NuxtLink>
          <span v-else class="name">@{{ photo.authorUsername }}</span>
          <span class="date">{{ timeAgo(photo.createdAt) }}</span>
        </div>
        <p v-if="photo.caption" class="caption">
          {{ photo.caption }}
        </p>

        <div class="actions">
          <button :class="{ active: photo.viewer?.liked }" type="button" @click="toggleLike">
            <Icon name="lucide:heart" size="18" />{{ compactNumber(photo.likes ?? 0) }}
          </button>
          <button :class="{ active: photo.viewer?.bookmarked }" type="button" @click="toggleBookmark">
            <Icon :name="photo.viewer?.bookmarked ? 'lucide:bookmark-check' : 'lucide:bookmark'" size="18" />Salva
          </button>
        </div>
      </div>

      <section id="commenti" class="comments">
        <CommentsSection :comments="comments" :target-id="photo.id" />
      </section>
    </template>

    <Transition name="fade">
      <div v-if="toast" class="toast">
        {{ toast }}
      </div>
    </Transition>
  </main>
</template>

<script setup lang="ts">
import { compactNumber, timeAgo } from '~/utils/format'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.id))

const { photo, comments, placeSlug, placeName, pending, error, load } = usePhoto(id)
watch(id, () => load(), { immediate: true })

const { isLoggedIn, setPhotoLike, setPhotoBookmark } = useEngagement()

const toast = ref<string | null>(null)
function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => (toast.value = null), 2200)
}

function requireAuth(): boolean {
  if (isLoggedIn.value)
    return true
  navigateTo({ path: '/auth/login', query: { redirect: route.fullPath } })
  return false
}

async function toggleLike() {
  if (!photo.value || !requireAuth())
    return
  const p = photo.value
  const v = (p.viewer ??= {})
  const next = !v.liked
  v.liked = next
  p.likes = Math.max(0, (p.likes ?? 0) + (next ? 1 : -1))
  try {
    await setPhotoLike(p.id, next)
  }
  catch {
    v.liked = !next
    p.likes = Math.max(0, (p.likes ?? 0) + (next ? -1 : 1))
    showToast('Operazione non riuscita, riprova')
  }
}

async function toggleBookmark() {
  if (!photo.value || !requireAuth())
    return
  const p = photo.value
  const v = (p.viewer ??= {})
  const next = !v.bookmarked
  v.bookmarked = next
  p.bookmarks = Math.max(0, (p.bookmarks ?? 0) + (next ? 1 : -1))
  try {
    await setPhotoBookmark(p.id, next)
  }
  catch {
    v.bookmarked = !next
    p.bookmarks = Math.max(0, (p.bookmarks ?? 0) + (next ? -1 : 1))
    showToast('Operazione non riuscita, riprova')
  }
}

function goBack() {
  if (import.meta.client && window.history.length > 1)
    router.back()
  else
    navigateTo(placeSlug.value ? `/places/${placeSlug.value}` : '/')
}
</script>

<style scoped>
.photo {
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
  flex-shrink: 0;
}
.ctx {
  font-size: 13px;
  color: var(--fg-mute);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ctx a {
  color: var(--accent);
  font-weight: var(--bold);
  text-decoration: none;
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
.hero {
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
  background: var(--bg-elev-2);
  display: block;
}
.meta {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.author {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.author .name {
  font-weight: var(--bold);
  color: var(--fg);
  text-decoration: none;
}
.author .date {
  font-size: 12px;
  color: var(--fg-dim);
}
.caption {
  margin: 0;
  font-size: 15px;
  line-height: 1.45;
  color: var(--fg);
}
.actions {
  display: flex;
  gap: 8px;
}
.actions button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.actions button.active {
  border-color: var(--accent);
  color: var(--accent);
}
.comments {
  padding: 8px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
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
