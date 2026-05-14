<template>
  <Primitive :as class="ui-badge" :class="[size, { block, invert: invertIcon, square: isSquare, rounded, padded }, variant]">
    <slot>
      <span v-if="label !== undefined && label !== null" class="truncate">
        {{ label }}
      </span>
    </slot>

    <slot name="icon">
      <UiIcon v-if="icon" v-bind="useIconCollection(icon)" />
    </slot>
  </Primitive>
</template>

<script setup lang="ts">
import type { Icon } from './Icon.vue'
import { useIconCollection } from './Icon.vue'

const props = withDefaults(defineProps<BadgeProps>(), {
  as: 'span',
  rounded: undefined,
  padded: undefined,
  size: 'md',
  variant: 'primary',
})

const slots = defineSlots<BadgeSlots>()

const isSquare = computed(() => !slots.default && !props.label)
</script>

<script lang="ts">
export const badgeSize = ['xs', 'sm', 'md', 'lg', 'xl'] as const
export const badgeVariant = ['primary', 'secondary', 'accent', 'outline'] as const

export interface BadgeProps {
  /**
   * The element or component this component should render as.
   * @defaultValue 'span'
   */
  as?: any
  label?: string
  variant?: typeof badgeVariant[number]
  size?: typeof badgeSize[number]
  square?: boolean
  rounded?: boolean
  padded?: boolean
  block?: boolean
  icon?: Icon | string
  invertIcon?: boolean
}

export interface BadgeSlots {
  default: (props?: object) => any
  icon: (props?: object) => any
}
</script>

<style lang="postcss">
.ui-badge {
  --gap-v: 1px;
  --gap-h: 3px;
  display: inline-flex;
  align-items: center;
  height: var(--size);
  min-width: 0;
  max-width: 100%;
  padding: var(--gap-v) var(--gap-h);
  font-weight: var(--medium);
  line-height: 1;
  letter-spacing: 0.1em;
  color: var(--color-text);
  background-color: var(--color-background);
  border-width: 1px;
  border-style: solid;
  border-color: transparent;
  border-radius: var(--ui-radius);
  transition-property: color, background-color, border-color, opacity, transform;
  transition-duration: 200ms;
  transition-timing-function: ease-out;

  &.rounded {
    border-radius: var(--ui-radius-full);
  }

  &.block {
    display: flex;
    justify-content: center;
    width: 100%;
  }

  &.invert {
    flex-direction: row-reverse;
  }

  &.square {
    padding-inline: var(--gap-v);
    @supports not (padding-inline: 0) {
      padding-left: var(--gap-v);
      padding-right: var(--gap-v);
    }
  }

  &.xs {
    --size: 13px;
    column-gap: 4px;
    font-size: var(--ui-text-extrasmall);

    &.padded {
      --size: 15px;
      --gap-v: 2px;
      --gap-h: 6px;
    }

    .ui-icon {
      width: 7px;
      height: 7px;
    }
  }
  &.sm {
    --size: 15px;
    column-gap: 5px;
    font-size: var(--ui-text-small);

    &.padded {
      --size: 19px;
      --gap-v: 3px;
      --gap-h: 8px;
    }

    .ui-icon {
      width: 9px;
      height: 9px;
    }
  }
  &.md {
    --size: 18px;
    column-gap: 6px;
    font-size: var(--ui-text);

    &.padded {
      --size: 26px;
      --gap-v: 5px;
      --gap-h: 11px;
    }

    .ui-icon {
      width: 12px;
      height: 12px;
    }
  }
  &.lg {
    --size: 24px;
    column-gap: 8px;
    font-size: var(--ui-text-large);

    &.padded {
      --size: 36px;
      --gap-v: 7px;
      --gap-h: 14px;
    }

    .ui-icon {
      width: 17px;
      height: 17px;
    }
  }
  &.xl {
    --size: 34px;
    column-gap: 10px;
    font-size: var(--ui-text-extralarge);

    &.padded {
      --size: 52px;
      --gap-v: 10px;
      --gap-h: 16px;
    }

    .ui-icon {
      width: 23px;
      height: 23px;
    }
  }

  &.primary {
    --color-text: var(--ui-neutral-background);
    --color-background: var(--ui-neutral-solid);
  }
  &.secondary,
  &.outline {
    --color-text: var(--ui-neutral-text);
    --color-background: var(--ui-neutral-background);
  }
  &.outline {
    border-color: var(--ui-neutral-text);
  }
  &.accent {
    --color-text: var(--ui-neutral-background);
    --color-background: var(--ui-accent-solid);
  }

  .ui-icon {
    flex-shrink: 0;
  }
}
</style>
