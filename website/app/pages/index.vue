<template>
  <div style="background-color: var(--bg-color);">
    <header>
      HEADER
    </header>
    <main>
      <AppBlock divider inline class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Settori
          </h2>
        </template>

        <div class="categories">
          <UiButton
            v-for="category in categories"
            :key="category.name"
            :to="`/settori/${category.slug}`"
            size="xl"
          >
            <span class="truncate"> {{ category.name }} </span> <sup>({{ category.amount }})</sup>
          </UiButton>
        </div>
      </AppBlock>
      <AppBlock divider inline class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Servizi
          </h2>
        </template>
        <div class="services">
          <UiButton
            v-for="service in services"
            :key="service.name"
            size="sm"
            rounded
            padded
            variant="outline"
          >
            <span class="truncate"> {{ service.name }} </span> <sup>({{ service.amount }})</sup>
          </UiButton>
        </div>
      </AppBlock>
      <!-- <AppBlock divider class="app-padding">
      <template #header>
        <h2 class="text-small uppercase">
          Località
        </h2>
      </template>
    </AppBlock> -->
      <AppBlock divider class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Ultimi aggiornamenti
          </h2>
        </template>
        <div class="updates">
          <CardUpdate
            v-for="{ title, slug, labels } in updates"
            :key="slug"
            :to="`/schede/${slug}`"
            :labels
          >
            <h2 class="title" v-html="title" />
          </CardUpdate>
        </div>
      </AppBlock>

      <AppBlock
        divider
        class="app-padding"
        :cta="{ to: 'news', size: 'sm', variant: 'ghost', label: 'Scopri le news', icon: 'arrow-right', class: 'uppercase' }"
      >
        <template #header>
          <h2 class="text-small uppercase">
            News
          </h2>
        </template>
        <div class="news">
          <CardNews
            v-for="{ title, slug, date } in news"
            :key="slug"
            :to="`/schede/${slug}`"
            :labels="['News']"
            :date
          >
            <h3 class="title" v-html="title" />
          </CardNews>
        </div>
      </AppBlock>
    </main>
  </div>
</template>

<script setup lang="ts">
interface Category {
  name: string
  slug: string
  amount: number
}

type Service = Category

const categories = ref<Category[]>([
  { slug: 'archivio', name: 'Archivio', amount: 28 },
  { slug: 'museo', name: 'Museo', amount: 9729 },
  { slug: 'biblioteca', name: 'Biblioteca', amount: 1239 },
  { slug: 'monumento', name: 'Monumento', amount: 29 },
  { slug: 'architettura', name: 'Architettura Civile', amount: 432 },
  { slug: 'parco', name: 'Parco Archeologico', amount: 420 },
  { slug: 'area', name: 'Area archeologica', amount: 67 },
  { slug: 'architettura', name: 'Architettura fortificata', amount: 693 },
  { slug: 'villa', name: 'Villa o palazzo di interesse storico o artistico', amount: 419 },
  { slug: 'parco', name: 'Parco o giardino di interesse storico o artistico', amount: 421 },
  { slug: 'chiesa', name: 'Chiesa o edificio di culto', amount: 7321 },
  { slug: 'museo', name: 'Museo di archeologia industriale', amount: 49 },
  { slug: 'altro', name: 'Altro', amount: 801 },
])

const services = ref<Service[]>([
  { slug: 'assistenza', name: 'Assistenza Disabili', amount: 28 },
  { slug: 'audioguide', name: 'Audioguide', amount: 9729 },
  { slug: 'biblioteca', name: 'Biblioteca', amount: 1239 },
  { slug: 'bookshop', name: 'Bookshop', amount: 29 },
  { slug: 'didascalie', name: 'Didascalie', amount: 432 },
  { slug: 'fototeca', name: 'Fototeca', amount: 420 },
  { slug: 'guardaroba', name: 'Guardaroba', amount: 67 },
  { slug: 'guide', name: 'Guide e cataloghi', amount: 693 },
  { slug: 'laboratorio', name: 'Laboratorio di restauro', amount: 419 },
  { slug: 'percorsi', name: 'Percorsi segnalati', amount: 421 },
  { slug: 'prestito', name: 'Prestito', amount: 7321 },
  { slug: 'sala', name: 'Sala Convegni', amount: 49 },
  { slug: 'sala', name: 'Sala didattica', amount: 28 },
  { slug: 'spazi', name: 'Spazi espositivi', amount: 9729 },
  { slug: 'visite', name: 'Visite guidate', amount: 1239 },
  { slug: 'altro', name: 'Altro', amount: 29 },
])

const updates = ref<Update[]>([
  { slug: 'Villa-Monastero-un-complesso-eclettico-sul-lago-di-Como', title: 'Villa Monastero: un complesso eclettico sul lago di Como', labels: ['Varenna', 'Lecco', 'Lombardia'] },
  { slug: 'la-cattedrale di parma-tra storia-cultura-e-capolavori-artistici', title: 'La Cattedrale di Parma: tra storia, cultura e capolavori artistici', labels: ['Parma', 'Reggio Emilia'] },
  { slug: 'un-luogo-dello-spirito-il-memoriale-brion-di-carlo-scarpa', title: 'Un luogo dello spirito: il Memoriale Brion di Carlo Scarpa', labels: ['San Vito di Altivole', 'Treviso', 'Veneto'] },
])

const news = ref<Update[]>([
  { date: '30 Aprile. 2026', slug: 'Villa-Monastero-un-complesso-eclettico-sul-lago-di-Como', title: 'Villa Monastero: un complesso eclettico sul lago di Como' },
  { date: '28 Aprile. 2026', slug: 'la-cattedrale di parma-tra storia-cultura-e-capolavori-artistici', title: 'La Cattedrale di Parma: tra storia, cultura e capolavori artistici' },
  { date: '25 Aprile. 2026', slug: 'un-luogo-dello-spirito-il-memoriale-brion-di-carlo-scarpa', title: 'Un luogo dello spirito: il Memoriale Brion di Carlo Scarpa' },
])
</script>

<style lang="postcss" scoped>
main {
  margin-top: 256px;
}

.categories,
.services {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;

  sup {
    font-size: var(--ui-text-extrasmall);
    margin: 0;
  }
}
.services sup {
  top: 0;
}

.updates {
  display: flex;
  gap: var(--app-gap);
  overflow-x: auto;

  h2 {
    font-size: var(--text-large);
    min-width: 30ch;
  }
}
.news {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: var(--app-gap);

  h3 {
    font-size: var(--text-large);
  }
}
</style>
