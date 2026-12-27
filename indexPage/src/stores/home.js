import { defineStore } from 'pinia'
import api from '../api/client.js'
import { isRetiredBlog } from '../config/content.js'

/**
 * 首页聚合数据 Store
 *
 * Phase 2：从 /api/v1/home Mock 接口加载首页所有模块数据。
 * Phase 4：后端提供真实 /api/v1/home 聚合接口。
 */

const defaultHero = {
  eyebrow: 'XIRAN DEVELOPER PLATFORM',
  title: '希燃呀',
  subtitle: '工具、项目与日常记录的个人数字空间',
  description: '收集实用工具，展示个人项目，也记录一些生活与想法。',
  primaryAction: { text: '使用在线工具', href: '/tools' },
  secondaryAction: { text: '简单博客', href: 'https://xiranya.cn/myblogs/' },
  tertiaryAction: { text: '浏览项目', href: '/projects' },
}

export const useHomeStore = defineStore('home', {
  state: () => ({
    hero: { ...defaultHero },
    hotTools: [],
    featuredProjects: [],
    focusAreas: [],
    stats: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchHome() {
      this.loading = true
      this.error = null
      try {
        const data = await api.getHome()
        this.hero = data.hero || defaultHero
        this.hotTools = data.hotTools || []
        this.featuredProjects = (data.featuredProjects || []).filter(
          (project) => !isRetiredBlog(project),
        )
        this.focusAreas = data.focusAreas || []
        this.stats = data.stats || null
      } catch (err) {
        this.error = err.message || '加载首页数据失败'
      } finally {
        this.loading = false
      }
    },
  },
})
