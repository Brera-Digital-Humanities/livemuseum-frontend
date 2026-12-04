<template>
  <article class="snippet" :class="[`ctx-${context}`, `scheda-${place.schedaType}`]">
    <!-- Trigger event header (feed only) -->
    <NuxtLink
      v-if="context === 'feed' && trigger"
      :to="placePath"
      class="trigger"
    >
      <span class="trigger-icon" :class="{ unlock: triggerEvent?.kind === 'place_unlocked' }">
        <Icon :name="trigger.icon" size="14" />
      </span>
      <span class="trigger-text">{{ trigger.text }}</span>
      <span v-if="triggerAt" class="trigger-time">{{ triggerAt }}</span>
    </NuxtLink>

    <div class="card-body">
      <!-- A · Cover (tap → place) -->
      <div class="cover" :class="{ placeholder: cover.placeholder || coverFailed }">
        <NuxtLink :to="placePath" class="cover-link">
          <img
            v-if="cover.url && !coverFailed"
            :src="cover.url"
            :alt="place.name"
            loading="lazy"
            @error="coverFailed = true"
          >
          <div v-else class="cover-ph">
            <Icon :name="categoryIcon" size="40" />
          </div>
        </NuxtLink>

        <!-- C · schedaType chip -->
        <span class="chip" :class="chip.cls">{{ chip.label }}</span>

        <!-- B · Cover credit — author tap → profile (own link, not nested in the cover) -->
        <NuxtLink v-if="credit && creditLink" :to="creditLink" class="credit credit-link">
          {{ credit }}
        </NuxtLink>
        <span v-else-if="credit" class="credit">{{ credit }}</span>
      </div>

      <div class="meta">
        <!-- D · Title + E · engagement signals -->
        <div class="title-row">
          <NuxtLink :to="placePath" class="title">
            {{ place.name }}
          </NuxtLink>
          <div v-if="signals.length" class="signals">
            <span v-for="s in signals" :key="s.icon" class="signal">
              <Icon :name="s.icon" size="13" />{{ s.value }}
            </span>
          </div>
        </div>

        <!-- F · Editorial hook (livemuseum only, never a fallback) -->
        <p v-if="hook" class="hook">
          {{ hook }}
        </p>

        <!-- G · Category + H · Location -->
        <div class="loc">
          <span class="cat"><Icon :name="categoryIcon" size="13" />{{ place.category }}</span>
          <span class="sep">·</span>
          <span>{{ location }}</span>
          <template v-if="distanceLabel">
            <span class="sep">·</span>
            <span class="dist">{{ distanceLabel }}</span>
          </template>
        </div>

        <!-- unlockable CTA, or I · stats row -->
        <div v-if="place.schedaType === 'unlockable'" class="cta">
          <UiButton
            to="/capture"
            variant="accent"
            size="sm"
            rounded
            label="Sbloccalo tu"
            icon="lucide:unlock"
          />
        </div>
        <div v-else-if="stats.length" class="stats">
          <template v-for="(st, i) in stats" :key="st.label">
            <span v-if="i > 0" class="sep">·</span>
            <span class="stat">{{ st.value }} {{ st.label }}</span>
          </template>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Place } from '#shared/types/place'
import type { TriggerEvent } from '#shared/types/stream'
import { categoryIconFor } from '~/utils/category'
import { compactNumber, formatDistance, timeAgo } from '~/utils/format'

const props = withDefaults(defineProps<{
  place: Place
  context?: 'feed' | 'list' | 'map-peek'
  triggerEvent?: TriggerEvent
  showDistance?: boolean
  distanceM?: number
}>(), {
  context: 'feed',
})

const placePath = computed(() => `/places/${props.place.slug}` as const)
// Lets the place page fetch by id (fast) instead of by slug (slow on the API).
watchEffect(() => rememberPlaceId(props.place.slug, props.place.id))

// A · cover — priority: feed photo (UGC) → editorial/db cover → placeholder.
const cover = computed(() => {
  if (props.triggerEvent?.photoUrl)
    return { url: props.triggerEvent.photoUrl, placeholder: false }
  if (props.place.schedaType === 'unlockable')
    return { url: null as string | null, placeholder: true }
  const url = props.place.scheda?.coverUrl ?? null
  return { url, placeholder: !url }
})

// Fall back to the placeholder when the cover image itself fails to load — church
// covers hot-link beweb.chiesacattolica.it, which 504s often. Reset per cover URL.
const coverFailed = ref(false)
watch(() => cover.value.url, () => {
  coverFailed.value = false
})

// B · cover credit.
const credit = computed(() => {
  if (props.triggerEvent?.actor)
    return `Foto di ${props.triggerEvent.actor}`
  const c = props.place.scheda?.coverCredit
  if (!c)
    return null
  if (c.kind === 'ugc')
    return `Foto di ${c.authorUsername}`
  if (c.kind === 'editorial')
    return `a cura di ${c.editor}`
  // Database images: the source is the record's open-data URL — show just its
  // site ("Fonte: beweb.chiesacattolica.it") rather than the full link.
  try {
    return `Fonte: ${new URL(c.source).hostname.replace(/^www\./, '')}`
  }
  catch {
    return c.source
  }
})

// Author profile link for the cover credit (feed UGC covers carry the user id).
const creditLink = computed(() =>
  props.triggerEvent?.actorId
    ? `/u/${props.triggerEvent.actorId}`
    : null,
)

