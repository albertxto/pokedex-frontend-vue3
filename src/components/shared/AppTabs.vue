<script setup lang="ts">
import { ref } from 'vue'
import type { Tab } from '@/types/ui'

withDefaults(defineProps<{
  tabs?: Tab[]
}>(), {
  tabs: () => ([])
})

const indexActive = ref(0)

const emit = defineEmits<{ change: [value: string] }>()

const changeSelected = (index: number, tab: Tab) => {
  if (tab.disable) return
  indexActive.value = index
  emit('change', tab.value)
}

const componentClass = (index: number, isDisable = false) => {
  const base = [
    indexActive.value === index
      ? 'text-blue-600 border-blue-600 active dark:text-blue-500 dark:border-blue-500'
      : 'text-slate-500 border-transparent dark:text-slate-400'
  ]
  if (isDisable) {
    base.push('cursor-not-allowed')
  } else if (indexActive.value !== index) {
    base.push('hover:text-slate-600 hover:border-slate-400 dark:hover:text-slate-300')
  }
  return base
}
</script>

<template>
  <ul class="flex flex-wrap gap-3 justify-evenly">
    <li
      v-for="(tab, index) in tabs"
      :key="index"
      @click.prevent="changeSelected(index, tab)"
    >
      <a
        href="javascript:void(0)"
        class="inline-block p-2 font-medium text-center border-b-2 rounded-t-lg sm:p-4"
        :class="componentClass(index, tab.disable)"
      >
        {{ tab.label }}
      </a>
    </li>
  </ul>
</template>
