<template>
  <div style="background-color: var(--bg-color);">
    <header>
      <AppSearch />
    </header>
    <main>
      <AppBlock divider inline class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Tipologia
          </h2>
        </template>

        <div class="types">
          <UiButton
            v-for="type in types"
            :key="type.name"
            :to="`/schede?type=${type.name}`"
            size="xl"
          >
            <span class="truncate"> {{ type.name }} </span> <sup>({{ type.amount }})</sup>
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
            :to="`/schede?services=${service.name}`"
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
      <AppBlock divider inline class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Database
          </h2>
        </template>
        <AppNumbers />
      </AppBlock>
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
    </main>
  </div>
</template>

<script setup lang="ts">
const types = ref([
  { name: 'Archivio', amount: 28 },
  { name: 'Museo', amount: 9729 },
  { name: 'Biblioteca', amount: 1239 },
  { name: 'Monumento', amount: 29 },
  { name: 'Architettura Civile', amount: 432 },
  { name: 'Parco Archeologico', amount: 420 },
  { name: 'Area archeologica', amount: 67 },
  { name: 'Architettura fortificata', amount: 693 },
  { name: 'Villa o palazzo di interesse storico o artistico', amount: 419 },
  { name: 'Parco o giardino di interesse storico o artistico', amount: 421 },
  { name: 'Chiesa o edificio di culto', amount: 7321 },
  { name: 'Museo di archeologia industriale', amount: 49 },
  { name: 'Altro', amount: 801 },
])
const services = ref([
  { name: 'Assistenza Disabili', amount: 28 },
  { name: 'Audioguide', amount: 9729 },
  { name: 'Biblioteca', amount: 1239 },
  { name: 'Bookshop', amount: 29 },
  { name: 'Didascalie', amount: 432 },
  { name: 'Fototeca', amount: 420 },
  { name: 'Guardaroba', amount: 67 },
  { name: 'Guide e cataloghi', amount: 693 },
  { name: 'Laboratorio di restauro', amount: 419 },
  { name: 'Percorsi segnalati', amount: 421 },
  { name: 'Prestito', amount: 7321 },
  { name: 'Sala Convegni', amount: 49 },
  { name: 'Sala didattica', amount: 28 },
  { name: 'Spazi espositivi', amount: 9729 },
  { name: 'Visite guidate', amount: 1239 },
  { name: 'Altro', amount: 29 },
])

const updates = ref([
  { slug: 'Villa-Monastero-un-complesso-eclettico-sul-lago-di-Como', title: 'Villa Monastero: un complesso eclettico sul lago di Como', labels: ['Varenna', 'Lecco', 'Lombardia'] },
  { slug: 'la-cattedrale di parma-tra storia-cultura-e-capolavori-artistici', title: 'La Cattedrale di Parma: tra storia, cultura e capolavori artistici', labels: ['Parma', 'Reggio Emilia'] },
  { slug: 'un-luogo-dello-spirito-il-memoriale-brion-di-carlo-scarpa', title: 'Un luogo dello spirito: il Memoriale Brion di Carlo Scarpa', labels: ['San Vito di Altivole', 'Treviso', 'Veneto'] },
])
</script>

<style lang="postcss" scoped>
header {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 85vh;
  padding-top: 64px;
}

.types,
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
