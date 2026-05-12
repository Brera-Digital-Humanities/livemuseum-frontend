<template>
  <div class="ui-input" :class="[size, { padded }]">
    <input
      :id
      ref="input"
      :name
      :value="modelValue"
      :type
      :required
      :placeholder
      :class="[{ leading: isLeading, trailing: isTrailing }, variant]"
      v-bind="$attrs"
      :disabled
      @input="onInput"
      @blur="onBlur"
      @change="onChange"
    >
    <slot name="default" />

    <span v-if="icon || slots.leading" class="leading__wrapper">
      <slot name="leading" :disabled>
        <UiIcon v-if="icon" :name="icon" />
      </slot>
    </span>

    <span v-if="slots.trailing" class="trailing__wrapper">
      <slot name="trailing" :disabled />
    </span>
  </div>
</template>

<script setup lang="ts">
import { defu } from 'defu'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<Input>(), {
  type: 'text',
  required: false,
  disabled: false,
  autofocus: false,
  autofocusDelay: 100,
  padded: undefined,
  size: 'md',
  variant: 'primary',
})
const emit = defineEmits(['update:modelValue', 'blur'])
const slots = useSlots()

const isLeading = computed(() => props.icon || slots.leading)
const isTrailing = computed(() => slots.trailing)

const input = ref<HTMLInputElement | null>(null)
function autoFocus() {
  if (props.autofocus)
    input.value?.focus()
}

const modelModifiers = ref(defu({}, props.modelModifiers, { trim: false, lazy: false, number: false }))
function updateInput(value: string) {
  if (modelModifiers.value.trim)
    value = value.trim()
  if (modelModifiers.value.number || props.type === 'number')
    value = looseToNumber(value)

  emit('update:modelValue', value)
}

function onInput(event: Event) {
  if (!modelModifiers.value.lazy)
    updateInput((event.target as HTMLInputElement).value)
}

function onChange(event: Event) {
  const value = (event.target as HTMLInputElement).value

  if (modelModifiers.value.lazy)
    updateInput(value)
  if (modelModifiers.value.trim)
    (event.target as HTMLInputElement).value = value.trim()
}

function onBlur(event: FocusEvent) {
  emit('blur', event)
}

function looseToNumber(val: any): any {
  const n = Number.parseFloat(val)
  return Number.isNaN(n) ? val : n
}

onMounted(() => {
  setTimeout(() => {
    autoFocus()
  }, props.autofocusDelay)
})
</script>

<script lang="ts">
export const inputType = ['text', 'number', 'file'] as const
export const inputSize = ['xs', 'sm', 'md', 'lg', 'xl'] as const
export const inputVariant = ['primary', 'outline', 'ghost'] as const

export interface Input {
  modelValue?: string | number
  modelModifiers?: { trim?: boolean, lazy?: boolean, number?: boolean }
  type?: typeof inputType[number] | string
  id?: string
  name?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  autofocus?: boolean
  autofocusDelay?: number
  variant?: typeof inputVariant[number]
  size?: typeof inputSize[number]
  padded?: boolean
  icon?: string
}
</script>

<style lang="postcss">
.ui-input {
  --gap-v: 1px;
  --gap-h: 3px;
  position: relative;
  width: 100%;

  &.xs {
    font-size: var(--ui-text-extrasmall);
    &.padded {
      --gap-v: 2px;
      --gap-h: 6px;

      input {
        --size: 15px;
      }
    }

    input {
      --size: 13px;
    }

    .ui-icon {
      width: 7px;
      height: 7px;
    }
  }
  &.sm {
    font-size: var(--ui-text-small);
    &.padded {
      --gap-v: 3px;
      --gap-h: 8px;

      input {
        --size: 19px;
      }
    }

    input {
      --size: 15px;
    }

    .ui-icon {
      width: 9px;
      height: 9px;
    }
  }
  &.md {
    font-size: var(--ui-text);
    &.padded {
      --gap-v: 5px;
      --gap-h: 11px;

      input {
        --size: 26px;
      }
    }

    input {
      --size: 18px;
    }

    .ui-icon {
      width: 12px;
      height: 12px;
    }
  }
  &.lg {
    font-size: var(--ui-text-large);
    &.padded {
      --gap-v: 7px;
      --gap-h: 14px;

      input {
        --size: 36px;
      }
    }

    input {
      --size: 24px;
    }

    .ui-icon {
      width: 17px;
      height: 17px;
    }
  }
  &.xl {
    font-size: var(--ui-text-extralarge);
    &.padded {
      --gap-v: 10px;
      --gap-h: 16px;

      input {
        --size: 52px;
      }
    }

    input {
      --size: 34px;
    }

    .ui-icon {
      width: 23px;
      height: 23px;
    }
  }

  input {
    position: relative;
    display: block;
    width: 100%;
    height: var(--size);
    padding: var(--gap-v) var(--gap-h);
    line-height: 1;
    letter-spacing: 0.1em;
    color: var(--ui-neutral-text);
    background-color: var(--color-background);
    border-width: 1px;
    border-style: solid;
    border-color: transparent;
    border-radius: var(--ui-radius);
    appearance: none;
    transition-property: color, background-color, border-color;
    transition-duration: 200ms;
    transition-timing-function: ease-out;
    &:focus {
      outline: 1px solid var(--ui-neutral-border);
    }

    @media (hover) {
      &:is(:not(:disabled, [disabled])):hover {
        background-color: var(--color-background-hover, var(--color-background)) !important;
      }
    }

    &::placeholder {
      color: var(--ui-neutral-border);
    }

    &[type='file']::file-selector-button {
      margin-right: 12px;
      color: var(--ui-neutral-border);
      font-weight: var(--medium);
      background-color: transparent;
      border: 0;
      padding: 0;
      outline: none;
    }

    &.leading {
      padding-inline-start: calc(var(--size) + var(--gap-v));
    }
    &.trailing {
      padding-inline-end: calc(var(--size) + var(--gap-v));
    }

    &.primary {
      --color-background: var(--ui-neutral-background);
      --color-background-hover: var(--ui-neutral-background-hover);
    }
    &.outline {
      border-bottom-color: var(--ui-neutral-text);
    }
    &.outline,
    &.ghost {
      --color-background: transparent;
      --color-background-hover: var(--black-a1);
    }
  }

  .leading__wrapper,
  .trailing__wrapper {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;

    .ui-icon {
      flex-shrink: 0;
      color: var(--ui-neutral-text);
    }
  }
  .leading__wrapper {
    left: var(--gap-v);
  }
  .trailing__wrapper {
    right: var(--gap-v);
  }
}
</style>
