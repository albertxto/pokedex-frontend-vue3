<script setup lang="ts">
import { usePokemon } from '@/composables/pokemon'

const { pokemonAbout } = usePokemon()
</script>

<template>
  <p
    id="pokemon-about"
    class="leading-relaxed"
  >
    {{ pokemonAbout }}
  </p>
</template>
