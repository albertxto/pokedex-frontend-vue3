<script setup lang="ts">
import { nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { usePokemon } from '@/composables/pokemon'
import { getPokemonImageUrlById } from '@/utils/stringFormat'

const route = useRoute()
const { getPokemonFormById, pokemonFormSelected, pokemonSwiper, pokemonVarietyOptions } = usePokemon()

pokemonFormSelected.value = Number(pokemonVarietyOptions.value[0].value)

const onChangeForm = async () => {
  const formId = pokemonFormSelected.value
  if (formId === null) return

  // Disable pokemon swiper
  pokemonSwiper.value?.disable()

  // Call get pokemon form by id API
  await getPokemonFormById(formId)

  // Wait for the DOM updates to complete and change current pokemon image
  nextTick(() => {
    const currentPokemonImage = document.querySelector<HTMLImageElement>(`#pokemon-${route.params.id}`)
    if (currentPokemonImage) currentPokemonImage.src = getPokemonImageUrlById(formId)
  })

  // Enable pokemon swiper
  pokemonSwiper.value?.enable()
}
</script>

<template>
  <AppSelect
    v-model="pokemonFormSelected"
    :options="pokemonVarietyOptions"
    @change="onChangeForm"
  />
</template>
