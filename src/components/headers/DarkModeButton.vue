<script setup>
import { computed } from 'vue'
import { MoonIcon, SunIcon } from '@heroicons/vue/24/outline'
import { useSettingStore } from '@/stores/setting'

defineProps({
  forceWhite: {
    type: Boolean,
    default: false
  }
})

const settingStore = useSettingStore()

const darkMode = computed(() => settingStore.darkMode)

const toggleDarkMode = () => {
  settingStore.toggleDarkMode()
}
</script>

<template>
  <a
    href="javascript:void(0)"
    class="flex items-center py-2 text-xs font-bold hover:text-slate-400"
    :class="{ 'text-white': forceWhite }"
    @click.prevent="toggleDarkMode"
  >
    <MoonIcon
      v-if="darkMode"
      class="w-6 h-6"
    />
    <SunIcon
      v-else
      class="w-6 h-6"
    />
  </a>
</template>
