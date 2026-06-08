<template>
  <article class="scheda">
    <header class="cover" :class="{ placeholder: !cover }">
      <img
        v-if="cover"
        :src="cover.url"
        :alt="place.name"
        loading="eager"
      >
      <div v-else class="cover-ph">
        <Icon :name="categoryIcon" size="48" />
      </div>

      <NuxtLink to="/" class="back" aria-label="Indietro">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <span class="chip">contributo community</span>
      <span v-if="cover" class="credit">Foto di @{{ cover.authorUsername }}</span>
    </header>

    <div class="body">
      <section class="head">
        <h1 class="title">
          {{ place.name }}
        </h1>
        <div class="sub">
          <span class="cat"><Icon :name="categoryIcon" size="13" />{{ place.category }}</span>
          <span class="sep">·</span>
          <span>{{ location }}</span>
        </div>
      </section>

      <!-- Ochre banner: accept the absence of a scheda. -->
      <div class="no-scheda">
        <Icon name="lucide:file-question" size="18" />
        <div>
          <strong>Luogo senza scheda</strong>
          <p>Questo luogo non ha ancora una scheda istituzionale o redazionale. Vive dei contributi della community.</p>
        </div>
      </div>

      <p v-if="place.proposed?.user" class="proponent">
        Proposto da <strong>@{{ place.proposed.user }}</strong>
      </p>

      <PlaceActions :place="place" />

      <GalleryCta :place="place" :photos="photos" />

      <CommentsSection :comments="comments" :target-id="place.id" />
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { categoryIconFor } from '~/utils/category'

const props = defineProps<{ place: Place, photos: Photo[], comments: Comment[] }>()

const categoryIcon = computed(() => categoryIconFor(props.place.category))
const location = computed(() =>
  [props.place.municipality, props.place.region].filter(Boolean).join(' · '),
)
const cover = computed(() =>
  [...props.photos].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))[0] ?? null,
)
</script>

<style scoped>
.scheda {
  min-height: 100dvh;
  padding-bottom: 96px;
}
.cover {
  position: relative;
  aspect-ratio: 16 / 10;
  background: #000;
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cover.placeholder,
.cover-ph {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    45deg,
    var(--bg-elev-2),
    var(--bg-elev-2) 10px,
    var(--bg-elev) 10px,
    var(--bg-elev) 20px
  );
  color: var(--fg-dim);
}
.back {
  position: absolute;
  top: max(12px, env(safe-area-inset-top));
  left: 12px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  color: var(--fg);
  text-decoration: none;
}
.chip {
  position: absolute;
  top: max(12px, env(safe-area-inset-top));
  right: 12px;
  background: rgba(255, 90, 90, 0.15);
  color: var(--danger);
  border: 1px solid rgba(255, 90, 90, 0.5);
  font-size: 10px;
  font-weight: var(--bold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  backdrop-filter: blur(6px);
}
.credit {
  position: absolute;
  left: 12px;
  bottom: 12px;
  font-size: 12px;
  color: var(--fg);
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
  padding: 5px 12px;
  border-radius: var(--radius-pill);
}
.body {
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.head {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.title {
  font-size: 24px;
  line-height: 1.15;
  margin: 0;
}
.sub {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 13px;
  color: var(--fg-mute);
}
.cat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.sep {
  color: var(--fg-dim);
}
.no-scheda {
  display: flex;
  gap: 12px;
  padding: 14px;
  border-radius: var(--radius);
  background: rgba(217, 164, 65, 0.12);
  border: 1px solid rgba(217, 164, 65, 0.35);
  color: #e0b85c;
}
.no-scheda strong {
  font-size: 14px;
}
.no-scheda p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--fg-mute);
  line-height: 1.4;
}
.proponent {
  margin: 0;
  font-size: 13px;
  color: var(--fg-mute);
}
</style>
