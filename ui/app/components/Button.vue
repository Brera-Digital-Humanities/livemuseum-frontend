<template>
  <UiLink
    v-slot="{ ...slotProps }"
    :type
    :disabled="disabled || loading"
    :underline="variant === 'link'"
    v-bind="omit(linkProps, ['type', 'disabled'])"
    custom
  >
    <UiLinkBase
      v-bind="slotProps"
      class="ui-button"
      :class="[size, { block, invert: invertIcon, square: isSquare, rounded, padded }, variant, props.class]"
    >
      <slot>
        <span v-if="label !== undefined && label !== null" class="truncate">
          {{ label }}
        </span>
      </slot>

      <slot name="icon">
        <UiIcon v-if="icon || loading" v-bind="useIconCollection(icon ?? 'loading')" />
      </slot>
    </UiLinkBase>
  </UiLink>
</template>

<script setup lang="ts">
import type { Icon } from './Icon.vue'
import type { LinkProps } from './Link/Link.vue'
import { useForwardProps } from 'reka-ui'
import { useIconCollection } from './Icon.vue'

const props = withDefaults(defineProps<ButtonProps>(), {
  rounded: undefined,
  padded: undefined,
  size: 'md',
  variant: 'primary',
})

const slots = defineSlots<ButtonSlots>()

const linkProps = useForwardProps(pickLinkProps(props))

const isSquare = computed(() => (!slots.default && !props.label) || props.square)
</script>

<script lang="ts">
export const buttonSize = ['xs', 'sm', 'md', 'lg', 'xl'] as const
export const buttonVariant = ['primary', 'secondary', 'accent', 'outline', 'ghost', 'link'] as const

export interface ButtonProps extends Omit<LinkProps, 'raw' | 'custom'> {
  label?: string
  variant?: typeof buttonVariant[number]
  size?: typeof buttonSize[number]
  square?: boolean
  rounded?: boolean
  padded?: boolean
  block?: boolean
  icon?: Icon | string
  invertIcon?: boolean
  loading?: boolean
  class?: any
}

export interface ButtonSlots {
  default: (props?: object) => any
  icon: (props?: object) => any
}
</script>

<style lang="postcss">
.ui-button {
  --gap-v: 1px;
  --gap-h: 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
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
  transition-property: color, background-color, border-color, transform;
  transition-duration: 200ms;
  transition-timing-function: ease-out;
  &:focus {
    outline: none;
    &-visible {
      box-shadow: 0 0 0 1px var(--ui-neutral-border);
    }

    &:active {
      transform: scaleX(0.98) scaleY(0.98);
    }
  }

  @media (hover) {
    &:is(:not(:disabled, [disabled])):hover {
      color: var(--color-text-hover, var(--color-text));
      background-color: var(--color-background-hover, var(--color-background)) !important;
    }
  }
  &:is(:not(:disabled, [disabled])):active {
    color: var(--color-text-hover, var(--color-text));
    background-color: var(--color-background-hover, var(--color-background)) !important;
  }

  &.rounded {
    border-radius: var(--ui-radius-full);
  }

  &.block {
    display: flex;
    width: 100%;
  }

  &.invert {
    flex-direction: row-reverse;
  }

  &.square {
    min-width: var(--size);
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
    --color-background-hover: var(--ui-neutral-solid-hover);
  }
  &.secondary,
  &.outline {
    --color-text: var(--ui-neutral-text);
    --color-background: var(--ui-neutral-background);
    --color-background-hover: var(--ui-neutral-background-hover);
  }
  &.outline {
    border-color: var(--ui-neutral-text);
  }
  &.accent {
    --color-text: var(--ui-neutral-background);
    --color-background: var(--ui-accent-solid);
    --color-background-hover: var(--ui-accent-solid-hover);
  }
  &.ghost {
    --color-text: var(--ui-neutral-text);
    --color-background: transparent;
    --color-background-hover: var(--ui-neutral-background-hover);
  }
  &.link {
    --color-text: var(--ui-neutral-text);
    --color-text-hover: var(--ui-neutral-text-hover);
    --color-background: transparent;

    @media (hover) {
      &:is(:not(:disabled, [disabled])):hover {
        --color-text-hover: var(--ui-accent-solid);
        text-decoration: underline;
      }
    }
    @media not (hover) {
      &:is(:not(:disabled, [disabled])) {
        text-decoration: underline;
      }
    }
  }

  .ui-icon {
    flex-shrink: 0;
  }
}
</style>
