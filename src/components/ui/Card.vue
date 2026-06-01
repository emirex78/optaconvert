<script setup>
defineProps({
  title: {
    type: String,
    required: false,
  },
})
</script>

<template>
  <div class="glass rounded-2xl p-6 sm:p-8">
    <h3 v-if="title" class="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
      {{ title }}
    </h3>
    <slot />
  </div>
</template>
