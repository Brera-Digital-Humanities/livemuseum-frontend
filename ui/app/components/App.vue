<template>
  <ConfigProvider :use-id="() => (useId() as string)" v-bind="configProviderProps">
    <TooltipProvider v-bind="tooltipProps">
      <slot />
    </TooltipProvider>
  </ConfigProvider>
</template>

<script lang="ts">
import type { ConfigProviderProps, TooltipProviderProps } from 'reka-ui'
import { reactivePick } from '@vueuse/core'
import { useForwardProps } from 'reka-ui'

export interface AppProps extends Omit<ConfigProviderProps, 'useId' | 'locale'> {
  tooltip?: TooltipProviderProps
}

export interface AppSlots {
  default: (props?: object) => any
}
</script>

<script setup lang="ts">
const props = defineProps<AppProps>()

defineSlots<AppSlots>()

const configProviderProps = useForwardProps(reactivePick(props, 'dir', 'scrollBody'))
const tooltipProps = toRef(() => props.tooltip)

provide('dir', toRef(props.dir))
</script>
