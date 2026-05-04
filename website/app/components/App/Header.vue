<template>
  <nav aria-label="Primary navigation">
    <NuxtLink to="/" style="margin-right: auto;" aria-label="Pagina iniziale">
      <img src="/logo.svg" style="height: 24px;" aria-label="Live Museum">
    </NuxtLink>

    <div class="nav-tagline">
      The Italian Museum Index
    </div>

    <UiButton to="https://livemuseum.org" variant="secondary" label="Blog" />
  </nav>
</template>

<script setup lang="ts"></script>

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
  font-size: var(--text-small);
  z-index: 50;
}

.nav-tagline {
  position: absolute;
  left: 50%;
  display: none;
  transform: translate(-50%, 0);
  visibility: hidden;

  @media screen and (min-width: 1024px) {
    visibility: visible;
    display: block;
  }
}
</style>
