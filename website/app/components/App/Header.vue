<template>
  <AppMenu />
  <nav aria-label="Primary navigation">
    <NuxtLink to="/" style="margin-right: auto;" aria-label="Pagina iniziale">
      <img src="/logo.svg" style="height: 24px;" aria-label="Live Museum">
    </NuxtLink>

    <div class="centered museum-index">
      The Italian Museum Index
    </div>

    <div class="links">
      <UiButton to="https://blog.livemuseum.org/mostre-ed-eventi" variant="secondary">
        Mostre ed eventi
      </UiButton>
      <UiButton to="https://blog.livemuseum.org/explorer" variant="secondary">
        Explorer
      </UiButton>
      <UiButton to="https://blog.livemuseum.org/digital-life" variant="secondary">
        Digital Life
      </UiButton>
      <UiButton to="https://blog.livemuseum.org/about" variant="secondary">
        About
      </UiButton>
    </div>

    <UiButton
      class="menu-button"
      variant="ghost"
      :icon="isMenuOpen ? 'cross' : 'menu'"
      :aria-label="isMenuOpen ? 'Chiudi il menu' : 'Apri il menu'"
      @click="toggleOpen()"
    />
  </nav>
</template>

<script setup lang="ts">
const isMenuOpen = useState<boolean>('is-menu-open', () => false)
const toggleOpen = useToggle(isMenuOpen)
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
  z-index: 50;

  font-size: var(--text-small);

  .centered {
    position: absolute;
    left: 50%;
    transform: translate(-50%, 0);
  }

  .museum-index,
  .links {
    visibility: hidden;
    display: none;
  }

  @media screen and (min-width: 1024px) {
    .museum-index {
      visibility: visible;
      display: block;
    }

    .links {
      visibility: visible;
      display: flex;
      flex-direction: column;
      gap: 4px;
      align-items: flex-end;

      & > a {
        background-color: var(--white);
        padding-inline: 2px;
        border-radius: 2px;
      }
    }

    .menu-button {
      visibility: hidden;
      display: none;
    }
  }
}
</style>
