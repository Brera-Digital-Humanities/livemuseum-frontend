<template>
  <Primitive :as class="app-block" :class="{ divider, inline }">
    <svg
      v-if="divider"
      preserveAspectRatio="none"
      aria-hidden="true"
      role="presentation"
    >
      <line
        x1="0"
        y1="0.5"
        x2="100%"
        y2="0.5"
        vector-effect="non-scaling-stroke"
      />
    </svg>

    <div class="app-block__header">
      <slot name="header" />
      <div v-if="props.cta" class="app-block-cta">
        <UiButton v-bind="props.cta" />
      </div>
    </div>

    <div class="app-block__content">
      <slot />
    </div>
  </Primitive>
</template>

<script setup lang="ts">
import type { ButtonProps } from '#layers/ui/app/components/Button.vue'

const props = defineProps<BlockProps>()
</script>

<script lang="ts">
export interface BlockProps {
  /**
   * The element or component this component should render as.
   * @defaultValue 'div'
   */
  as?: any
  divider?: boolean
  inline?: boolean
  cta?: ButtonProps
}

export interface BlockSlots {
  header: (props?: object) => any
  default: (props?: object) => any
  footer: (props?: object) => any
}
</script>

<style scoped>
.app-block {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--app-padding);
  padding-block: var(--app-padding);
  @supports not (padding-block: 0) {
    padding-top: var(--app-padding);
    padding-bottom: var(--app-padding);
  }

  &.divider {
    svg {
      position: absolute;
      top: 0;
      inset-inline: 0;
      @supports not (inset-inline: 0) {
        left: 0;
        right: 0;
      }
      width: 100%;
      height: 1px;

      line {
        fill: none;
        stroke: var(--ui-neutral-solid);
        stroke-width: 1;
        stroke-dasharray: 2, 10;
      }
    }
  }

  &.inline {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    row-gap: 32px;

    @media (min-width: 768px) {
      grid-template-columns: 1fr minmax(0, 2fr);

      .app-block__header {
        align-self: start;
        flex-wrap: wrap;

        .app-block-cta {
          width: 100%;
          margin-top: var(--app-padding);
        }
      }
    }
  }

  .app-block__header {
    display: flex;
    align-items: center;
    gap: var(--app-gap);

    &::before {
      content: '';
      display: inline-block;
      width: var(--text-small);
      height: var(--text-small);
      background-color: var(--ui-accent-solid);
    }

    .app-block-cta {
      display: flex;
      align-items: center;
      margin-left: auto;
    }
  }
}
</style>
