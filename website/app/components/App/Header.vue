<template>
  <nav :class="theme" aria-label="Primary navigation">
    <NuxtLink to="/" style="margin-right: auto;" aria-label="Pagina iniziale">
      <AppLogo role="img" aria-label="Live Museum" />
    </NuxtLink>

    <div class="nav-tagline">
      The Italian Museum Index
    </div>

    <UiButton to="https://livemuseum.org" :variant="theme ? 'primary' : 'secondary'" label="Blog" />
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const theme = computed(() => route.meta.theme ?? null)
</script>

<style lang="postcss" scoped>
nav {
  position: absolute;
  top: 0;
  inset-inline: 0;
  @supports not (inset-inline: 0) {
    left: 0;
    right: 0;
  }
  display: flex;
  gap: 4px;
  padding: 28px var(--app-padding);
  color: var(--ui-neutral-text);
  font-size: var(--text-small);
  z-index: 50;

  .app-logo {
    width: auto;
    height: 20px;
  }
}

.nav-tagline {
  position: absolute;
  left: 50%;
  display: none;
  transform: translateX(-50%);
  visibility: hidden;

  @media screen and (min-width: 1024px) {
    visibility: visible;
    display: block;
  }
}
</style>
