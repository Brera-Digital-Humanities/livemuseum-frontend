<template>
  <main class="badges">
    <header class="bar">
      <button
        class="back"
        type="button"
        aria-label="Indietro"
        @click="goBack"
      >
        <Icon name="lucide:arrow-left" size="20" />
      </button>
      <span class="title">Badge<template v-if="profile"> · @{{ profile.username }}</template></span>
    </header>

    <div v-if="pending && !profile" class="state">
      <span class="spinner" aria-hidden="true" />
      Caricamento badge…
    </div>

    <div v-else-if="error || !profile" class="state state-error">
      <p>{{ error ?? 'Badge non trovati' }}</p>
      <UiButton
        to="/"
        variant="outline"
        size="sm"
        rounded
        label="Torna alla home"
      />
    </div>

    <div v-else-if="!profile.badges.length" class="state">
      Nessun badge ancora.
    </div>

    <ul v-else class="list">
      <li
        v-for="b in profile.badges"
        :key="b.id"
        class="badge"
        :class="{ earned: b.state === 'unlocked' }"
      >
        <div class="icon">
          <img v-if="b.imageUrl" :src="b.imageUrl" :alt="b.name">
          <Icon v-else name="lucide:award" size="26" />
        </div>
        <div class="info">
          <div class="row">
            <span class="name">{{ b.name }}</span>
            <Icon
              v-if="b.state === 'unlocked'"
              name="lucide:check"
              size="15"
              class="check"
            />
          </div>
          <p class="cond">
            {{ b.condition }}
          </p>

          <div v-if="b.state !== 'unlocked' && b.progress" class="progress">
            <div class="track">
              <div class="fill" :style="{ width: `${pct(b.progress)}%` }" />
            </div>
            <span class="pnum">{{ b.progress.current }}/{{ b.progress.target }}</span>
          </div>
          <span v-else-if="b.unlockedAt" class="earned-at">Ottenuto {{ timeAgo(b.unlockedAt) }}</span>
        </div>
      </li>
    </ul>
  </main>
</template>

<script setup lang="ts">
import { timeAgo } from '~/utils/format'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.id))

const { profile, pending, error, load } = useProfile(id)
watch(id, () => load(), { immediate: true })

function pct(p: { current: number, target: number }) {
  if (!p.target)
    return 0
  return Math.min(100, Math.round((p.current / p.target) * 100))
}

function goBack() {
  if (import.meta.client && window.history.length > 1)
    router.back()
  else
    navigateTo(`/u/${id.value}`)
}
</script>

<style scoped>
.badges {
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
.title {
  font-size: 16px;
  font-weight: var(--bold);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
.list {
  list-style: none;
  margin: 0;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.badge {
  display: flex;
  gap: 14px;
  align-items: center;
}
.icon {
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--bg-elev-2);
  display: grid;
  place-items: center;
  color: var(--fg-dim);
}
.icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.badge:not(.earned) .icon {
  opacity: 0.45;
  filter: grayscale(1);
}
.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.name {
  font-weight: var(--bold);
  font-size: 15px;
}
.check {
  color: var(--accent);
}
.cond {
  margin: 0;
  font-size: 13px;
  color: var(--fg-mute);
  line-height: 1.35;
}
.progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}
.track {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: var(--bg-elev-2);
  overflow: hidden;
}
.fill {
  height: 100%;
  background: var(--accent);
}
.pnum {
  font-size: 11px;
  color: var(--fg-mute);
  font-variant-numeric: tabular-nums;
}
.earned-at {
  font-size: 12px;
  color: var(--fg-dim);
  margin-top: 2px;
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
