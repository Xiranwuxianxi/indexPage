import { defineStore } from 'pinia'
import api from '../api/client.js'
import { isRetiredBlog } from '../config/content.js'

/**
 * 搜索 Store
 */

export const useSearchStore = defineStore('search', {
  state: () => ({
    query: '',
    results: [],
    hotSearches: [],
    loading: false,
    error: null,
    requestId: 0,
    filters: {
      type: 'all',
      category: 'all',
    },
  }),
  getters: {
    hasResults: (state) => state.results.length > 0,
  },
  actions: {
    setQuery(query) {
      this.query = query
    },
    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },
    async search(params = {}) {
      const requestId = ++this.requestId
      const request = { q: this.query, ...this.filters, ...params }
      this.error = null
      this.results = []
      this.loading = Boolean(request.q)
      if (!request.q) return

      try {
        const data = await api.search(request)
        if (requestId === this.requestId) {
          const items = Array.isArray(data) ? data : (data?.records ?? data?.list ?? [])
          this.results = items.filter(
            (item) => ['tool', 'project'].includes(item.type) && !isRetiredBlog(item),
          )
        }
      } catch (err) {
        if (requestId === this.requestId) this.error = err.message || '搜索失败'
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
    },
    async fetchHotSearches() {
      try {
        this.hotSearches = await api.getHotSearches()
      } catch {
        this.hotSearches = []
      }
    },
  },
})
