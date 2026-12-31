<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const UserAdd = defineAsyncComponent(() => import('@/components/admin/users/add/index.vue'))
</script>

<template>
  <UserAdd />
</template>
