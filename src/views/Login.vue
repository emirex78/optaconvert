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
  email: '',
  password: '',
})

const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  try {
    await authStore.login(form.value)
    router.push('/dashboard')
  } catch (err) {
    if (err.response?.status === 422) {
      error.value = err.response.data.message || 'Invalid credentials.'
    } else {
      error.value = 'An unexpected error occurred. Please try again.'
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
          Welcome back
        </h2>
        <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Sign in to your OptaConvert account
        </p>
      </div>

      <Card>
        <form class="space-y-6" @submit.prevent="handleLogin">
          <Input
            v-model="form.email"
            type="email"
            label="Email address"
            placeholder="you@example.com"
            required
          />

          <Input
            v-model="form.password"
            type="password"
            label="Password"
            placeholder="••••••••"
            required
          />

          <div
            v-if="error"
            class="bg-red-50 dark:bg-red-900/30 p-3 rounded-lg border border-red-200 dark:border-red-800/50"
          >
            <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
          </div>

          <Button type="submit" :loading="loading" block> Sign in </Button>

          <div class="mt-4 text-center text-sm">
            <span class="text-gray-500 dark:text-gray-400">Don't have an account? </span>
            <router-link
              to="/register"
              class="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
            >
              Sign up
            </router-link>
          </div>
        </form>
      </Card>
    </div>
  </div>
</template>

<style>
@keyframes blob {
  0% {
    transform: translate(0px, 0px) scale(1);
  }
  33% {
    transform: translate(30px, -50px) scale(1.1);
  }
  66% {
    transform: translate(-20px, 20px) scale(0.9);
  }
  100% {
    transform: translate(0px, 0px) scale(1);
  }
}
.animate-blob {
  animation: blob 7s infinite;
}
.animation-delay-2000 {
  animation-delay: 2s;
}
.animation-delay-4000 {
  animation-delay: 4s;
}
</style>
