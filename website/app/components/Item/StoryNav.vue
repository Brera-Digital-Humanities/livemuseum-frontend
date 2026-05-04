<template>
  <nav
    class="item-story-nav"
    :class="{ 'is-visible': visible }"
    aria-label="Navigazione narrativa"
  >
    <ul class="item-story-nav__list">
      <li v-for="section in sections" :key="section.id">
        <a
          :href="`#${section.id}`"
          class="item-story-nav__chip"
          :class="{ 'is-active': activeId === section.id }"
        >
          {{ section.navTitle ?? section.title }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
interface NavSection {
  id: string
  title: string
  navTitle?: string
}

defineProps<{
  sections: NavSection[]
  activeId: string
  visible: boolean
}>()
</script>

<style lang="postcss" scoped>
.item-story-nav {
  position: fixed;
  bottom: 24px;
  inset-inline: 0;
  z-index: 40;
  display: flex;
  justify-content: center;
  padding-inline: var(--app-padding);
  pointer-events: none;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.item-story-nav.is-visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.item-story-nav__list {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  margin: 0;
  padding: 6px;
  list-style: none;
  max-width: 100%;
  overflow-x: auto;
  background-color: var(--story-bg);
  border: 1px solid var(--black);
  border-radius: 99999px;
  box-shadow: 0 4px 12px rgba(34, 25, 25, 0.12);
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.item-story-nav__chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 99999px;
  font-size: 16px;
  font-weight: var(--medium);
  letter-spacing: 0.1em;
  line-height: 1.2;
  color: var(--black);
  text-decoration: none;
  white-space: nowrap;
  max-width: 60vw;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.item-story-nav__chip:hover {
  background-color: rgba(34, 25, 25, 0.08);
}

.item-story-nav__chip.is-active {
  background-color: var(--black);
  color: var(--light);
}
</style>
