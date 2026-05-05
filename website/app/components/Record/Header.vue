<template>
  <header ref="el" class="dark header-record">
    <div class="header-record__container">
      <h1 class="title app-padding">
        Castello di Torrechiara: viaggio tra storia, arte e leggende
      </h1>
      <div class="header-record-cover" :style="{ width: `${scrollPercentage * 100}%`, height: `${scrollPercentage * 100}%`, opacity: Number.isNaN(scrollPercentage) ? 0 : 1 }" data-allow-mismatch="style">
        <img src="https://livemuseum.it/wp-content/uploads/2024/10/Castello_di_Torrechiara_birdsview-2048x1536.jpg">
      </div>
      <div class="header-record__labels" :style="{ transform: `translateY(-${height * 2 * scrollPercentage}%)` }">
        <UiBadge label="Castello di Torrechiara" />
        <ul>
          <li>
            <UiBadge label="Castello di Torrechiara" />
          </li>
          <li>
            <UiBadge label="Castello di Torrechiara" />
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const el = useTemplateRef('el')
const { height } = useElementSize(el)
const { y } = useWindowScroll()

const scrollPercentage = computed(() => Math.max(0, Math.min(y.value / (height.value / 2) * 100, 100)) / 100)
const scrollOpacity = computed(() => 1 - (Number.isNaN(scrollPercentage.value) ? 0 : scrollPercentage.value))
</script>

<style lang="postcss" scoped>
header {
  position: relative;
  height: 200vh;
  color: var(--ui-neutral-text);
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    @supports not (inset: 0) {
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }
    width: 100%;
    height: 100%;
    z-index: -1;
    background-color: var(--ui-neutral-background);
    opacity: v-bind(scrollOpacity);
  }
}

.header-record__container {
  position: sticky;
  top: 0;
  inset-inline: 0;
  @supports not (inset-inline: 0) {
    left: 0;
    right: 0;
  }
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 96px var(--app-padding) var(--app-gap);

  h1 {
    max-width: 25ch;
    margin: auto;
    font-size: clamp(var(--title-large), 5vw, 72px);
    text-align: center;
    line-height: 1;
  }

  .header-record-cover {
    position: absolute;
    top: 50%;
    left: 50%;
    min-width: min(25vw, 384px);
    min-height: max(35vh, 384px);
    max-width: calc(100% - var(--app-padding) * 2);
    max-height: calc(100% - var(--app-gap) * 2);
    transform: translate(-50%, -50%);
    transition: all 200ms ease-out;
    z-index: -1;
    &::before {
      content: '';
      position: absolute;
      inset: 0;
      @supports not (inset: 0) {
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
      }
      background-color: var(--black-a3);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    @media (min-width: 768px) {
      min-height: max(50vh, 384px);
    }
  }

  .header-record__labels {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--app-gap);
    transition: transform 200ms ease-out;

    ul {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 0;
    }

    @media (min-width: 768px) {
      flex-direction: row;
      align-items: flex-end;

      ul {
        margin-left: auto;
      }
    }
  }
}
</style>
