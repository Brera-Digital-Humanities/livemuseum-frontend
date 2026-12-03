<template>
  <div>
    <RecordHeaderEditorial v-if="pageData.image_url" v-bind="placeProps" :image_url="pageData.image_url" />
    <RecordHeaderFootprint
      v-else-if="pageData.footprint"
      :title="pageData.title"
      :editorial_title="story?.title"
      :address="address"
      :footprint="pageData.footprint"
    />
    <RecordHeaderSimple v-else v-bind="placeProps" />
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
          <RecordItem v-if="pageData.opening_days_info" label="Giorni di apertura">
            <p>{{ pageData.opening_days_info }}</p>
          </RecordItem>
          <RecordItem v-else-if="pageData.days_open?.length" label="Giorni di apertura">
            <UiBadge
              v-for="day in pageData.days_open"
              :key="day"
              class="uppercase"
              size="sm"
              :label="day"
            />
          </RecordItem>
          <RecordItem v-if="pageData.opening_hours_info || pageData.hours_open" label="Orari di apertura">
            <p>{{ pageData.opening_hours_info || pageData.hours_open }}</p>
          </RecordItem>
          <RecordItem v-if="pageData.tickets_info" label="Biglietti">
            <p v-html="pageData.tickets_info" />
          </RecordItem>
          <RecordItem v-if="pageData.booking_info" label="Prenotazione">
            <p v-html="pageData.booking_info" />
          </RecordItem>
          <RecordItem v-if="pageData.guided_tour_info" label="Visite guidate">
            <p>{{ pageData.guided_tour_info }}</p>
          </RecordItem>
          <RecordItem v-if="contacts.length" label="Contatti">
            <UiButton
              v-for="contact in contacts"
              :key="contact.to"
              :to="contact.to"
              size="sm"
              :label="contact.label"
            />
          </RecordItem>
          <RecordItem v-if="pageData.social_links.length" label="Social">
            <UiButton
              v-for="link in pageData.social_links"
              :key="link.url"
              :to="link.url"
              size="sm"
              :label="SOCIAL_LABELS[link.network ?? 'other']"
            />
          </RecordItem>
          <RecordItem v-if="pageData.related_links.length" label="Siti correlati">
            <UiButton
              v-for="link in pageData.related_links"
              :key="link.url"
              :to="link.url"
              size="sm"
              :label="link.label || link.url"
            />
          </RecordItem>
          <RecordItem v-if="pageData.external_links.length" label="Collegamenti esterni">
            <UiButton
              v-for="link in pageData.external_links"
              :key="link.url"
              :to="link.url"
              size="sm"
              :label="link.label || link.url"
            />
          </RecordItem>
        </dl>
      </section>

      <section v-if="pageData.pictures?.length" style="overflow: hidden">
        <GalleryOverflow class="app-padding">
          <figure v-for="(item, key) in pageData.pictures" :key class="embla__slide">
            <img :src="item.picture" :alt="item.caption ?? ''">
            <UiBadge v-if="item.user" as="figcaption" variant="secondary">
              {{ item.user.username }}
            </UiBadge>
          </figure>
        </GalleryOverflow>
      </section>

      <section v-if="story" ref="editorialWrapperRef" style="position: relative; background-color: var(--bg-color); overflow: hidden;">
        <ul
          v-show="activeAnchor"
          class="editorial-navigation"
          role="navigation"
          aria-label="Indice della scheda"
        >
          <li v-for="{ anchor, title } in navigation" :key="anchor">
            <UiButton :label="title" :variant="activeAnchor === anchor ? 'primary' : 'ghost'" @click="smoothScrollTo(anchor)" />
          </li>
        </ul>
        <header class="app-padding record__story-header">
          <h2 class="title title-large">
            {{ story.title }}
          </h2>
          <p v-if="story.abstract" class="text-large">
            {{ story.abstract }}
          </p>
        </header>
        <RecordStorySection v-for="section, key in sections" :key v-bind="section" />
        <RecordStoryCredits
          :author="story.author"
          :cover-caption="story.cover_caption"
          :sources="story.sources"
          :photo-sources="story.photo_sources"
        />
      </section>
      <!-- <AppBlock
        :divider="!story"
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
import type { PoiDetail, SocialNetwork } from '#layers/api/shared/types/api'
import type { WithFootprint } from '#shared/types'

const route = useRoute('schede-id')
const { data } = await useFetch<WithFootprint<PoiDetail>>(`/api/records/${route.params.id}`)
if (!data.value)
  throw createError({ status: 404, message: 'Scheda non trovata', fatal: true })

const pageData = computed(() => data.value!)
const story = computed(() => pageData.value.story)

const placeProps = computed(() => {
  const { title, category_app, region, province, city } = pageData.value
  return {
    title,
    category_app,
    region,
    province,
    city,
  }
})
const address = computed(() => {
  const { city, province, region } = pageData.value
  return [
    city,
    province !== city
      ? province
      : null,
    region,
  ].filter((part): part is string => !!part)
})

const SOCIAL_LABELS: Record<SocialNetwork, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  threads: 'Threads',
  other: 'Social',
}

const contacts = computed(() => {
  const { website, phone, email } = pageData.value
  return [
    website && { to: website, label: 'Sito ufficiale' },
    phone && { to: `tel:${phone.replace(/\s+/g, '')}`, label: phone },
    email && { to: `mailto:${email}`, label: email },
  ].filter(contact => !!contact)
})

const sections = computed(() => story.value
  ? storySections(story.value.blocks)
  : [])
const navigation = computed(() => sections.value.filter((section): section is typeof section & { anchor: string, title: string } => !!section.anchor && !!section.title))

const { setTheme } = useNavigationTheme()
if (pageData.value.image_url)
  setTheme('dark')

const editorialWrapper = useTemplateRef('editorialWrapperRef')
const { y } = useWindowScroll()
const { height } = useWindowSize()
const { top, bottom } = useElementBounding(editorialWrapper)

const activeAnchor = computed(() => {
  if (!import.meta.client || !navigation.value.length)
    return undefined
  if (!(top.value <= 0 && bottom.value >= height.value))
    return undefined

  const viewportTop = y.value
  const viewportBottom = viewportTop + height.value

  let currentAnchor: string | undefined
  let currentVisibleArea = 0

  for (const { anchor } of navigation.value) {
    const section = document.getElementById(anchor)
    if (!section)
      continue

    const { top, bottom } = section.getBoundingClientRect()
    const sectionTop = top + viewportTop
    const sectionBottom = bottom + viewportTop
    const visibleArea = Math.max(0, Math.min(sectionBottom, viewportBottom) - Math.max(sectionTop, viewportTop))
    if (visibleArea > currentVisibleArea) {
      currentAnchor = anchor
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

.record__story-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--app-gap);
  padding-top: 192px;
  text-align: center;

  p {
    max-width: 50ch;
  }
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
