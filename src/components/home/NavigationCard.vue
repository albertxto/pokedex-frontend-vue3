<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import pokeballImage from '@/assets/images/pokeball.png'

const props = withDefaults(defineProps<{
  color?: 'danger' | 'dark' | 'info' | 'primary' | 'success' | 'warning'
  disabled?: boolean
  label: string
  to?: RouteLocationRaw
}>(), {
  color: 'dark',
  to: '#'
})

const componentClass = computed(() => {
  let base = ''
  switch (props.color) {
    case 'danger':
      base = 'bg-orange-700'
      break
    case 'info':
      base = 'bg-blue-600'
      break
    case 'primary':
      base = 'bg-violet-900'
      break
    case 'success':
      base = 'bg-teal-700'
      break
    case 'warning':
      base = 'bg-yellow-500'
      break
    default:
      return 'bg-slate-900'
  }
  return base
})
</script>

<template>
  <router-link :to="to">
    <div
      class="relative flex flex-wrap h-24 p-4 overflow-hidden rounded-2xl"
      :class="[componentClass, { 'cursor-default': disabled, 'hover:opacity-75': !disabled }]"
    >
      <div
        class="absolute w-32 h-32 overflow-hidden bg-no-repeat bg-contain -left-20 -top-20 opacity-20"
        :style="{ backgroundImage: `url(${pokeballImage})` }"
      />

      <div class="flex flex-wrap items-center justify-between text-xl font-bold text-white">
        {{ label }}
      </div>

      <div
        class="absolute w-32 h-32 overflow-hidden bg-no-repeat bg-contain left-3/4 -top-4 opacity-20"
        :style="{ backgroundImage: `url(${pokeballImage})` }"
      />
    </div>
  </router-link>
</template>
