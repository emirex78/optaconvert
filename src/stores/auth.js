import { defineStore } from 'pinia'
import api from '../services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    setToken(token) {
      this.token = token
      localStorage.setItem('token', token)

      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    },

    setUser(user) {
      this.user = user
    },

    async login(credentials) {
      const response = await api.post('/auth/login', credentials)

      this.setToken(response.data.access_token)

      await this.fetchUser()
    },

    async register(data) {
      const response = await api.post('/auth/register', data)

      this.setToken(response.data.access_token)

      await this.fetchUser()
    },

    async logout() {
      try {
        await api.post('/auth/logout')
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        this.user = null
        this.token = null

        localStorage.removeItem('token')

        delete api.defaults.headers.common['Authorization']
      }
    },

    async fetchUser() {
      if (!this.token) return

      try {
        api.defaults.headers.common['Authorization'] = `Bearer ${this.token}`

        const response = await api.get('/auth/me')

        this.setUser(response.data)
      } catch (error) {
        this.user = null
        this.token = null

        localStorage.removeItem('token')

        delete api.defaults.headers.common['Authorization']
      }
    },
  },
})
