<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const Dashboard = defineAsyncComponent(() => import('@/components/admin/dashboard/index.vue'))
</script>

<template>
  <Dashboard />
</template>
