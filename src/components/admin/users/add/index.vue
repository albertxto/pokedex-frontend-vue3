<script setup lang="ts">
import { defineAsyncComponent, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const AddUser = defineAsyncComponent(() => import('@/components/admin/users/add/AddUser.vue'))

const userStore = useUserStore()

onMounted(() => {
  userStore.resetForm()
})
</script>

<template>
  <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
    <AddUser />
  </div>
</template>
