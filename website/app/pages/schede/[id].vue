<template>
  <div>
    <!-- <Primitive :as="pageData.image_url ? RecordHeaderEditorial : RecordHeaderSimple" v-bind="headerProps" /> -->
    <Primitive :as="headerComponent" v-bind="headerProps" />
    <main>
      <section class="app-padding record__intro prose" v-html="pageData.descr" />
      <section class="app-padding app-content" style="margin-top: 48px">
        <dl class="record__info">
          <RecordItem label="Tipologia">
            <p v-html="pageData.type" />
          </RecordItem>
          <RecordItem label="Indirizzo">
            <address style="font-style: unset">
              {{ pageData.fulladdress }}
            </address>
            <UiButton
              :to="`https://maps.google.com/?q=${pageData.lat},${pageData.lng}`"
              size="sm"
              label="Naviga"
            />
          </RecordItem>
        </dl>
        <RecordMap
          v-if="pageData.lng && pageData.lat"
          :center="[pageData.lng, pageData.lat]"
          :zoom="14"
          :marker="[pageData.lng, pageData.lat]"
        />
        <dl v-else style="height: 8px" />
        <dl class="record__info">
          <RecordItem v-if="pageData.services?.length" label="Servizi">
            <UiBadge
              v-for="(value, key) in pageData.services"
              :key
              size="sm"
              :label="value"
            />
          </RecordItem>
          <RecordItem v-if="pageData.days_open?.length" label="Giorni di apertura">
            <UiBadge
              v-for="(value, key) in pageData.days_open"
              :key
              class="uppercase"
              size="sm"
              :label="value"
            />
          </RecordItem>
          <RecordItem v-if="pageData.hours_open" label="Orari di apertura">
            <p v-html="pageData.hours_open" />
          </RecordItem>
          <RecordItem v-if="pageData.tickets_info" label="Biglietti">
            <p v-html="pageData.tickets_info" />
          </RecordItem>
          <RecordItem v-if="pageData.booking_info" label="Prenotazione">
            <p v-html="pageData.booking_info" />
          </RecordItem>
        </dl>
      </section>

      <section v-if="pageData.pictures?.length" style="overflow: hidden">
        <GalleryOverflow class="app-padding">
          <figure v-for="(item, key) in pageData.pictures" :key class="embla__slide">
            <img :src="item.picture">
            <UiBadge v-if="item.user" as="figcaption" variant="secondary">
              {{ item.user.username }}
            </UiBadge>
          </figure>
        </GalleryOverflow>
      </section>

      <section v-if="pageData.editorial" ref="editorialWrapperRef" style="position: relative; background-color: var(--bg-color); overflow: hidden;">
        <ul
          v-show="activeAnchor"
          class="editorial-navigation"
          role="navigation"
          aria-label="Editorial table of contents"
        >
          <li v-for="{ navigation } in pageData.editorial.sections" :key="navigation.anchor">
            <UiButton :label="navigation.label" :variant="activeAnchor === navigation.anchor ? 'primary' : 'ghost'" @click="smoothScrollTo(navigation.anchor)" />
          </li>
        </ul>
        <RecordEditorial v-for="section, key in pageData.editorial.sections" :key v-bind="section" />
        <RecordEditorialCredits v-if="pageData?.editorial?.credits" v-bind="pageData.editorial.credits" />
      </section>
      <!-- <AppBlock
        :divider="!pageData.editorial"
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Schede correlate
          </h2>
        </template>
        <div v-if="pageData.related_records" class="records__container">
          <CardRecord v-for="record in pageData.related_records" :key="record.id" v-bind="record" />
        </div>
      </AppBlock> -->
    </main>
  </div>
</template>

<script setup lang="ts">
import type { DatabaseRecord } from '#shared/types'
import { RecordHeaderEditorial, RecordHeaderFootprint, RecordHeaderSimple } from '#components'

const route = useRoute('schede-id')
// The template-literal URL also matches `/api/records/all`, so name the response type
const { data } = await useFetch<DatabaseRecord>(`/api/records/${route.params.id}`)
if (!data.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Pagina non trovata',
    fatal: true,
  })
}

const pageData = computed(() => data.value!)

const headerComponent = computed(() => {
  if (pageData.value.image_url)
    return RecordHeaderEditorial
  else if (pageData.value.footprint)
    return RecordHeaderFootprint
  else
    return RecordHeaderSimple
})
const headerProps = reactivePick(
  pageData.value,
  'title',
  'image_url',
  'category_app',
  'region',
  'province',
  'city',
  'footprint',
)

const { setTheme } = useNavigationTheme()
if (pageData.value.image_url)
  setTheme('dark')

const editorialWrapper = useTemplateRef('editorialWrapperRef')
const { y } = useWindowScroll()
const { height } = useWindowSize()
const { top, bottom } = useElementBounding(editorialWrapper)

const activeAnchor = computed(() => {
  if (!import.meta.client || !pageData.value.editorial?.sections?.length)
    return undefined
  if (!(top.value <= 0 && bottom.value >= height.value))
    return undefined

  const viewportTop = y.value
  const viewportBottom = viewportTop + height.value

  let currentAnchor: string | undefined
  let currentVisibleArea = 0

  for (const { navigation } of pageData.value.editorial.sections) {
    const section = document.getElementById(navigation.anchor)
    if (!section)
      continue

    const { top, bottom } = section.getBoundingClientRect()
    const sectionTop = top + viewportTop
    const sectionBottom = bottom + viewportTop
    const visibleArea = Math.max(0, Math.min(sectionBottom, viewportBottom) - Math.max(sectionTop, viewportTop))
    if (visibleArea > currentVisibleArea) {
      currentAnchor = navigation.anchor
      currentVisibleArea = visibleArea
    }
  }
  return currentAnchor
})

function smoothScrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: 'smooth',
  })
}

useHead({
  title: pageData.value?.title,
})
</script>

<style scoped>
main {
  display: flex;
  flex-direction: column;
  gap: var(--app-padding);
}

.record__intro,
.record__storytelling {
  width: 100%;
  max-width: 65ch;
  margin: 96px auto;
}

.record__info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.gallery-overflow {
  margin-top: 96px;

  figure {
    position: relative;
    margin: 0;

    &:focus-within {
      figcaption {
        opacity: 1;
      }
    }

    @media (hover) {
      &:hover figcaption {
        opacity: 1;
      }
    }

    img {
      height: 320px;
      width: auto;
      max-width: 100%;
      object-fit: cover;

      @media (min-width: 768px) {
        height: 480px;
      }

      @media (min-width: 1024px) {
        height: 640px;
      }
    }

    figcaption {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      opacity: 0;
      transition: opacity 299ms ease;
      pointer-events: none;
    }
  }
}

.editorial-navigation {
  position: fixed;
  bottom: 0;
  inset-inline: 0;

  @supports not (inset-inline: 0) {
    left: 0;
    right: 0;
  }

  display: flex;
  justify-content: center;
  gap: 8px;
  padding: var(--app-gap);
  font-size: 0;
  z-index: 5;

  &::before {
    content: '';
    position: absolute;
    inset-inline: 0;

    @supports not (inset-inline: 0) {
      left: 0;
      right: 0;
    }

    bottom: 0;
    height: 125%;
    background-color: var(--bg-color);
    mask-image: linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, 1) 85%);
    z-index: -1;
  }
}

.records__container {
  display: grid;
  column-gap: var(--app-gap);
  row-gap: 48px;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 384px), 1fr));
  margin: 0 64px 48px;
}
</style>
