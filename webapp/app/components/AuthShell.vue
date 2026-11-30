<template>
  <main class="auth">
    <NuxtLink to="/" class="back" aria-label="Chiudi">
      <Icon name="lucide:x" size="22" />
    </NuxtLink>
    <div class="card">
      <header class="head">
        <h1 class="brand">
          livemuseum
        </h1>
        <h2 class="title">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="sub">
          {{ subtitle }}
        </p>
      </header>
      <slot />
    </div>
  </main>
</template>

<script setup lang="ts">
defineProps<{ title: string, subtitle?: string }>()
</script>

<style scoped>
.auth {
  min-height: 100dvh;
  padding: max(20px, env(safe-area-inset-top)) 20px 40px;
  display: flex;
  flex-direction: column;
}
.back {
  align-self: flex-end;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-elev);
  display: grid;
  place-items: center;
  color: var(--fg);
  text-decoration: none;
}
.card {
  margin: auto;
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.head {
  text-align: center;
}
.brand {
  font-size: 14px;
  letter-spacing: 0.04em;
  color: var(--fg-dim);
  margin: 0 0 16px;
}
.title {
  font-size: 24px;
  margin: 0;
}
.sub {
  margin: 8px 0 0;
  color: var(--fg-mute);
  font-size: 14px;
}

/* Shared form styling for slotted page content. */
.card :slotted(form) {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.card :slotted(.field) {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.card :slotted(.field > span) {
  font-size: 13px;
  color: var(--fg-mute);
}
.card :slotted(input) {
  height: 46px;
  padding: 0 14px;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background: var(--bg-elev);
  color: var(--fg);
  font-size: 15px;
  font-family: inherit;
  width: 100%;
}
.card :slotted(input:focus) {
  outline: none;
  border-color: var(--accent);
}
.card :slotted(.submit) {
  height: 50px;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--accent-fg);
  font-weight: var(--bold);
  font-size: 15px;
  margin-top: 4px;
}
.card :slotted(.submit:disabled) {
  opacity: 0.6;
}
.card :slotted(.error) {
  margin: 0;
  color: var(--danger);
  font-size: 13px;
}
.card :slotted(.notice) {
  margin: 0;
  color: var(--ok);
  font-size: 13px;
  line-height: 1.4;
}
.card :slotted(.alt) {
  margin: 4px 0 0;
  text-align: center;
  font-size: 13px;
  color: var(--fg-mute);
}
.card :slotted(.alt a) {
  color: var(--accent);
}
.card :slotted(.row2) {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
</style>
