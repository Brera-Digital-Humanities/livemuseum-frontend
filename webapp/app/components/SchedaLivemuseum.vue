<template>
  <article class="scheda">
    <!-- Cover -->
    <header class="cover" :class="{ placeholder: cover.placeholder }">
      <img
        v-if="cover.url"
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
      <span v-if="isLivemuseum" class="chip">livemuseum</span>

      <span v-if="cover.credit" class="credit">{{ cover.credit }}</span>
    </header>

    <div class="body">
      <!-- Testata -->
      <section class="head">
        <h1 class="title">
          {{ place.name }}
        </h1>
        <div class="sub">
          <span class="cat"><Icon :name="categoryIcon" size="13" />{{ place.category }}</span>
          <span class="sep">·</span>
          <span>{{ location }}</span>
        </div>
        <p v-if="hook" class="hook">
          {{ hook }}
        </p>
        <div v-if="signals.length" class="signals">
          <span v-for="s in signals" :key="s.icon" class="signal">
            <Icon :name="s.icon" size="14" />{{ s.value }}
          </span>
        </div>
        <p v-if="synthInfo" class="synth">
          {{ synthInfo }}
        </p>
      </section>

      <PlaceActions :place="place" />

      <GalleryCta :place="place" :photos="photos" />

      <!-- Scheda storico-artistica (livemuseum) / Informazioni (base) -->
      <section v-if="place.scheda?.editorialText" class="editorial">
        <h2 class="h">
          {{ isLivemuseum ? 'Scheda storico-artistica' : 'Informazioni' }}
        </h2>
        <p class="text" :class="{ clamped: isLivemuseum && !expanded }">
          {{ place.scheda.editorialText }}
        </p>
        <button
          v-if="isLivemuseum && isLong"
          class="toggle"
          type="button"
          @click="expanded = !expanded"
        >
          {{ expanded ? '↑ mostra meno' : '↓ mostra scheda completa' }}
        </button>
        <p v-if="isLivemuseum" class="signature">
          A cura della redazione livemuseum
        </p>
      </section>

      <!-- Visita (hidden when empty) -->
      <section v-if="visitRows.length" class="visit">
        <h2 class="h">
          Visita
        </h2>
        <dl class="visit-rows">
          <div v-for="r in visitRows" :key="r.label" class="visit-row">
            <dt>{{ r.label }}</dt>
            <dd>{{ r.value }}</dd>
          </div>
        </dl>
      </section>

      <CommentsSection :comments="comments" :target-id="place.id" />

      <!-- Fonte & contributori -->
      <footer class="credits">
        <span v-if="place.institutionalSource">Fonte: {{ place.institutionalSource }}</span>
        <span v-if="place.lastUpdated">· agg. {{ place.lastUpdated }}</span>
        <span v-if="place.license">· {{ place.license }}</span>
      </footer>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Comment } from '#shared/types/comment'
import type { Photo } from '#shared/types/photo'
import type { Place } from '#shared/types/place'
import { categoryIconFor } from '~/utils/category'
import { compactNumber } from '~/utils/format'

const props = defineProps<{ place: Place, photos: Photo[], comments: Comment[] }>()

const isLivemuseum = computed(() => props.place.schedaType === 'livemuseum')
const expanded = ref(false)
const isLong = computed(() => (props.place.scheda?.editorialText?.length ?? 0) > 240)

const categoryIcon = computed(() => categoryIconFor(props.place.category))
const location = computed(() =>
  [props.place.municipality, props.place.region].filter(Boolean).join(' · '),
)
const hook = computed(() => (isLivemuseum.value
  ? props.place.scheda?.editorialHook ?? null
  : null))

const mostLiked = computed(() =>
  [...props.photos].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0))[0] ?? null,
)
const cover = computed(() => {
  const url = props.place.scheda?.coverUrl
  if (url) {
    const c = props.place.scheda?.coverCredit
    const credit = c?.kind === 'editorial'
      ? `a cura di ${c.editor}`
      : c?.kind === 'db'
        ? c.source
        : null
    return {
      url,
      credit,
      placeholder: false,
      authorUsername: null as string | null,
    }
  }
  if (mostLiked.value) {
    return {
      url: mostLiked.value.url,
      credit: `Foto di @${mostLiked.value.authorUsername}`,
      placeholder: false,
      authorUsername: mostLiked.value.authorUsername,
    }
  }
  return {
    url: null as string | null,
    credit: null,
    placeholder: true,
    authorUsername: null,
  }
})

const signals = computed(() => {
  const s = props.place.stats
  if (!s)
    return []
  const out: { icon: string, value: string }[] = []
  if (s.likes) {
    out.push({
      icon: 'lucide:heart',
      value: compactNumber(s.likes),
    })
  }
  if (s.bookmarks) {
    out.push({
      icon: 'lucide:bookmark',
      value: compactNumber(s.bookmarks),
    })
  }
  return out
})

const visitRows = computed(() => {
  const v = props.place.scheda?.visitInfo
  if (!v)
    return []
  const rows: { label: string, value: string }[] = []
  if (v.hours)
    rows.push({ label: 'Orari', value: v.hours })
  if (v.tickets)
    rows.push({ label: 'Biglietti', value: v.tickets })
  if (v.reservation)
    rows.push({ label: 'Prenotazione', value: v.reservation })
  if (v.contacts?.phone)
    rows.push({ label: 'Telefono', value: v.contacts.phone })
  if (v.contacts?.website)
    rows.push({ label: 'Sito', value: v.contacts.website })
  return rows
})

// Synthetic hours/price line in the header (when available).
const synthInfo = computed(() => {
  const v = props.place.scheda?.visitInfo
  return [v?.hours, v?.tickets].filter(Boolean).join(' · ') || null
})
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
  background: var(--accent);
  color: var(--accent-fg);
  font-size: 10px;
  font-weight: var(--bold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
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
.hook {
  margin: 0;
  font-style: italic;
  color: var(--fg);
  font-size: 15px;
  line-height: 1.4;
}
.signals {
  display: flex;
  gap: 14px;
  color: var(--fg-mute);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.signal {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.synth {
  margin: 0;
  font-size: 13px;
  color: var(--fg-mute);
}
.editorial,
.visit {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.h {
  font-size: 16px;
  margin: 0;
}
.text {
  margin: 0;
  line-height: 1.6;
  font-size: 15px;
  color: var(--fg);
  white-space: pre-line;
}
.text.clamped {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.toggle {
  align-self: flex-start;
  color: var(--accent);
  font-size: 13px;
  font-weight: var(--bold);
}
.signature {
  margin: 0;
  font-size: 12px;
  color: var(--fg-dim);
  font-style: italic;
}
.visit-rows {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.visit-row {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 12px;
  font-size: 14px;
}
.visit-row dt {
  color: var(--fg-mute);
}
.visit-row dd {
  margin: 0;
}
.credits {
  font-size: 12px;
  color: var(--fg-dim);
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
</style>
