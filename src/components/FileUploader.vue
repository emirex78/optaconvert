<script setup>
import { ref, computed } from 'vue'
import {
  PhotoIcon,
  DocumentArrowUpIcon,
  XMarkIcon,
  ChevronDownIcon,
  PlusIcon,
  DocumentDuplicateIcon,
  AdjustmentsHorizontalIcon,
  Cog6ToothIcon,
  SparklesIcon,
} from '@heroicons/vue/24/outline'
import Button from './ui/Button.vue'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['upload'])

const selectedFiles = ref([])
const isDragging = ref(false)
const globalTargetFormat = ref('avif')
const formats = ['avif', 'png', 'jpeg', 'webp']

// Global Settings State
const showGlobalSettings = ref(false)
const globalSettings = ref({
  width: null,
  height: null,
  quality: 85,
  blur: 0,
  brightness: 0,
  grayscale: false,
  crop: false,
})

const handleFiles = (files) => {
  const newFiles = Array.from(files).filter((f) => f.type.startsWith('image/'))

  if (newFiles.length === 0 && files.length > 0) {
    alert('Please select only image files.')
    return
  }

  const wrapped = newFiles.map((f) => ({
    id: Math.random().toString(36).substr(2, 9),
    file: f,
    targetFormat: globalTargetFormat.value,
    preview: URL.createObjectURL(f),
    // Advanced options (individual overrides)
    width: globalSettings.value.width,
    height: globalSettings.value.height,
    quality: globalSettings.value.quality,
    blur: globalSettings.value.blur,
    brightness: globalSettings.value.brightness,
    grayscale: globalSettings.value.grayscale,
    crop: globalSettings.value.crop,
    showSettings: false,
  }))

  selectedFiles.value = [...selectedFiles.value, ...wrapped]
}

const onFileChange = (e) => {
  handleFiles(e.target.files)
  // Reset input so the same file can be selected again if removed
  e.target.value = ''
}

const onDrop = (e) => {
  isDragging.value = false
  if (e.dataTransfer.files.length > 0) {
    handleFiles(e.dataTransfer.files)
  }
}

const removeFile = (id) => {
  const fileToRemove = selectedFiles.value.find((f) => f.id === id)
  if (fileToRemove) {
    URL.revokeObjectURL(fileToRemove.preview)
  }
  selectedFiles.value = selectedFiles.value.filter((f) => f.id !== id)
}

const clearAll = () => {
  selectedFiles.value.forEach((f) => URL.revokeObjectURL(f.preview))
  selectedFiles.value = []
}

const setGlobalFormat = (fmt) => {
  globalTargetFormat.value = fmt
  selectedFiles.value.forEach((f) => (f.targetFormat = fmt))
}

const applyGlobalSetting = (key, val) => {
  globalSettings.value[key] = val
  selectedFiles.value.forEach((f) => (f[key] = val))
}

const submitUpload = () => {
  if (selectedFiles.value.length === 0) return

  // We emit the whole array of wrapped files with all their settings
  emit(
    'upload',
    selectedFiles.value.map((f) => ({
      file: f.file,
      target_format: f.targetFormat,
      width: f.width,
      height: f.height,
      quality: f.quality,
      blur: f.blur,
      brightness: f.brightness,
      grayscale: f.grayscale,
      crop: f.crop,
    })),
  )
}

defineExpose({ clearAll })
</script>

