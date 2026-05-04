<template>
  <nav
    aria-label="Primary navigation"
    :class="{ 'is-dark': theme === 'dark' }"
  >
    <NuxtLink to="/" class="nav-logo" aria-label="Pagina iniziale">
      <svg
        width="227"
        height="24"
        viewBox="0 0 227 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Live Museum"
      >
        <path d="M0 0.355322H4.2037V20.3388H15.6516V23.6762H0V0.355322Z" fill="currentColor" />
        <path d="M41.3993 0.355322H19.0469V23.6717H41.3993V0.355322Z" fill="#E35B97" />
        <path d="M44.3096 0.355322H48.7064L55.3667 19.6282L62.0316 0.355322H66.2039L57.6662 23.6762H52.8787L44.3096 0.355322Z" fill="currentColor" />
        <path d="M68.2607 0.355322H84.6534V3.69265H72.4644V10.039H83.8809V13.3088H72.4644V20.3388H85.0127V23.6762H68.2607V0.355322Z" fill="currentColor" />
        <path d="M87.999 0.355322H94.5336L100.516 19.2054L106.467 0.355322H113.028V23.6762H108.892V3.91754L102.649 23.6762H98.1535L91.9467 4.01649V23.6762H87.999V0.355322Z" fill="currentColor" />
        <path d="M116.806 13.6012V0.355322H121.009V14.2174C121.009 18.4588 122.981 20.5637 126.412 20.5637C129.843 20.5637 131.811 18.4903 131.811 14.2489V0.355322H136.014V13.6327C136.014 20.3028 132.718 23.9955 126.376 23.9955C120.035 23.9955 116.806 20.3028 116.806 13.6012Z" fill="currentColor" />
        <path d="M138.277 16.2279H142.319C142.674 19.0795 144.938 20.7301 148.463 20.7301C151.373 20.7301 152.927 19.6282 152.927 17.7166C152.927 16.0345 152.056 15.063 149.824 14.4153L145.62 13.1514C141.318 11.8561 139.409 9.81409 139.409 6.61169C139.409 2.56372 142.742 0.00449753 147.785 0.00449753C152.829 0.00449753 156.192 2.72564 156.615 7.03448H152.573C152.119 4.44378 150.372 3.24738 147.561 3.24738C145.036 3.24738 143.487 4.31784 143.487 6.03148C143.487 7.45727 144.197 8.42879 146.622 9.13943L150.888 10.4348C155.124 11.6987 157.001 13.8036 157.001 17.1049C157.001 21.5082 153.799 23.973 148.333 23.973C142.481 23.973 138.857 21.1889 138.277 16.2324V16.2279Z" fill="currentColor" />
        <path d="M159.88 0.355322H176.277V3.69265H164.084V10.039H175.5V13.3088H164.084V20.3388H176.632V23.6762H159.88V0.355322Z" fill="currentColor" />
        <path d="M179.003 13.6012V0.355322H183.207V14.2174C183.207 18.4588 185.178 20.5637 188.609 20.5637C192.041 20.5637 194.008 18.4903 194.008 14.2489V0.355322H198.212V13.6327C198.212 20.3028 194.915 23.9955 188.574 23.9955C182.232 23.9955 179.003 20.3028 179.003 13.6012Z" fill="currentColor" />
        <path d="M201.967 0.355322H208.501L214.484 19.2054L220.434 0.355322H227V23.6762H222.86V3.91754L216.617 23.6762H212.121L205.914 4.01649V23.6762H201.967V0.355322Z" fill="currentColor" />
      </svg>
    </NuxtLink>

    <div class="nav-tagline">
      The Italian Museum Index
    </div>

    <UiButton to="https://livemuseum.org" :variant="theme === 'dark' ? 'ghost' : 'secondary'" label="Blog" />
  </nav>
</template>

<script setup lang="ts">
const theme = useHeaderTheme()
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
  font-size: var(--text-small);
  color: var(--ui-neutral-text);
  z-index: 50;
}

nav.is-dark {
  color: var(--light);
}

.nav-logo {
  margin-right: auto;
  color: inherit;
  display: inline-flex;
}

.nav-logo svg {
  height: 24px;
  width: auto;
  display: block;
}

.nav-tagline {
  position: absolute;
  left: 50%;
  display: none;
  transform: translate(-50%, 0);
  visibility: hidden;
  color: currentColor;
  font-size: 16px;
  font-weight: var(--medium);
  line-height: 1.2;
  letter-spacing: 0.1em;

  @media screen and (min-width: 1024px) {
    visibility: visible;
    display: block;
  }
}

nav.is-dark :deep(.ui-button) {
  --color-text: var(--light);
  --color-text-hover: var(--light);
  --color-background: transparent;
  --color-background-hover: rgba(255, 255, 255, 0.12);
}
</style>
