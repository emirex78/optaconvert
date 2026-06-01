<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useConversionsStore } from '../stores/conversions'
import echo from '../services/echo'
import Card from '../components/ui/Card.vue'
import Button from '../components/ui/Button.vue'
import FileUploader from '../components/FileUploader.vue'
import ConversionList from '../components/ConversionList.vue'
import ThemeToggle from '../components/ThemeToggle.vue'
import {
  ArrowRightOnRectangleIcon,
  TrashIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  ArrowDownTrayIcon,
  ArchiveBoxArrowDownIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const authStore = useAuthStore()
const conversionsStore = useConversionsStore()

const uploaderRef = ref(null)
const uploadLoading = ref(false)
const uploadProgress = ref({ current: 0, total: 0 })
const zipDownloading = ref(false)
let echoChannel = null

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

const handleUpload = async (filesToUpload) => {
  uploadLoading.value = true
  uploadProgress.value = { current: 0, total: filesToUpload.length }

  try {
    // Process uploads sequentially to avoid overwhelming the server
    for (const item of filesToUpload) {
      const formData = new FormData()
      formData.append('image', item.file)
      formData.append('target_format', item.target_format)

      // Append advanced options if set
      if (item.width) formData.append('width', item.width)
      if (item.height) formData.append('height', item.height)
      if (item.quality != null) formData.append('quality', item.quality)
      if (item.blur != null && item.blur > 0) formData.append('blur', item.blur)
      if (item.brightness != null && item.brightness !== 0) formData.append('brightness', item.brightness)
      if (item.grayscale) formData.append('grayscale', '1')
      if (item.crop) formData.append('crop', '1')

      try {
        const response = await conversionsStore.uploadImage(formData)
        if (response.data.data) {
          conversionsStore.updateConversionStatus(response.data.data)
        }
      } catch (err) {
        console.error(`Failed to upload ${item.file.name}`, err)
      }

      uploadProgress.value.current++
    }

    if (uploaderRef.value) {
      uploaderRef.value.clearAll()
    }
  } catch (error) {
    console.error('Batch upload failed', error)
  } finally {
    uploadLoading.value = false
    uploadProgress.value = { current: 0, total: 0 }
  }
}

const handleDownloadAllZip = async () => {
  if (zipDownloading.value) return
  zipDownloading.value = true

  try {
    const completedIds = conversionsStore.conversions
      .filter((c) => c.status === 'completed')
      .map((c) => c.id)
      .join(',')

    const response = await import('../services/api').then((m) =>
      m.default.get(`/conversions/download-zip?ids=${completedIds}`, { responseType: 'blob' })
    )

    const blob = new Blob([response.data], { type: 'application/zip' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `optaconvert_batch_${Date.now()}.zip`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('ZIP download failed', error)
    alert('Failed to download ZIP. Please try again.')
  } finally {
    zipDownloading.value = false
  }
}

const setupEcho = () => {
  if (authStore.user && !echoChannel) {
    echoChannel = echo.private(`user.${authStore.user.id}`).listen('.conversion.updated', (e) => {
      if (e.conversion) {
        conversionsStore.updateConversionStatus(e.conversion)
      }
    })
  }
}

onMounted(() => {
  conversionsStore.fetchConversions()
  setupEcho()
})

watch(
  () => authStore.user,
  (newUser) => {
    if (newUser) setupEcho()
  },
  { immediate: true },
)

onUnmounted(() => {
  if (authStore.user) {
    echo.leave(`user.${authStore.user.id}`)
  }
})

const handleClearCompleted = () => {
  if (confirm('Clear all completed and failed conversions from the list?')) {
    conversionsStore.clearCompleted()
  }
}

const hasCompleted = computed(() => {
  return conversionsStore.conversions.some((c) => c.status === 'completed' || c.status === 'failed')
})

const completedCount = computed(() => {
  return conversionsStore.conversions.filter((c) => c.status === 'completed').length
})
</script>

<template>
  <div
    class="min-h-screen bg-[#FDFDFD] dark:bg-[#050505] transition-colors duration-500 overflow-x-hidden"
  >
    <!-- Premium Background Elements -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden">
      <div
        class="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary-500/10 blur-[120px] rounded-full"
      ></div>
      <div
        class="absolute top-[20%] -right-[5%] w-[30%] h-[30%] bg-blue-500/10 blur-[100px] rounded-full"
      ></div>
    </div>

    <!-- Navigation -->
    <nav
      class="sticky top-0 z-[100] border-b border-gray-200/50 dark:border-white/5 bg-white/70 dark:bg-black/70 backdrop-blur-xl"
    >
      <div class="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20"
          >
            <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <span
            class="text-xl font-black tracking-tight text-gray-900 dark:text-white uppercase italic"
          >
            Opta<span class="text-primary-500">Convert</span>
          </span>
        </div>

        <div class="flex items-center gap-4 sm:gap-6">
          <ThemeToggle />
          <div class="w-px h-6 bg-gray-200 dark:bg-white/10"></div>
          <button
            @click="handleLogout"
            class="flex items-center gap-2 px-4 py-2 rounded-xl text-gray-500 hover:text-red-500 hover:bg-red-500/5 transition-all font-bold text-sm uppercase tracking-widest"
          >
            <ArrowRightOnRectangleIcon class="w-5 h-5" />
            <span class="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>

    <main class="max-w-3xl mx-auto px-6 py-12 sm:py-20 relative z-10">
      <!-- Welcome Header -->
      <header class="text-center mb-16 space-y-4">
        <h1
          class="text-4xl sm:text-6xl font-black text-gray-900 dark:text-white tracking-tighter leading-none"
        >
          Fast, High-Quality<br />
          <span
            class="bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-primary-600"
            >Image Conversion</span
          >
        </h1>
        <p class="text-gray-500 dark:text-gray-400 text-lg font-medium max-w-lg mx-auto">
          Convert your images to AVIF, WebP, and more with professional grade compression.
        </p>
      </header>

      <div class="space-y-12">
        <!-- Unified Uploader -->
        <section>
          <FileUploader ref="uploaderRef" @upload="handleUpload" :loading="uploadLoading" />

          <!-- Batch Upload Progress -->
          <Transition name="fade">
            <div
              v-if="uploadLoading"
              class="mt-4 p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between"
            >
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                  <ArrowPathIcon class="w-5 h-5 text-primary-500 animate-spin" />
                </div>
                <div>
                  <p
                    class="text-xs font-black text-gray-900 dark:text-white uppercase tracking-widest"
                  >
                    Uploading Batch
                  </p>
                  <p class="text-[10px] font-bold text-gray-500">
                    {{ uploadProgress.current }} of {{ uploadProgress.total }} files...
                  </p>
                </div>
              </div>
              <div class="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary-500 transition-all duration-300"
                  :style="{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }"
                ></div>
              </div>
            </div>
          </Transition>
        </section>

        <!-- List Section -->
        <section class="space-y-6">
          <div class="flex items-center justify-between px-2">
            <div class="flex items-center gap-3">
              <h2
                class="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.3em]"
              >
                Recent Conversions
              </h2>
              <span
                v-if="completedCount > 0"
                class="px-2 py-0.5 rounded text-[10px] font-black bg-green-500/10 text-green-500 uppercase"
              >
                {{ completedCount }} Ready
              </span>
            </div>

            <div class="flex items-center gap-3">
              <!-- Download All as ZIP button -->
              <button
                v-if="completedCount > 0"
                @click="handleDownloadAllZip"
                :disabled="zipDownloading"
                class="flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all disabled:opacity-60 disabled:cursor-not-allowed zip-btn"
                :class="zipDownloading
                  ? 'border-primary-500/30 bg-primary-500/10 text-primary-500'
                  : 'border-primary-500/40 bg-primary-500/10 text-primary-500 hover:bg-primary-500/20 hover:border-primary-500'"
              >
                <svg v-if="zipDownloading" class="animate-spin h-3 w-3" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <ArchiveBoxArrowDownIcon v-else class="w-3.5 h-3.5" />
                <span class="hidden sm:inline">{{ zipDownloading ? 'Zipping...' : 'Download ZIP' }}</span>
              </button>

              <button
                v-if="hasCompleted"
                @click="handleClearCompleted"
                class="flex items-center gap-2 text-[10px] font-black text-gray-400 hover:text-red-500 uppercase tracking-widest transition-all"
              >
                <TrashIcon class="w-3.5 h-3.5" />
                Clear All
              </button>
            </div>
          </div>

          <div
            v-if="conversionsStore.loading && conversionsStore.conversions.length === 0"
            class="flex flex-col items-center justify-center py-20 animate-pulse"
          >
            <ArrowPathIcon class="w-10 h-10 text-primary-500 animate-spin mb-4" />
            <p class="text-xs font-black text-gray-500 uppercase tracking-widest">
              Loading History...
            </p>
          </div>

          <ConversionList v-else :conversions="conversionsStore.conversions" />
        </section>
      </div>
    </main>

    <!-- Footer Stats -->
    <footer
      class="max-w-3xl mx-auto px-6 py-12 border-t border-gray-200 dark:border-white/5 text-center"
    >
      <div
        class="flex flex-col sm:flex-row items-center justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all"
      >
        <div class="flex items-center gap-2">
          <CheckCircleIcon class="w-5 h-5 text-green-500" />
          <span class="text-xs font-bold uppercase tracking-widest dark:text-white"
            >Secure Processing</span
          >
        </div>
        <div class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
          <span class="text-xs font-bold uppercase tracking-widest dark:text-white"
            >Real-time Updates</span
          >
        </div>
      </div>
    </footer>
  </div>
</template>

<style>
/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 45, 85, 0.2);
  border-radius: 20px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 45, 85, 0.4);
}

.glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dark .glass {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes zip-pulse {
  0% { box-shadow: 0 0 0 0 rgba(255, 45, 85, 0.35); }
  70% { box-shadow: 0 0 0 8px rgba(255, 45, 85, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 45, 85, 0); }
}

.zip-btn:not(:disabled) {
  animation: zip-pulse 2.5s infinite;
}
</style>
