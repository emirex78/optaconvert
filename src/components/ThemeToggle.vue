<script setup>
import { useThemeStore } from '../stores/theme'
import { SunIcon, MoonIcon, ComputerDesktopIcon } from '@heroicons/vue/24/outline'

const themeStore = useThemeStore()

const themes = [
  { id: 'light', name: 'Light', icon: SunIcon },
  { id: 'dark', name: 'Dark', icon: MoonIcon },
  { id: 'system', name: 'System', icon: ComputerDesktopIcon },
]
</script>

<template>
  <div
    class="flex items-center space-x-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700"
  >
    <button
      v-for="theme in themes"
      :key="theme.id"
      @click="themeStore.setTheme(theme.id)"
      class="p-1.5 rounded-full transition-all duration-200 ease-in-out focus:outline-none"
      :class="[
        themeStore.currentTheme === theme.id
          ? 'bg-white dark:bg-gray-700 text-primary-500 dark:text-primary-400 shadow-sm'
          : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100',
      ]"
      :title="theme.name"
    >
      <component :is="theme.icon" class="w-5 h-5" />
    </button>
  </div>
</template>