// C · schedaType chip.
const chip = computed(() => {
  switch (props.place.schedaType) {
    case 'livemuseum':
      return { label: 'livemuseum', cls: 'chip-accent' }
    case 'unlockable':
      return { label: 'da sbloccare', cls: 'chip-unlock' }
    case 'community':
      return { label: 'contributo community', cls: 'chip-community' }
    default:
      return { label: 'base', cls: 'chip-base' }
  }
})

const trigger = computed(() => {
  const e = props.triggerEvent
  if (!e)
    return null
  switch (e.kind) {
    case 'photo_uploaded':
      return { icon: 'lucide:camera', text: `nuova foto${e.actor
        ? ` · ${e.actor}`
        : ''}` }
    case 'place_unlocked':
      return { icon: 'lucide:unlock', text: `sbloccato${e.actor
        ? ` da ${e.actor}`
        : ''}` }
    case 'comment_added':
      return { icon: 'lucide:message-circle', text: `commento${e.actor
        ? ` · ${e.actor}`
        : ''}` }
    case 'editorial_highlight':
      return { icon: 'lucide:sparkles', text: 'in evidenza · redazione' }
    default:
      return null
  }
})
const triggerAt = computed(() => (props.triggerEvent?.at
  ? timeAgo(props.triggerEvent.at)
  : ''))

// F · editorial hook — livemuseum only, no automatic fallback.
const hook = computed(() =>
  props.place.schedaType === 'livemuseum'
    ? props.place.scheda?.editorialHook ?? null
    : null,
)

const location = computed(() =>
  [props.place.municipality, props.place.region].filter(Boolean).join(' · '),
)
const distanceLabel = computed(() =>
  props.showDistance && typeof props.distanceM === 'number'
    ? formatDistance(props.distanceM)
    : null,
)

const categoryIcon = computed(() => categoryIconFor(props.place.category))

// E · engagement signals (likes + bookmarks — visits not in API yet).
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

// I · stats row (photos · reviews · visits — show what the API provides).
const stats = computed(() => {
  const s = props.place.stats
  if (!s)
    return []
  const out: { value: string, label: string }[] = []
  if (s.photos) {
    out.push({
      value: compactNumber(s.photos),
      label: 'foto',
    })
  }
  if (s.reviews) {
    out.push({
      value: compactNumber(s.reviews),
      label: 'recensioni',
    })
  }
  if (s.visits) {
    out.push({
      value: compactNumber(s.visits),
      label: 'visite',
    })
  }
  else if (s.comments) {
    out.push({
      value: compactNumber(s.comments),
      label: 'commenti',
    })
  }
  return out
})
</script>

<style scoped>
.snippet {
  background: var(--bg-elev);
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid transparent;
}
.scheda-community {
  border-color: rgba(255, 90, 90, 0.35);
}
.scheda-livemuseum {
  border-color: rgba(255, 216, 74, 0.25);
}

/* Trigger header (feed) */
.trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  text-decoration: none;
  color: var(--fg-mute);
  font-size: 12px;
}
.trigger-icon {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--bg-elev-2);
  color: var(--fg);
}
.trigger-icon.unlock {
  background: var(--accent);
  color: var(--accent-fg);
}
.trigger-text {
  font-weight: var(--bold);
  color: var(--fg);
}
.trigger-time {
  margin-left: auto;
  font-variant-numeric: tabular-nums;
}

/* Cover */
.cover {
  position: relative;
  aspect-ratio: 16 / 10;
  background: #000;
}
.cover-link {
  display: block;
  width: 100%;
  height: 100%;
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
.chip {
  position: absolute;
  top: 10px;
  right: 10px;
  pointer-events: none;
  font-size: 10px;
  font-weight: var(--bold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 4px 8px;
  border-radius: var(--radius-pill);
  backdrop-filter: blur(6px);
}
.chip-accent {
  background: var(--accent);
  color: var(--accent-fg);
}
.chip-unlock {
  background: rgba(0, 0, 0, 0.5);
  color: var(--accent);
  border: 1px solid var(--accent);
}
.chip-community {
  background: rgba(255, 90, 90, 0.15);
  color: var(--danger);
  border: 1px solid rgba(255, 90, 90, 0.5);
}
.chip-base {
  background: rgba(0, 0, 0, 0.5);
  color: var(--fg-mute);
}
.credit {
  position: absolute;
  left: 10px;
  bottom: 10px;
  font-size: 11px;
  color: var(--fg);
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(6px);
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  text-decoration: none;
  /* stay inside the cover, even on the narrow list thumbnails */
  max-width: calc(100% - 20px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.credit-link {
  font-weight: var(--bold);
}

/* Meta */
.meta {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.title {
  font-weight: var(--bold);
  font-size: 16px;
  line-height: 1.25;
  color: var(--fg);
  text-decoration: none;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.signals {
  display: flex;
  gap: 10px;
  flex-shrink: 0;
  color: var(--fg-mute);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.signal {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.hook {
  margin: 0;
  font-style: italic;
  color: var(--fg-mute);
  font-size: 13px;
  line-height: 1.4;
}
.loc {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 12px;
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
.dist {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
.stats {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--fg-mute);
  font-variant-numeric: tabular-nums;
}
.stat {
  font-weight: var(--medium);
}
.cta {
  margin-top: 2px;
}

/* list context — horizontal dense layout */
.ctx-list .card-body {
  display: grid;
  grid-template-columns: 116px 1fr;
}
.ctx-list .cover {
  aspect-ratio: 1 / 1;
  border-radius: var(--radius) 0 0 var(--radius);
}
.ctx-list .meta {
  padding: 12px 14px;
}

/* map-peek context — reduced */
.ctx-map-peek .cover {
  aspect-ratio: 16 / 9;
}
.ctx-map-peek .hook {
  display: none;
}
</style>
