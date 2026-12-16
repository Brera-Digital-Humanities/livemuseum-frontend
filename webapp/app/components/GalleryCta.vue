<template>
  <NuxtLink :to="placePath(place, 'photos')" class="gallery-cta">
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
      <div v-if="more > 0" class="thumb more" :aria-label="`Altre ${more} foto`">
        +{{ more }}
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { PREVIEW_PHOTOS_MAX } from '~/composables/usePlace'
import { placePath } from '~/utils/placeUrl'

const props = defineProps<{ place: Place, photos: Photo[] }>()

// The best-liked photos (up to PREVIEW_PHOTOS_MAX) in a row that scrolls
// sideways, 4 visible; with fewer than 4, empty "add a photo" slots fill it.
const MIN_SLOTS = 4
const count = computed(() => props.place.stats?.photos ?? props.photos.length)
const slots = computed<(Photo | null)[]>(() => {
  const top = [...props.photos].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))
  return Array.from({
    length: Math.max(MIN_SLOTS, top.length),
  }, (_, i) => top[i] ?? null)
})
// "+N" closing the row when the place has more photos than the preview holds.
// Only once the preview is full: before the list arrives, `count` comes from
// the unreliable num_pictures while `photos` is the view's 2-photo sample.
const more = computed(() =>
  props.photos.length >= PREVIEW_PHOTOS_MAX
    ? count.value - props.photos.length
    : 0,
)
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
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  /* bleed to the card edge so a cut-off thumb hints there are more */
  margin-right: -14px;
  padding-right: 14px;
}
.thumbs::-webkit-scrollbar {
  display: none;
}
.thumb {
  /* 4 per row, as before */
  flex: 0 0 calc((100% - 18px) / 4);
  scroll-snap-align: start;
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
.thumb.more {
  color: var(--fg);
  font-weight: var(--bold);
  font-size: 15px;
  font-variant-numeric: tabular-nums;
}
.thumb.empty {
  border: 1px dashed var(--line);
}
</style>
