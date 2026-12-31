<script setup lang="ts">
withDefaults(defineProps<{
  value?: string
}>(), {
  value: ''
})
</script>

<template>
  <div class="px-4 py-1 text-xs font-bold capitalize bg-white/25 rounded-full sm:text-sm">
    {{ value }}
  </div>
</template>
