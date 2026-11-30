<template>
  <Toggle
    v-slot="{ modelValue: active }"
    class="Toggle"
    v-bind="forwarded"
    as-child
  >
    <UiButton :variant="active ? activeVariant : variant">
      <slot />
    </UiButton>
  </Toggle>
</template>

<script setup lang="ts">
import type { ToggleProps as RekaToggleProps, ToggleEmits } from 'reka-ui'
import type { Icon } from './Icon.vue'
import { Toggle, useForwardPropsEmits } from 'reka-ui'

const props = withDefaults(defineProps<{
  variant?: typeof toggleVariant[number]
  activeVariant?: typeof toggleVariant[number]
} & ToggleProps>(), {
  activeVariant: 'accent',
})

const emit = defineEmits<ToggleEmits>()
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'asChild', 'variant'), emit)
</script>

<script lang="ts">
export const toggleSize = ['xs', 'sm', 'md', 'lg', 'xl'] as const
export const toggleVariant = [
  'primary',
  'secondary',
  'accent',
  'outline',
  'ghost',
] as const

export interface ToggleProps extends RekaToggleProps {
  label?: string
  size?: typeof toggleSize[number]
  square?: boolean
  rounded?: boolean
  padded?: boolean
  icon?: Icon | string
  invertIcon?: boolean
}
</script>
