<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ArrowPathIcon } from '@heroicons/vue/24/outline'

const emits = defineEmits<{ intersect: [] }>()

const intersectRef = ref<SVGSVGElement | null>(null)

onMounted(() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        emits('intersect')
      }
    })
  })

  if (intersectRef.value) observer.observe(intersectRef.value)
})
</script>

<template>
  <div class="flex justify-center">
    <ArrowPathIcon
      ref="intersectRef"
      class="w-10 h-10 animate-spin-fast"
    />
  </div>
</template>
