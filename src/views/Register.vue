<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Card from '../components/ui/Card.vue'
import Input from '../components/ui/Input.vue'
import Button from '../components/ui/Button.vue'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
})

const loading = ref(false)
const errors = ref({})

const handleRegister = async () => {
  loading.value = true
  errors.value = {}
  try {
    await authStore.register(form.value)
    router.push('/dashboard')
  } catch (err) {
    if (err.response?.status === 422) {
      errors.value = err.response.data.errors || { general: err.response.data.message }
    } else {
      errors.value = { general: 'Registration failed. Please try again later.' }
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
  >
    <!-- Decorative background elements -->
    <div
      class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob dark:mix-blend-screen dark:opacity-20"
    ></div>
    <div
      class="absolute top-[20%] right-[-10%] w-96 h-96 bg-primary-700 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob animation-delay-2000 dark:mix-blend-screen dark:opacity-20"
    ></div>
    <div
      class="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-gray-500 dark:bg-primary-900 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-blob animation-delay-4000 dark:mix-blend-screen dark:opacity-20"
    ></div>

    <div class="w-full max-w-md space-y-8 relative z-10">
      <div class="text-center">
        <h2 class="mt-6 text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Create an account
        </h2>
        <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Start converting your images for free
        </p>
      </div>

      <Card>
        <form class="space-y-5" @submit.prevent="handleRegister">
          <Input
            v-model="form.name"
            type="text"
            label="Full Name"
            placeholder="John Doe"
            :error="errors.name?.[0]"
            required
          />

          <Input
            v-model="form.email"
            type="email"
            label="Email address"
            placeholder="you@example.com"
            :error="errors.email?.[0]"
            required
          />

          <Input
            v-model="form.password"
            type="password"
            label="Password"
            placeholder="••••••••"
            :error="errors.password?.[0]"
            required
          />

          <Input
            v-model="form.password_confirmation"
            type="password"
            label="Confirm Password"
            placeholder="••••••••"
            required
          />

          <div
            v-if="errors.general"
            class="bg-red-50 dark:bg-red-900/30 p-3 rounded-lg border border-red-200 dark:border-red-800/50"
          >
            <p class="text-sm text-red-600 dark:text-red-400">{{ errors.general }}</p>
          </div>

          <Button type="submit" :loading="loading" block> Create Account </Button>

          <div class="mt-4 text-center text-sm">
            <span class="text-gray-500 dark:text-gray-400">Already have an account? </span>
            <router-link
              to="/login"
              class="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              Sign in
            </router-link>
          </div>
        </form>
      </Card>
    </div>
  </div>
</template>
