import { defineStore } from 'pinia'
import api from '../services/api'

export const useConversionsStore = defineStore('conversions', {
  state: () => ({
    conversions: [],
    loading: false,
  }),
  actions: {
    async fetchConversions() {
      this.loading = true
      try {
        const response = await api.get('/conversions')
        this.conversions = response.data.data // Assuming Laravel Resource wraps in 'data'
      } catch (error) {
        console.error('Failed to fetch conversions', error)
      } finally {
        this.loading = false
      }
    },
    updateConversionStatus(data) {
      // If data is an array, process each item recursively
      if (Array.isArray(data)) {
        data.forEach((item) => this.updateConversionStatus(item))
        return
      }

      // Find the conversion in the store and update it
      const index = this.conversions.findIndex((c) => c.id === data.id)
      if (index !== -1) {
        // Merge the updated data
        this.conversions[index] = { ...this.conversions[index], ...data }
      } else {
        // Prepend new conversions to the top
        this.conversions.unshift(data)
      }
    },
    async uploadImage(formData) {
      return api.post('/conversions', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
    },
    async deleteConversion(id) {
      try {
        await api.delete(`/conversions/${id}`)
        this.conversions = this.conversions.filter((c) => c.id !== id)
      } catch (error) {
        console.error('Failed to delete conversion', error)
      }
    },
    async clearCompleted() {
      // Find all completed IDs
      const completedIds = this.conversions
        .filter((c) => c.status === 'completed' || c.status === 'failed')
        .map((c) => c.id)

      // Ideally call backend to clear them too, but for now just local filter
      this.conversions = this.conversions.filter(
        (c) => c.status !== 'completed' && c.status !== 'failed',
      )
    },
  },
})
