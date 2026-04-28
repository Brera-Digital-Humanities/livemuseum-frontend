<template>
  <Presence :present="isOpen">
    <div class="app-menu-overlay" :data-state="isOpen ? 'open' : 'closed'" @click="isOpen = false" />
  </Presence>
  <Presence :present="isOpen">
    <nav class="app-menu" :data-state="isOpen ? 'open' : 'closed'">
      <ul>
        <li>
          <NuxtLink to="/mostre-ed-eventi">
            Mostre ed eventi
          </NuxtLink>
        </li>
        <li>
          <NuxtLink to="/explorer">
            Explorer
          </NuxtLink>
        </li>
        <li>
          <NuxtLink to="/digital-life">
            Digital Life
          </NuxtLink>
        </li>
        <li>
          <NuxtLink to="/about">
            About
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </Presence>
</template>

<script setup lang="ts">
const route = useRoute()
const isOpen = useState<boolean>('is-menu-open')

useBodyScrollLock(isOpen)

watch(route, () => {
  isOpen.value = false
})
</script>

<style lang="postcss" scoped>
.app-menu {
  position: fixed;
  top: 0;
  display: flex;
  flex-direction: column;
  align-content: flex-start;
  justify-items: center;
  column-gap: 24px;
  width: 100%;
  padding: 128px var(--app-padding) 48px;
  background-color: var(--bg);
  z-index: 40;

  @media (min-width: 480px) {
    grid-template-columns: 1fr 1fr;
    padding: 128px 24px 48px;
  }

  @media (min-width: 768px) {
    grid-template-columns: 2fr 1fr 1fr;
    padding: 128px 40px 64px;
  }

  &[data-state='open'] {
    animation: slideDownAndFadeIn 400ms ease-out;
  }

  &[data-state='closed'] {
    animation: slideUpAndFadeOut 200ms ease-out;
  }
}

.app-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--black-a3);
  cursor: pointer;
  z-index: 40;

  &[data-state='open'] {
    animation: fadeIn 400ms;
  }

  &[data-state='closed'] {
    animation: fadeOut 400ms;
  }
}
</style>
