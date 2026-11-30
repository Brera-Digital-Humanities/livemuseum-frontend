<template>
  <nav class="bottom-nav" aria-label="Navigazione principale">
    <NuxtLink to="/" class="tab" :class="{ active: isActive('/') }">
      <Icon name="lucide:house" size="22" />
      <span>Home</span>
    </NuxtLink>
    <NuxtLink to="/explore" class="tab" :class="{ active: isActive('/explore') }">
      <Icon name="lucide:compass" size="22" />
      <span>Esplora</span>
    </NuxtLink>
    <NuxtLink to="/capture" class="tab add" aria-label="Cattura">
      <Icon name="lucide:plus" size="26" />
    </NuxtLink>
    <NuxtLink to="/saved" class="tab" :class="{ active: isActive('/saved') }">
      <Icon name="lucide:bookmark" size="22" />
      <span>Salvati</span>
    </NuxtLink>
    <NuxtLink :to="meLink" class="tab" :class="{ active: isActive('/u') || isActive('/auth') }">
      <Icon name="lucide:user" size="22" />
      <span>Profilo</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const { isLoggedIn, userId } = useAuth()

const meLink = computed(() =>
  isLoggedIn.value && userId.value != null
    ? `/u/${userId.value}`
    : '/auth/login',
)

function isActive(prefix: string) {
  return prefix === '/'
    ? route.path === '/'
    : route.path.startsWith(prefix)
}
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  align-items: center;
  background: var(--bg-elev);
  border-top: 1px solid var(--line);
  padding-bottom: env(safe-area-inset-bottom);
}
.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 58px;
  color: var(--fg-mute);
  text-decoration: none;
  font-size: 10px;
}
.tab.active {
  color: var(--accent);
}
.add {
  width: 46px;
  height: 46px;
  margin: 0 auto;
  border-radius: 50%;
  background: var(--accent);
  color: var(--accent-fg);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
</style>
