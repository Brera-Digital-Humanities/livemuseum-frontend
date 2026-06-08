<template>
  <div>
    <slot />
    <BottomNav v-if="showNav" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()

// Every page uses this one layout, so the layout never changes between routes —
// which is what lets `pageTransition` fire on *every* navigation (incl. card →
// place). The bottom-nav is shown only on the tab-level screens; detail/flow
// pages (place, photo, gallery, capture, auth) hide it and keep their back arrow.
const showNav = computed(() => {
  const p = route.path
  return p === '/' || p.startsWith('/explore') || p.startsWith('/saved') || p.startsWith('/u/')
})
</script>
