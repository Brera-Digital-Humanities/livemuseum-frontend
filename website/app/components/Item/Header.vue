<template>
  <header class="item-header">
    <div class="item-header__photo">
      <img class="item-header__photo-base" :src="image.src" :alt="image.alt">
      <img
        v-if="mask"
        class="item-header__photo-mask"
        :src="mask"
        alt=""
        aria-hidden="true"
      >
    </div>

    <div class="item-header__nav-mask" aria-hidden="true" />

    <h1 class="item-header__title">
      {{ title }}
    </h1>

    <p v-if="caption" class="item-header__caption">
      {{ caption }}
    </p>

    <div class="item-header__chip item-header__chip--left">
      {{ subtitle }}
    </div>

    <div v-if="location?.length" class="item-header__chip-stack">
      <div v-for="line in location" :key="line" class="item-header__chip">
        {{ line }}
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
interface HeaderProps {
  image: { src: string, alt: string }
  title: string
  subtitle: string
  caption?: string
  location?: string[]
  mask?: string
}

defineProps<HeaderProps>()
</script>

<style lang="postcss" scoped>
.item-header {
  position: relative;
  width: 100%;
  height: 100vh;
  max-height: 100vh;
  background-color: var(--hero-bg);
  color: var(--light);
  overflow: hidden;
  isolation: isolate;
}

.item-header__photo {
  position: absolute;
  left: 13.6%;
  top: 8.5%;
  width: 72.8%;
  height: 72.65%;
}

.item-header__photo-base,
.item-header__photo-mask {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.item-header__photo-mask {
  mix-blend-mode: multiply;
  pointer-events: none;
}

.item-header__nav-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 152px;
  background: linear-gradient(
    to bottom,
    rgba(29, 29, 27, 0.4) 0%,
    rgba(29, 29, 27, 0) 100%
  );
  pointer-events: none;
}

.item-header__title {
  position: absolute;
  left: 50%;
  top: 39.5%;
  transform: translateX(-50%);
  width: 66.7%;
  max-width: 960px;
  margin: 0;
  font-family: 'Instrument Sans', sans-serif;
  font-weight: 600;
  font-size: clamp(36px, 5vw, 72px);
  line-height: 1;
  letter-spacing: 0.1em;
  text-align: center;
  color: var(--light);
  text-wrap: balance;
}

.item-header__caption {
  position: absolute;
  left: 50%;
  top: 77%;
  transform: translateX(-50%);
  width: 27.8%;
  max-width: 400px;
  margin: 0;
  font-size: var(--text-small);
  font-weight: var(--medium);
  line-height: 1.5;
  text-align: left;
  color: var(--light);
  white-space: pre-wrap;
}

.item-header__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  background-color: var(--light);
  color: var(--black);
  font-size: 13px;
  font-weight: var(--medium);
  letter-spacing: 0.1em;
  line-height: 1.2;
  height: 19px;
  white-space: nowrap;
}

.item-header__chip--left {
  position: absolute;
  left: 32px;
  bottom: 28px;
}

.item-header__chip-stack {
  position: absolute;
  right: 32px;
  bottom: 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

@media (max-width: 767px) {
  .item-header__photo {
    left: 5%;
    top: 12%;
    width: 90%;
    height: 60%;
  }

  .item-header__title {
    width: 92%;
    top: 36%;
    font-size: clamp(32px, 9vw, 56px);
  }

  .item-header__caption {
    width: 86%;
    left: 50%;
    top: auto;
    bottom: 96px;
    text-align: center;
  }

  .item-header__chip--left {
    left: var(--app-padding);
    bottom: 24px;
  }

  .item-header__chip-stack {
    right: var(--app-padding);
    bottom: 24px;
  }
}
</style>
