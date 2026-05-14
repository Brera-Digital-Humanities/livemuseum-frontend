<template>
  <PaginationRoot v-slot="{ page, pageCount }" v-bind="forwarded">
    <PaginationList v-slot="{ items }" class="PaginationList">
      <PaginationFirst v-if="showEdges" as-child>
        <UiButton
          :variant
          :size
          icon="arrow-left"
          :to="to?.(1)"
          :rounded
          aria-label="Go to first page"
        />
      </PaginationFirst>
      <PaginationPrev as-child>
        <UiButton
          :variant
          :size
          icon="chevron-left"
          :to="page > 1 ? to?.(page - 1) : undefined"
          :rounded
        />
      </PaginationPrev>

      <template v-for="item, index in items" :key="index">
        <PaginationListItem v-if="item.type === 'page'" :value="item.value" as-child>
          <UiButton
            :variant="page === item.value ? activeVariant : variant"
            :size
            :label="String(item.value)"
            :to="to?.(item.value)"
            :rounded
            square
          />
        </PaginationListItem>
        <PaginationEllipsis v-else :index style="pointer-events: none">
          <UiButton
            as="div"
            :variant
            :size
            square
            :rounded
            label="&#8230;"
          />
        </PaginationEllipsis>
      </template>

      <PaginationNext as-child>
        <UiButton
          :variant
          :size
          icon="chevron-right"
          :to="page < pageCount ? to?.(page + 1) : undefined"
          :rounded
        />
      </PaginationNext>
      <PaginationLast v-if="showEdges" as-child>
        <UiButton
          :variant
          :size
          icon="arrow-right"
          :to="to?.(pageCount)"
          :rounded
        />
      </PaginationLast>
    </PaginationList>
  </PaginationRoot>
</template>

<script lang="ts">
import type { PaginationRootEmits, PaginationRootProps } from 'reka-ui'
import type { ButtonProps } from './Button.vue'
import { useForwardPropsEmits } from 'reka-ui'

export interface PaginationProps extends Partial<Pick<PaginationRootProps, 'defaultPage' | 'disabled' | 'itemsPerPage' | 'page' | 'showEdges' | 'siblingCount' | 'total'>> {
  /**
   * The element or component this component should render as.
   * @defaultValue 'div'
   */
  as?: any
  /**
   * The variant of the pagination controls.
   * @defaultValue 'ghost'
   */
  variant?: ButtonProps['variant']
  /**
   * The variant of the active pagination control.
   * @defaultValue 'accent'
   */
  activeVariant?: ButtonProps['variant']
  rounded?: boolean
  size?: ButtonProps['size']
  /**
   * A function to render page controls as links.
   * @param page The page number to navigate to.
   */
  to?: (page: number) => ButtonProps['to']
}
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<PaginationProps>(), {
  variant: 'ghost',
  activeVariant: 'accent',
  itemsPerPage: 10,
  siblingCount: 2,
  total: 0,
})
const emits = defineEmits<PaginationRootEmits>()
const forwarded = useForwardPropsEmits(props, emits)
</script>

<style lang="postcss">
.PaginationList {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
</style>
