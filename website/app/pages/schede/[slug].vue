<template>
  <div>
    <component :is="headerComponent" v-bind="headerProps" />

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

      <section style="position: relative; background-color: var(--bg-color);">
        <Transition name="fade">
          <ul v-show="activeId" class="editorial-navigation">
            <li v-for="{ id } in pageData.editorial" :key="id">
              <UiButton :label="id" :variant="activeId === snakeCase(id) ? 'primary' : 'ghost'" @click="smoothScrollTo(snakeCase(id))" />
            </li>
          </ul>
        </Transition>
        <RecordEditorial
          v-for="value, key in pageData.editorial"
          :key
          ref="editorialSections"
          v-bind="value"
        />
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { snakeCase } from 'scule'
import { RecordHeaderEditorial, RecordHeaderFootprint, RecordHeaderSimple } from '#components'

const route = useRoute('schede-slug')
const { data } = await useFetch(`/api/schede/${route.params.slug}`)

if (!data.value)
  throw createError({ statusCode: 404, statusMessage: 'Pagina non trovata', fatal: true })

const pageData = computed(() => data.value!)

const headerComponent = computed(() => {
  if (pageData.value.header.image)
    return RecordHeaderEditorial
  else if (pageData.value.header.footprint)
    return RecordHeaderFootprint
  else
    return RecordHeaderSimple
})

const headerProps = reactivePick(pageData.value, 'title', 'editorial_title', 'address', 'header')

const { setTheme } = useNavigationTheme()
if (pageData.value.header.image)
  setTheme('dark')

const [DefineTemplate, ReuseTemplate] = createReusableTemplate()

const activeId = ref<string>()
const editorialSections = ref<HTMLElement[]>([])
useIntersectionObserver(editorialSections, (entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting && entry.target instanceof HTMLElement)
      activeId.value = entry.target.id
  }
}, { rootMargin: '-20% 0px -40% 0px', threshold: 0 })

function smoothScrollTo(id: string) {
  document.querySelector(`#${id}`)?.scrollIntoView({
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
  position: sticky;
  top: calc(100% - var(--app-gap));
  left: 50%;
  display: flex;
  justify-content: center;
  gap: 8px;
  font-size: 0;
  transform: translateY(-100%);
}
</style>
