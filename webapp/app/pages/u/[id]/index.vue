<template>
  <main class="profile">
    <header class="bar">
      <button
        class="back"
        type="button"
        aria-label="Indietro"
        @click="goBack"
      >
        <Icon name="lucide:arrow-left" size="20" />
      </button>
      <button
        v-if="isMe"
        class="logout"
        type="button"
        @click="auth.logout()"
      >
        <Icon name="lucide:log-out" size="15" /> Esci
      </button>
    </header>

    <div v-if="pending && !profile" class="state">
      <span class="spinner" aria-hidden="true" />
      Caricamento profilo…
    </div>

    <div v-else-if="error || !profile" class="state state-error">
      <p>{{ error ?? 'Profilo non trovato' }}</p>
      <UiButton
        to="/"
        variant="outline"
        size="sm"
        rounded
        label="Torna alla home"
      />
    </div>

    <template v-else>
      <section class="identity">
        <div class="avatar">
          <img v-if="profile.avatar" :src="profile.avatar" :alt="profile.username">
          <Icon v-else name="lucide:user" size="32" />
        </div>
        <h1 class="username">
          @{{ profile.username }}
        </h1>
      </section>

      <section class="counters">
        <div class="counter">
          <span class="n">{{ compactNumber(profile.counts.photos) }}</span>
          <span class="l">Foto</span>
        </div>
        <div class="counter">
          <span class="n">{{ compactNumber(profile.counts.bookmarks) }}</span>
          <span class="l">Salvati</span>
        </div>
        <div class="counter">
          <span class="n">{{ compactNumber(profile.counts.comments) }}</span>
          <span class="l">Commenti</span>
        </div>
        <div class="counter">
          <span class="n">{{ compactNumber(profile.counts.badges) }}</span>
          <span class="l">Badge</span>
        </div>
      </section>

      <section v-if="profile.badges.length" class="badges">
        <NuxtLink
          v-for="b in profile.badges"
          :key="b.id"
          :to="`/u/${profile.id}/badges`"
          class="badge"
          :class="{ locked: b.state !== 'unlocked' }"
          :title="`${b.name} — ${b.condition}`"
        >
          <img v-if="b.imageUrl" :src="b.imageUrl" :alt="b.name">
          <Icon v-else name="lucide:award" size="22" />
          <span class="badge-name">{{ b.name }}</span>
        </NuxtLink>
      </section>

      <section class="content">
        <h2 class="h">
          Foto
        </h2>
        <div v-if="!photos.length" class="empty">
          Ancora nessuna foto.
        </div>
        <div v-else class="grid">
          <NuxtLink
            v-for="p in photos"
            :key="p.id"
            :to="`/photos/${p.id}`"
            class="cell"
            :title="p.caption ?? ''"
          >
            <img :src="p.url" :alt="`Foto di @${profile.username}`" loading="lazy">
            <span v-if="p.likes" class="like"><Icon name="lucide:heart" size="11" />{{ compactNumber(p.likes) }}</span>
          </NuxtLink>
        </div>
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
import { compactNumber } from '~/utils/format'

const route = useRoute()
const router = useRouter()
const auth = useAuth()
const id = computed(() => String(route.params.id))

const { profile, photos, isMe, pending, error, load } = useProfile(id)
watch(id, () => load(), { immediate: true })

function goBack() {
  if (import.meta.client && window.history.length > 1)
    router.back()
  else
    navigateTo('/')
}
</script>

<style scoped>
.profile {
  min-height: 100dvh;
  padding-bottom: 96px;
}
.bar {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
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
}
.logout {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--fg-mute);
  padding: 7px 12px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--line);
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
.identity {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 12px 16px 20px;
}
.avatar {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--bg-elev-2);
  display: grid;
  place-items: center;
  color: var(--fg-dim);
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.username {
  font-size: 20px;
  margin: 0;
}
.counters {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 0 16px 20px;
  text-align: center;
}
.counter {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.counter .n {
  font-size: 18px;
  font-weight: var(--bold);
  font-variant-numeric: tabular-nums;
}
.counter .l {
  font-size: 12px;
  color: var(--fg-mute);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.badges {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding: 0 16px 20px;
  scrollbar-width: none;
}
.badges::-webkit-scrollbar {
  display: none;
}
.badge {
  flex-shrink: 0;
  width: 76px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  color: inherit;
  text-decoration: none;
}
.badge img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
}
.badge.locked img,
.badge.locked {
  opacity: 0.4;
  filter: grayscale(1);
}
.badge-name {
  font-size: 11px;
  color: var(--fg-mute);
  line-height: 1.2;
}
.content {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.h {
  font-size: 16px;
  margin: 0;
}
.empty {
  color: var(--fg-mute);
  font-size: 13px;
  padding: 24px 0;
  text-align: center;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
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
</style>
