<template>
  <PopoverRoot v-bind="{ defaultOpen, modal, open }" @update:open="emits('update:open', $event)">
    <PopoverTrigger :as-child>
      <slot name="trigger" />
    </PopoverTrigger>
    <PopoverPortal :disabled="!portal">
      <PopoverContent
        class="PopoverContent"
        v-bind="{ ...forwarded, ...$attrs }"
        @close-auto-focus="emits('closeAutoFocus', $event)"
        @escape-key-down="emits('escapeKeyDown', $event)"
        @focus-outside="emits('focusOutside', $event)"
        @interact-outside="emits('interactOutside', $event)"
        @open-auto-focus="emits('openAutoFocus', $event)"
        @pointer-down-outside="emits('pointerDownOutside', $event)"
      >
        <slot />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<script setup lang="ts">
import type { PopoverContentEmits, PopoverContentProps, PopoverRootEmits, PopoverRootProps } from 'reka-ui'
import { useForwardProps } from 'reka-ui'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<PopoverProps>(), {
  portal: true,
  side: 'bottom',
  sideOffset: 4,
  align: 'center',
  avoidCollisions: true,
  collisionPadding: 0,
  sticky: 'partial',
})

const emits = defineEmits<PopoverEmits>()
const forwarded = useForwardProps(reactiveOmit(props, 'asChild', 'portal'))
</script>

<script lang="ts">
export interface PopoverProps extends PopoverRootProps, PopoverContentProps {
  portal?: boolean
  asChild?: boolean
}

export interface PopoverEmits extends PopoverRootEmits, PopoverContentEmits {}
</script>

<style lang="postcss">
.PopoverContent {
  width: var(--reka-popover-trigger-width, 220px);
  min-width: 220px;
  padding: 4px;
  color: var(--ui-neutral-text);
  background-color: var(--ui-neutral-background);
  border: 1px solid var(--ui-neutral-border);
  border-radius: var(--ui-radius);
  animation-duration: 400ms;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
  outline: none;

  &[data-state='open'][data-side='top'] {
    animation-name: slideDownAndFade;
  }
  &[data-state='open'][data-side='right'] {
    animation-name: slideLeftAndFade;
  }
  &[data-state='open'][data-side='bottom'] {
    animation-name: slideUpAndFade;
  }
  &[data-state='open'][data-side='left'] {
    animation-name: slideRightAndFade;
  }
}
</style>
