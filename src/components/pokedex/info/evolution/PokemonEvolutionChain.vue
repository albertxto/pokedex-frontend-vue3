<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { ArrowRightIcon } from '@heroicons/vue/24/solid'
import type { PokemonEvolution } from '@/types/pokemon'

const PokemonEvolutionImage = defineAsyncComponent(() => import('@/components/pokedex/info/evolution/PokemonEvolutionImage.vue'))

withDefaults(defineProps<{
  evolution?: Partial<PokemonEvolution>
}>(), {
  evolution: () => ({})
})
</script>

<template>
  <div class="flex flex-wrap items-center justify-evenly">
    <PokemonEvolutionImage
      :image="evolution.fromImage"
      :name="evolution.fromName"
      :pokemon-id="evolution.fromId"
    />

    <div class="flex flex-col items-center w-4/12 gap-2">
      <ArrowRightIcon class="w-4 h-4 sm:w-5 sm:h-5" />
      <div class="text-xs font-bold text-center capitalize ">
        {{ evolution.detail }}
      </div>
    </div>

    <PokemonEvolutionImage
      :image="evolution.toImage"
      :name="evolution.toName"
      :pokemon-id="evolution.toId"
    />
  </div>
</template>
