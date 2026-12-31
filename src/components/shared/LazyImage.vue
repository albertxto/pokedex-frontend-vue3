<script setup lang="ts">
import { onMounted, ref } from 'vue'

defineProps<{
  alt: string
  src: string
}>()

const imageRef = ref<HTMLImageElement | null>(null)

onMounted(() => {
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const image = entry.target as HTMLImageElement
        image.src = image.dataset.src ?? ''
        image.classList.remove('lazy-image')
        imageObserver.unobserve(image)
      }
    })
  })

  if (imageRef.value) imageObserver.observe(imageRef.value)
})
</script>

<template>
  <img
    ref="imageRef"
    class="lazy-image"
    :alt="alt"
    :data-src="src"
  >
</template>
