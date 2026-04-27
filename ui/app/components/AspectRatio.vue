<template>
  <div class="AspectratioWrapper" :style="{ paddingBottom: `${aspect}%` }">
    <Primitive
      :as
      :as-child
      class="Aspectratio"
      v-bind="$attrs"
    >
      <slot :aspect />
    </Primitive>
  </div>
</template>

<script lang="ts">
import type { PrimitiveProps } from 'reka-ui'

export interface AspectRatioProps extends PrimitiveProps {
  /**
   * The desired ratio. Eg: 16/9
   * @defaultValue 1
   */
  ratio?: number
}
</script>

<script setup lang="ts">
defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AspectRatioProps>(), {
  ratio: 1,
})
defineSlots<{
  default?: (props: {
    /** Current aspect ratio (in %) */
    aspect: typeof aspect.value
  }) => any
}>()

const aspect = computed(() => (1 / props.ratio) * 100)
</script>

<style lang="postcss">
.AspectratioWrapper {
  position: relative;
  width: 100%;
}

.Aspectratio {
  position: absolute;
  inset: 0;
  @supports not (inset: 0) {
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
  }
}
</style>
