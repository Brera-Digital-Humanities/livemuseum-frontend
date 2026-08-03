<template>
  <div style="background-color: var(--bg-color);">
    <header>
      <AppSearch>
        <div id="pnrr__container">
          <img src="/images/IT_Finanziato_dall_Unione_europea_RGB_BLACK.png" alt="Emblema dell’Unione Europea">
          <img src="/images/MIT_marchio esteso nero.png" alt="Marchio del MIT">
          <img src="/images/italia-domani-tracciato.png" alt="Logo di ItaliaDomani">
        </div>
      </AppSearch>
    </header>
    <main>
      <AppBlock
        v-if="data?.categories.length"
        divider
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Tipologia
          </h2>
        </template>

        <div class="categories">
          <UiButton
            v-for="{ name_it, count }, key in data.categories"
            :key
            :to="{ path: '/schede', query: { category: name_it } }"
            size="xl"
          >
            <span class="truncate"> {{ name_it }} </span> <sup>({{ count }})</sup>
          </UiButton>
        </div>
      </AppBlock>
      <AppBlock
        v-if="data?.services.length"
        divider
        inline
        class="app-padding"
      >
        <template #header>
          <h2 class="text-small uppercase">
            Servizi
          </h2>
        </template>
        <div class="services">
          <UiButton
            v-for="label, key in data.services"
            :key
            :to="{ path: '/schede', query: { services: [label] } }"
            size="sm"
            rounded
            padded
            variant="outline"
          >
            <span class="truncate"> {{ label }} </span> <!-- <sup>({{ amount }})</sup> -->
          </UiButton>
        </div>
      </AppBlock>
      <AppBlock divider class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Località
          </h2>
        </template>
        <SearchMap :center="[12.4964, 41.9028]" :zoom="5" />
      </AppBlock>
      <AppBlock divider inline class="app-padding">
        <template #header>
          <h2 class="text-small uppercase">
            Database
          </h2>
        </template>
        <div v-if="data?.numbers" class="numbers">
          <CardNumber
            v-for="[label, value] in Object.entries<number>(data.numbers)"
            :key="label"
            :label
            :value
          />
        </div>
      </AppBlock>
      <!-- <AppBlock divider class="app-padding" style="overflow: hidden;">
        <template #header>
          <h2 class="text-small uppercase">
            Ultimi aggiornamenti
          </h2>
        </template>
        <GalleryOverflow>
          <CardUpdate
            v-for="{ title, id, labels } in updates"
            :key="id"
            :to="`/schede/${id}`"
            :labels
            class="embla__slide"
          >
            <h2 class="title" v-html="title" />
          </CardUpdate>
        </GalleryOverflow>
      </AppBlock> -->
    </main>
  </div>
</template>

<script setup lang="ts">
const { data } = await useFetch('/api/homepage')

/* const updates = ref([
  { id: 'Villa-Monastero-un-complesso-eclettico-sul-lago-di-Como', title: 'Villa Monastero: un complesso eclettico sul lago di Como', labels: ['Varenna', 'Lecco', 'Lombardia'] },
  { id: 'la-cattedrale di parma-tra storia-cultura-e-capolavori-artistici', title: 'La Cattedrale di Parma: tra storia, cultura e capolavori artistici', labels: ['Parma', 'Reggio Emilia'] },
  { id: 'un-luogo-dello-spirito-il-memoriale-brion-di-carlo-scarpa', title: 'Un luogo dello spirito: il Memoriale Brion di Carlo Scarpa', labels: ['San Vito di Altivole', 'Treviso', 'Veneto'] },
]) */
</script>

<style lang="postcss" scoped>
header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 85vh;
  padding-top: 64px;

  #pnrr__container {
    position: absolute;
    inset-inline: 0;
    @supports not (inset-inline: 0) {
      left: 0;
      right: 0;
    }
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--app-gap);
    width: 100%;
    max-width: 480px;
    padding: var(--app-gap) var(--app-padding);
    mix-blend-mode: multiply;

    img {
      width: 100%;
      height: auto;
    }
  }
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

.numbers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: var(--app-gap);
  row-gap: var(--app-padding);

  @media (min-width: 1024px) {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }
}

.card-update h2 {
  font-size: var(--text-large);
  min-width: 25ch;
  max-width: 384px;
}
</style>
