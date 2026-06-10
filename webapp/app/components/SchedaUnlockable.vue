<template>
  <article class="scheda">
    <!-- Typographic placeholder cover — never an institutional photo. -->
    <header class="cover">
      <Icon :name="categoryIcon" size="56" />
      <span class="cover-label">{{ place.category }}</span>

      <NuxtLink to="/" class="back" aria-label="Indietro">
        <Icon name="lucide:arrow-left" size="20" />
      </NuxtLink>
      <span class="chip">da sbloccare</span>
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

      <!-- Dominant CTA — opens the in-app camera (not the library). -->
      <NuxtLink to="/capture" class="unlock-cta">
        <Icon name="lucide:camera" size="22" />
        <div class="cta-copy">
          <strong>Sii il primo a fotografarla</strong>
          <span>Scatta entro {{ RULES.UNLOCK_RADIUS_M }} m dal luogo per sbloccarla</span>
        </div>
        <Icon name="lucide:arrow-right" size="20" />
      </NuxtLink>

      <p class="badge-note">
        <Icon name="lucide:award" size="14" />
        Chi scatta la prima foto riceve il badge <strong>Scout</strong> e il credit permanente “prima foto di @tuonome”.
      </p>

      <!-- Full scheda data is present; only the visual is missing. -->
      <section v-if="place.scheda?.editorialText" class="editorial">
        <h2 class="h">
          Informazioni
        </h2>
        <p class="text">
          {{ place.scheda.editorialText }}
        </p>
      </section>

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

      <footer class="credits">
        <span v-if="place.institutionalSource">Fonte: {{ place.institutionalSource }}</span>
        <span v-if="place.license">· {{ place.license }}</span>
      </footer>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Place } from '#shared/types/place'
import { categoryIconFor } from '~/utils/category'
import { RULES } from '~/utils/rules'

const props = defineProps<{ place: Place }>()

const categoryIcon = computed(() => categoryIconFor(props.place.category))
const location = computed(() =>
  [props.place.municipality, props.place.region].filter(Boolean).join(' · '),
)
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
  return rows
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--fg-dim);
  background: repeating-linear-gradient(
    45deg,
    var(--bg-elev-2),
    var(--bg-elev-2) 10px,
    var(--bg-elev) 10px,
    var(--bg-elev) 20px
  );
}
.cover-label {
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 12px;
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
  background: rgba(0, 0, 0, 0.5);
  color: var(--accent);
  border: 1px solid var(--accent);
  font-size: 10px;
  font-weight: var(--bold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 4px 10px;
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
.unlock-cta {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--accent-fg);
  text-decoration: none;
}
.cta-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cta-copy strong {
  font-size: 16px;
}
.cta-copy span {
  font-size: 12px;
  opacity: 0.8;
}
.badge-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  color: var(--fg-mute);
  line-height: 1.4;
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
  white-space: pre-line;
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
