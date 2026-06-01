<script setup>
import { ref } from 'vue'
import {
  DocumentIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'
import { useConversionsStore } from '../stores/conversions'
import api from '../services/api'

const props = defineProps({
  conversions: {
    type: Array,
    required: true,
  },
})

const conversionsStore = useConversionsStore()
const downloading = ref({})

const handleDownload = async (item) => {
  if (downloading.value[item.id]) return
  downloading.value[item.id] = true
  try {
    const response = await api.get(item.download_url, {
      responseType: 'blob',
    })

    const blob = new Blob([response.data], { type: response.headers['content-type'] })
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl

    const dotIndex = item.original_filename.lastIndexOf('.')
    const baseName =
      dotIndex !== -1 ? item.original_filename.substring(0, dotIndex) : item.original_filename
    link.setAttribute('download', `${baseName}.${item.target_extension}`)

    document.body.appendChild(link)
    link.click()

    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  } catch (error) {
    console.error('Failed to download image:', error)
    alert('Failed to download converted image. Please try again.')
  } finally {
    downloading.value[item.id] = false
  }
}

const getStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return 'text-green-500 bg-green-500/10 border-green-500/20'
    case 'failed':
      return 'text-red-500 bg-red-500/10 border-red-500/20'
    case 'processing':
      return 'text-primary-500 bg-primary-500/10 border-primary-500/20'
    default:
      return 'text-gray-500 bg-gray-500/10 border-gray-500/20'
  }
}

const getStatusLabel = (status) => {
  if (!status) return 'Unknown'
  if (status === 'pending') return 'In Queue'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const handleDelete = (id) => {
  if (confirm('Are you sure you want to remove this conversion?')) {
    conversionsStore.deleteConversion(id)
  }
}

const formatSize = (bytes) => {
  if (!bytes) return 'N/A'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`
}
</script>

<template>
  <div class="space-y-4">
    <div
      v-if="conversions.length === 0"
      class="text-center py-20 glass rounded-3xl border border-white/10"
    >
      <div class="p-6 bg-white/5 rounded-full inline-block mb-4">
        <ClockIcon class="w-12 h-12 mx-auto text-gray-500 dark:text-gray-400 opacity-50" />
      </div>
      <p class="text-xl font-bold text-gray-900 dark:text-white">Your list is empty</p>
      <p class="text-gray-500 dark:text-gray-400 mt-2">Upload an image to start converting</p>
    </div>

    <TransitionGroup name="list" tag="ul" class="space-y-3">
      <li
        v-for="item in conversions"
        :key="item.id"
        class="glass-panel group relative flex items-center gap-4 p-4 sm:p-5 rounded-2xl border border-white/5 hover:border-primary-500/30 transition-all duration-300"
      >
        <!-- Icon -->
        <div
          class="shrink-0 p-3 rounded-xl bg-white/5 group-hover:bg-primary-500/10 transition-colors"
        >
          <DocumentIcon class="w-6 h-6 text-gray-400 group-hover:text-primary-500" />
        </div>

        <!-- Info -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-3">
            <h4 class="font-bold text-gray-900 dark:text-white truncate text-base">
              {{ item.original_filename }}
            </h4>
            <span
              class="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase bg-gray-100 dark:bg-white/5 text-gray-500"
            >
              {{ formatSize(item.file_size) }}
            </span>
          </div>

          <div class="flex items-center gap-2 mt-1">
            <span class="text-xs font-bold text-gray-400 uppercase tracking-tighter">{{
              item.original_extension
            }}</span>
            <span class="text-primary-500/50">&rarr;</span>
            <span class="text-xs font-bold text-primary-500 uppercase tracking-tighter">{{
              item.target_extension
            }}</span>
          </div>
        </div>

        <!-- Status & Actions -->
        <div class="flex items-center gap-3 sm:gap-6">
          <!-- Status Badge -->
          <div
            :class="[
              'hidden sm:flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest border',
              getStatusColor(item.status),
            ]"
          >
            <svg
              v-if="item.status === 'processing'"
              class="animate-spin h-3 w-3"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            {{ getStatusLabel(item.status) }}
          </div>

          <!-- Action: Download -->
          <button
            v-if="item.status === 'completed'"
            @click="handleDownload(item)"
            :disabled="downloading[item.id]"
            class="animate-pulse-primary flex items-center justify-center w-10 h-10 sm:w-auto sm:px-4 sm:h-10 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm transition-all shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Download Result"
          >
            <svg
              v-if="downloading[item.id]"
              class="animate-spin h-5 w-5 sm:mr-2"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <ArrowDownTrayIcon v-else class="w-5 h-5 sm:mr-2" />
            <span class="hidden sm:inline">{{
              downloading[item.id] ? 'Downloading...' : 'Download'
            }}</span>
          </button>

          <!-- Action: Delete -->
          <button
            @click="handleDelete(item.id)"
            class="p-2.5 rounded-xl hover:bg-red-500/10 hover:text-red-500 text-gray-400 transition-all"
            title="Remove from list"
          >
            <XMarkIcon class="w-5 h-5" />
          </button>
        </div>

        <!-- Mobile Status Overlay (small dot) -->
        <div class="sm:hidden absolute top-3 right-3">
          <div
            :class="[
              'w-2 h-2 rounded-full',
              item.status === 'completed'
                ? 'bg-green-500'
                : item.status === 'failed'
                  ? 'bg-red-500'
                  : 'bg-primary-500 animate-pulse',
            ]"
          ></div>
        </div>
      </li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.glass-panel {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.dark .glass-panel {
  background: rgba(0, 0, 0, 0.2);
}

.list-enter-active,
.list-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

@keyframes pulse-primary {
  0% {
    box-shadow: 0 0 0 0 rgba(255, 45, 85, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(255, 45, 85, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(255, 45, 85, 0);
  }
}

.animate-pulse-primary {
  animation: pulse-primary 2s infinite;
}
</style>
