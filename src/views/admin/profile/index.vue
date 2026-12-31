<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const UserProfile = defineAsyncComponent(() => import('@/components/admin/profile/index.vue'))
</script>

<template>
  <UserProfile />
</template>
