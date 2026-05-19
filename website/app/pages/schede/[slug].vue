<template>
  <div>
    <Primitive :as="pageData.header.image ? RecordHeaderEditorial : RecordHeaderSimple" v-bind="headerProps" />
    <main>
      <DefineTemplate v-slot="{ item: { label, content } }">
        <RecordItem :label>
          <template v-for="value, key in content" :key>
            <UiButton v-if="typeof value === 'object'" v-bind="value" size="sm" />
            <span v-else v-html="value" />
          </template>
        </RecordItem>
      </DefineTemplate>

      <section class="app-padding record__intro prose" v-html="pageData.intro" />
      <section class="app-padding app-content" style="margin-top: 48px;">
        <dl class="record__info">
          <ReuseTemplate v-for="item, key in pageData.details.filter(({ type }) => type !== 'bottom')" :key :item />
        </dl>
        <RecordMap :center="pageData.location" :zoom="14" :marker="pageData.location" />
        <dl class="record__info">
          <ReuseTemplate v-for="item, key in pageData.details.filter(({ type }) => type === 'bottom')" :key :item />
        </dl>
      </section>

      <section style="overflow: hidden;">
        <GalleryOverflow class="app-padding">
          <figure v-for="item, key in pageData.gallery" :key class="embla__slide">
            <img :src="item.src" :alt="item.alt">
            <UiBadge v-if="item.username" as="figcaption" variant="secondary">
              {{ item.username }}
            </UiBadge>
          </figure>
        </GalleryOverflow>
      </section>

      <section ref="editorialWrapperRef" style="position: relative; background-color: var(--bg-color); overflow: hidden;">
        <ul v-show="activeId" class="editorial-navigation">
          <li v-for="{ id } in pageData.editorial" :key="snakeCase(id)">
            <UiButton :label="id" :variant="activeId === snakeCase(id) ? 'primary' : 'ghost'" @click="smoothScrollTo(snakeCase(id))" />
          </li>
        </ul>
        <RecordEditorial v-for="value, key in pageData.editorial" :key v-bind="value" />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { snakeCase } from 'scule'
import { RecordHeaderEditorial, RecordHeaderSimple } from '#components'

const route = useRoute('schede-slug')
const { data } = await useFetch(`/api/records/${route.params.slug}`)
if (!data.value)
  throw createError({ statusCode: 404, statusMessage: 'Pagina non trovata', fatal: true })

const pageData = computed(() => data.value!)

const headerProps = reactivePick(pageData.value, 'title', 'editorial_title', 'address', 'header')

const { setTheme } = useNavigationTheme()
if (pageData.value.header.image)
  setTheme('dark')

const [DefineTemplate, ReuseTemplate] = createReusableTemplate()

const editorialWrapper = useTemplateRef('editorialWrapperRef')
const { y } = useWindowScroll()
const { height } = useWindowSize()
const { top, bottom } = useElementBounding(editorialWrapper)
const activeId = computed(() => {
  if (!import.meta.client)
    return undefined
  if (!(top.value <= 0 && bottom.value >= height.value))
    return undefined

  const viewportTop = y.value
  const viewportBottom = viewportTop + height.value

  let currentId: string | undefined
  let currentVisibleArea = 0

  for (const { id } of pageData.value.editorial) {
    const section = document.getElementById(snakeCase(id))
    if (!section)
      continue

    const { top, bottom } = section.getBoundingClientRect()
    const sectionTop = top + viewportTop
    const sectionBottom = bottom + viewportTop
    const visibleArea = Math.max(0, Math.min(sectionBottom, viewportBottom) - Math.max(sectionTop, viewportTop))
    if (visibleArea > currentVisibleArea) {
      currentId = snakeCase(id)
      currentVisibleArea = visibleArea
    }
  }

  return currentId
})

function smoothScrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: 'smooth',
  })
}
</script>

<style lang="postcss" scoped>
main {
  display: flex;
  flex-direction: column;
  gap: var(--app-padding);
}

.record__intro,
.record__storytelling {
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
</style>
