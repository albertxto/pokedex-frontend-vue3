<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const FavoritePokemonList = defineAsyncComponent(() => import('@/components/admin/favoritePokemon/index.vue'))
</script>

<template>
  <FavoritePokemonList />
</template>
