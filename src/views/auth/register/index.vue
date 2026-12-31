<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const Register = defineAsyncComponent(() => import('@/components/auth/register/index.vue'))
</script>

<template>
  <Register />
</template>
