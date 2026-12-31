<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  forceWhite?: boolean
  to: RouteLocationRaw
}>()
</script>

<template>
  <router-link
    class="flex items-center py-2 text-xs font-bold uppercase hover:text-slate-400"
    :class="{ 'text-white': forceWhite }"
    :to="to"
  >
    <slot />
  </router-link>
</template>
