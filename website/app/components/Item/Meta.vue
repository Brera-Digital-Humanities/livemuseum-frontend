<template>
  <section class="item-meta app-padding">
    <div class="item-meta__inner">
      <div class="item-meta__rows">
        <ItemMetaRow
          v-for="row in topRows"
          :key="row.label"
          :label="row.label"
          :value="row.value"
          :pills="row.pills"
        />
      </div>

      <div class="item-meta__map">
        <ItemMap :center="map.center" :zoom="map.zoom" :marker="map.marker" />
      </div>

      <div class="item-meta__rows">
        <ItemMetaRow
          v-for="row in bottomRows"
          :key="row.label"
          :label="row.label"
          :value="row.value"
          :pills="row.pills"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
interface MetaPill { text: string, href?: string }
interface MetaRowData { label: string, value?: string, pills?: MetaPill[] }

interface MetaProps {
  topRows: MetaRowData[]
  bottomRows: MetaRowData[]
  map: { center: [number, number], zoom: number, marker?: [number, number] }
}

defineProps<MetaProps>()
</script>

<style lang="postcss" scoped>
.item-meta {
  display: flex;
  justify-content: center;
  padding-block: 32px;
}

.item-meta__inner {
  width: 100%;
  max-width: 1376px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.item-meta__rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-meta__map {
  width: 100%;
  height: 384px;
}

@media (max-width: 767px) {
  .item-meta__map {
    height: 320px;
  }
}
</style>
