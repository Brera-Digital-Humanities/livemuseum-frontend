<template>
  <NuxtLink :to="`/places/${place.slug}/photos`" class="gallery-cta">
    <div class="head">
      <span class="label">
        <template v-if="count">{{ count }} foto della community</template>
        <template v-else>Ancora nessuna foto — contribuisci tu</template>
      </span>
      <span class="go">Galleria <Icon name="lucide:arrow-right" size="15" /></span>
    </div>

    <div class="thumbs">
      <div
        v-for="(t, i) in slots"
        :key="i"
        class="thumb"
        :class="{ empty: !t }"
      >
        <img
          v-if="t"
          :src="t.url"
          :alt="`Foto di ${t.authorUsername}`"
          loading="lazy"
        >
        <Icon v-else name="lucide:image-plus" size="20" />
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'

const props = defineProps<{ place: Place, photos: Photo[] }>()

// Show 4 thumb slots: the most-liked photos first, padded with empties.
const count = computed(() => props.place.stats?.photos ?? props.photos.length)
const slots = computed<(Photo | null)[]>(() => {
  const top = [...props.photos]
    .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
    .slice(0, 4)
  return Array.from({ length: 4 }, (_, i) => top[i] ?? null)
})
</script>

<style scoped>
.gallery-cta {
  display: block;
  background: var(--bg-elev);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 14px;
  text-decoration: none;
  color: var(--fg);
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.label {
  font-weight: var(--bold);
  font-size: 14px;
}
.go {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--accent);
  font-size: 13px;
}
.thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}
.thumb {
  aspect-ratio: 1 / 1;
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-elev-2);
  display: grid;
  place-items: center;
  color: var(--fg-dim);
}
.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.thumb.empty {
  border: 1px dashed var(--line);
}
</style>
