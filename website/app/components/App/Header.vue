<template>
  <nav :class="theme" aria-label="Primary navigation">
    <div style="display: flex; flex-direction: column; gap: 12px">
      <NuxtLink to="/" style="margin-right: auto;" aria-label="Pagina iniziale">
        <AppLogo role="img" aria-label="Live Museum" />
      </NuxtLink>
      <div style="display: flex; gap: 4px">
        <UiBadge variant="primary" label="Explore" />
        <UiButton to="https://mag.livemuseum.it" variant="outline" label="Magazine" />
      </div>
    </div>

    <div class="nav-tagline">
      The Italian Museum Index
    </div>
  </nav>
</template>

<script setup lang="ts">
const { theme } = useNavigationTheme()
</script>

<style scoped>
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