<template>
  <div class="w-full space-y-6">
    <div
      class="relative flex flex-col items-center justify-center w-full rounded-[2rem] transition-all duration-500 ease-out group overflow-hidden border-2 border-dashed min-h-[300px]"
      :class="[
        isDragging
          ? 'border-primary-500 bg-primary-500/5 shadow-[0_0_50px_-10px_rgba(255,45,85,0.3)]'
          : 'border-white/10 dark:border-white/5 hover:border-primary-500/50 bg-white/5',
      ]"
      @dragenter.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @dragover.prevent
      @drop.prevent="onDrop"
    >
      <!-- Hidden Input -->
      <input
        type="file"
        class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        @change="onFileChange"
        accept="image/*"
        multiple
        :disabled="loading"
      />

      <!-- Empty State -->
      <div
        v-if="selectedFiles.length === 0"
        class="flex flex-col items-center justify-center p-12 text-center space-y-6"
      >
        <div
          class="p-6 bg-gradient-to-br from-primary-500/20 to-primary-600/10 rounded-3xl group-hover:scale-110 transition-transform duration-500 shadow-xl shadow-primary-500/10"
        >
          <DocumentArrowUpIcon class="w-12 h-12 text-primary-500" />
        </div>
        <div>
          <h3 class="text-2xl font-black text-gray-900 dark:text-white mb-2">
            Select Images to Convert
          </h3>
          <p class="text-gray-500 dark:text-gray-400 font-medium">
            Drag and drop your files here or click to browse
          </p>
        </div>
      </div>

      <!-- Files Selected List -->
      <div v-else class="w-full p-6 sm:p-10 relative z-20 space-y-8">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="p-2 rounded-lg bg-primary-500/10 text-primary-500">
              <DocumentDuplicateIcon class="w-5 h-5" />
            </div>
            <h3 class="text-xl font-black text-gray-900 dark:text-white">
              {{ selectedFiles.length }}
              {{ selectedFiles.length === 1 ? 'File' : 'Files' }} Selected
            </h3>
          </div>
          <button
            @click.prevent="clearAll"
            class="text-xs font-black text-gray-400 hover:text-red-500 uppercase tracking-widest transition-colors"
          >
            Clear All
          </button>
        </div>

        <!-- Scrollable List of Files -->
        <div class="max-h-[400px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
          <div
            v-for="f in selectedFiles"
            :key="f.id"
            class="flex flex-col p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all gap-4"
          >
            <!-- File Info Header -->
            <div class="flex items-center gap-4 w-full">
              <!-- Live Preview Thumbnail with CSS filters! -->
              <div class="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10 relative transition-transform duration-300">
                <img 
                  :src="f.preview" 
                  class="w-full h-full object-cover transition-all" 
                  :style="{
                    filter: `blur(${f.blur / 10}px) brightness(${100 + f.brightness}%) grayscale(${f.grayscale ? 1 : 0})`
                  }"
                />
              </div>

              <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-gray-900 dark:text-white truncate">
                  {{ f.file.name }}
                </p>
                <p class="text-[10px] font-black text-primary-500 uppercase tracking-widest mt-0.5">
                  {{ (f.file.size / 1024).toFixed(0) }} KB
                </p>
              </div>

              <!-- Format & Edit Selectors -->
              <div class="flex items-center gap-2">
                <select
                  v-model="f.targetFormat"
                  class="bg-black/30 dark:bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest border border-white/5 rounded-lg px-2 py-1 outline-none hover:border-primary-500/50 transition-colors"
                >
                  <option v-for="fmt in formats" :key="fmt" :value="fmt">{{ fmt }}</option>
                </select>

                <!-- Toggle Individual Settings Button -->
                <button
                  @click.prevent="f.showSettings = !f.showSettings"
                  class="p-2 rounded-lg bg-white/5 hover:bg-primary-500/10 text-gray-400 hover:text-primary-500 transition-all"
                  :title="f.showSettings ? 'Close Settings' : 'Advanced Settings'"
                >
                  <AdjustmentsHorizontalIcon class="w-4 h-4" :class="{'rotate-180 text-primary-500': f.showSettings}" />
                </button>

                <button
                  @click.prevent="removeFile(f.id)"
                  class="p-2 text-gray-500 hover:text-red-500 transition-colors"
                >
                  <XMarkIcon class="w-4 h-4" />
                </button>
              </div>
            </div>

            <!-- Collapsible Settings Drawer -->
            <Transition name="fade">
              <div v-if="f.showSettings" class="pt-4 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                <!-- Left: Dimensions & Quality -->
                <div class="space-y-4">
                  <h4 class="text-[10px] font-black text-primary-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Cog6ToothIcon class="w-3.5 h-3.5" /> Dimensions & Quality
                  </h4>
                  
                  <div class="grid grid-cols-2 gap-2">
                    <div>
                      <label class="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Width (px)</label>
                      <input 
                        type="number" 
                        v-model.number="f.width" 
                        placeholder="Original"
                        class="w-full bg-black/20 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label class="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Height (px)</label>
                      <input 
                        type="number" 
                        v-model.number="f.height" 
                        placeholder="Original"
                        class="w-full bg-black/20 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div class="flex items-center gap-4 mt-2">
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" v-model="f.crop" class="accent-primary-500 rounded bg-black/40 border-white/5" />
                      <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Crop to Fit</span>
                    </label>
                  </div>

                  <div>
                    <div class="flex justify-between items-center mb-1">
                      <label class="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Quality</label>
                      <span class="text-[9px] font-black text-primary-500">{{ f.quality }}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="100" 
                      v-model.number="f.quality"
                      class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>
                </div>

                <!-- Right: Filters & Effects -->
                <div class="space-y-4">
                  <h4 class="text-[10px] font-black text-primary-500 uppercase tracking-widest flex items-center gap-1.5">
                    <SparklesIcon class="w-3.5 h-3.5" /> Filters & Effects
                  </h4>

                  <div>
                    <div class="flex justify-between items-center mb-1">
                      <label class="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Blur</label>
                      <span class="text-[9px] font-black text-primary-500">{{ f.blur }} px</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      v-model.number="f.blur"
                      class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>

                  <div>
                    <div class="flex justify-between items-center mb-1">
                      <label class="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Brightness</label>
                      <span class="text-[9px] font-black text-primary-500">{{ f.brightness >= 0 ? '+' : '' }}{{ f.brightness }}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="-100" 
                      max="100" 
                      v-model.number="f.brightness"
                      class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>

                  <div class="pt-2">
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" v-model="f.grayscale" class="accent-primary-500 rounded bg-black/40 border-white/5" />
                      <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Grayscale Filter</span>
                    </label>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Add More & Actions -->
        <div class="pt-6 border-t border-white/5 space-y-5">

          <!-- Row 1: Format Buttons + Global Settings Toggle + Add More -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-center gap-3 flex-wrap">
              <span class="text-[10px] font-black text-gray-500 uppercase tracking-widest">Convert all to:</span>
              <div class="flex gap-1.5 flex-wrap">
                <button
                  v-for="fmt in formats"
                  :key="fmt"
                  @click.prevent="setGlobalFormat(fmt)"
                  :class="[
                    'px-3 py-1.5 text-[10px] font-black rounded-lg transition-all uppercase tracking-widest border',
                    globalTargetFormat === fmt
                      ? 'bg-primary-500 text-white border-primary-500 shadow-lg shadow-primary-500/20'
                      : 'bg-white/5 text-gray-400 border-white/5 hover:border-primary-500/30 hover:text-primary-500',
                  ]"
                >
                  {{ fmt }}
                </button>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <!-- Global Settings Toggle -->
              <button
                @click.prevent="showGlobalSettings = !showGlobalSettings"
                :class="[
                  'flex items-center gap-2 px-3 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all',
                  showGlobalSettings
                    ? 'bg-primary-500/15 border-primary-500/40 text-primary-500'
                    : 'bg-white/5 border-white/5 text-gray-400 hover:border-primary-500/30 hover:text-primary-500'
                ]"
              >
                <AdjustmentsHorizontalIcon class="w-3.5 h-3.5" />
                Apply to All
              </button>

              <label class="relative inline-flex items-center justify-center px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl cursor-pointer transition-all border border-white/5 text-[10px] font-black text-gray-300 uppercase tracking-widest group">
                <PlusIcon class="w-3.5 h-3.5 mr-2 group-hover:scale-110 transition-transform" />
                Add More
                <input type="file" class="hidden" @change="onFileChange" accept="image/*" multiple />
              </label>
            </div>
          </div>

          <!-- Global Advanced Settings Drawer -->
          <Transition name="fade">
            <div
              v-if="showGlobalSettings"
              class="p-5 rounded-2xl bg-black/20 border border-primary-500/20 grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <!-- Left: Dimensions & Quality -->
              <div class="space-y-4">
                <h4 class="text-[10px] font-black text-primary-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Cog6ToothIcon class="w-3.5 h-3.5" /> Global Dimensions & Quality
                </h4>

                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Width (px)</label>
                    <input
                      type="number"
                      :value="globalSettings.width"
                      @change="applyGlobalSetting('width', $event.target.value ? Number($event.target.value) : null)"
                      placeholder="Original"
                      class="w-full bg-black/30 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-primary-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label class="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Height (px)</label>
                    <input
                      type="number"
                      :value="globalSettings.height"
                      @change="applyGlobalSetting('height', $event.target.value ? Number($event.target.value) : null)"
                      placeholder="Original"
                      class="w-full bg-black/30 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-primary-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="globalSettings.crop"
                      @change="applyGlobalSetting('crop', $event.target.checked)"
                      class="accent-primary-500 rounded"
                    />
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Crop to Fit</span>
                  </label>
                </div>

                <div>
                  <div class="flex justify-between items-center mb-2">
                    <label class="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Quality</label>
                    <span class="text-[9px] font-black text-primary-500">{{ globalSettings.quality }}%</span>
                  </div>
                  <input
                    type="range" min="1" max="100"
                    :value="globalSettings.quality"
                    @input="applyGlobalSetting('quality', Number($event.target.value))"
                    class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                </div>
              </div>

              <!-- Right: Filters -->
              <div class="space-y-4">
                <h4 class="text-[10px] font-black text-primary-500 uppercase tracking-widest flex items-center gap-1.5">
                  <SparklesIcon class="w-3.5 h-3.5" /> Global Filters & Effects
                </h4>

                <div>
                  <div class="flex justify-between items-center mb-2">
                    <label class="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Blur</label>
                    <span class="text-[9px] font-black text-primary-500">{{ globalSettings.blur }} px</span>
                  </div>
                  <input
                    type="range" min="0" max="100"
                    :value="globalSettings.blur"
                    @input="applyGlobalSetting('blur', Number($event.target.value))"
                    class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                </div>

                <div>
                  <div class="flex justify-between items-center mb-2">
                    <label class="text-[9px] font-bold text-gray-500 uppercase tracking-wider">Brightness</label>
                    <span class="text-[9px] font-black text-primary-500">{{ globalSettings.brightness >= 0 ? '+' : '' }}{{ globalSettings.brightness }}%</span>
                  </div>
                  <input
                    type="range" min="-100" max="100"
                    :value="globalSettings.brightness"
                    @input="applyGlobalSetting('brightness', Number($event.target.value))"
                    class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                </div>

                <div class="pt-2">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      :checked="globalSettings.grayscale"
                      @change="applyGlobalSetting('grayscale', $event.target.checked)"
                      class="accent-primary-500 rounded"
                    />
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Grayscale Filter</span>
                  </label>
                </div>
              </div>
            </div>
          </Transition>

          <Button
            variant="primary"
            :loading="loading"
            class="w-full py-4 text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary-500/20 rounded-2xl"
            @click.prevent="submitUpload"
          >
            Start Batch Conversion
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 45, 85, 0.2);
  border-radius: 10px;
}
</style>
