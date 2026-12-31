<script setup lang="ts">
withDefaults(defineProps<{
  type?: string
}>(), {
  type: 'rounded-sm'
})
</script>

<template>
  <div
    class="animate-pulse bg-slate-700"
    :class="type"
  />
</template>
