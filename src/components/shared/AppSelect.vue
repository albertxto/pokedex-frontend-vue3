<script setup lang="ts">
import { computed } from 'vue'
import { colorsRingFocus } from '@/config/colors'
import type { SelectOption } from '@/types/ui'

const props = withDefaults(defineProps<{
  borderless?: boolean
  disabled?: boolean
  modelValue?: number | string | null
  options?: SelectOption[]
  placeholder?: string
  transparent?: boolean
}>(), {
  modelValue: null,
  options: () => ([]),
  placeholder: ''
})

const emit = defineEmits<{ 'update:modelValue': [value: number | string | null] }>()
const computedValue = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value)
  }
})

const componentClass = computed(() => {
  const base = [
    colorsRingFocus.primary,
    props.borderless ? 'border-0' : 'border',
    props.transparent ? 'bg-transparent' : 'bg-white'
  ]
  return base
})
</script>

<template>
  <div class="flex rounded-md shadow-xs">
    <select
      v-model="computedValue"
      class="flex-1 block w-full text-sm capitalize border-gray-300 rounded-sm focus:border-blue-600 dark:bg-slate-800 dark:border-gray-400"
      :class="componentClass"
      :disabled="disabled"
      :placeholder="placeholder"
    >
      <option
        v-for="(option, index) in options"
        :key="index"
        class="capitalize"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
  </div>
</template>
