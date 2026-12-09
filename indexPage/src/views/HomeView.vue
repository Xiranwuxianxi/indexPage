<script setup>
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import SectionHeading from '../components/SectionHeading.vue'
import ToolCard from '../components/ToolCard.vue'
import AppSkeleton from '../components/common/AppSkeleton.vue'
import EmptyState from '../components/common/EmptyState.vue'
import ErrorMessage from '../components/common/ErrorMessage.vue'
import PlatformGrid from '../components/widgets/PlatformGrid.vue'
import QuickLinks from '../components/widgets/QuickLinks.vue'
import MarketTicker from '../components/widgets/MarketTicker.vue'
import WorldClockBoard from '../components/widgets/WorldClockBoard.vue'
import { homeIntro, searchSuggestions, startPoints } from '../config/home.js'
import { useHomeStore } from '../stores/home.js'
import { useWidgetStore } from '../stores/widgets.js'

const router = useRouter()
const home = useHomeStore()
const widget = useWidgetStore()
const { hero, hotTools, commonErrors, latestArticles, featuredProjects, stats, loading, error } =
  storeToRefs(home)
const { platforms, worldClock, weather, markets } = storeToRefs(widget)
const query = ref('')
const dashboardOpen = ref(false)
const dashboardLoading = ref(false)
let marketTimer = null
let marketRequest = null
let disposed = false

function search() {
  const value = query.value.trim()
  if (value) router.push({ name: 'search', query: { q: value } })
}

function stopMarketTimer() {
  window.clearTimeout(marketTimer)
  marketTimer = null
}

async function refreshMarkets() {
  stopMarketTimer()
  if (disposed || !dashboardOpen.value || document.hidden) return
  if (marketRequest) return marketRequest
  marketRequest = widget.fetchMarkets()
  try {
    await marketRequest
  } finally {
    marketRequest = null
    if (!disposed && dashboardOpen.value && !document.hidden) {
      marketTimer = window.setTimeout(refreshMarkets, 30000)
    }
  }
}

async function toggleDashboard(event) {
  dashboardOpen.value = event.target.open
  stopMarketTimer()
  if (!dashboardOpen.value) return
  dashboardLoading.value = true
  try {
    await Promise.allSettled([widget.fetchWorldClock(), widget.fetchWeather(), refreshMarkets()])
  } finally {
    dashboardLoading.value = false
  }
}

function onVisibilityChange() {
  stopMarketTimer()
  if (!document.hidden) refreshMarkets()
}

function formatNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toLocaleString('zh-CN') : '—'
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '近期更新' : date.toLocaleDateString('zh-CN')
}

onMounted(() => {
  home.fetchHome()
  widget.fetchWidgets()
  document.addEventListener('visibilitychange', onVisibilityChange)
})

onUnmounted(() => {
  disposed = true
  stopMarketTimer()
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <main id="main-content" class="page-view home-page" tabindex="-1">
    <section class="home-hero" aria-labelledby="site-title">
      <div class="home-hero-copy">
        <p class="eyebrow">{{ hero.eyebrow }}</p>
        <p class="home-signature">{{ hero.title }} · 开发与创造的日常</p>
        <h1 id="site-title">
          {{ homeIntro.title }}<span>{{ homeIntro.accent }}</span>
        </h1>
        <p class="home-description">{{ hero.description }}</p>
        <form class="home-search" role="search" @submit.prevent="search">
          <label class="visually-hidden" for="home-search">搜索工具、报错和文章</label>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            id="home-search"
            v-model="query"
            type="search"
            placeholder="搜索工具、报错或技术关键词…"
            maxlength="200"
          />
          <button type="submit" :disabled="!query.trim()">
            搜索 <span aria-hidden="true">↗</span>
          </button>
        </form>
        <div class="home-search-hints" aria-label="试试这些关键词">
          <span>试试</span>
          <RouterLink
            v-for="term in searchSuggestions"
            :key="term"
            :to="{ name: 'search', query: { q: term } }"
          >
            {{ term }}
          </RouterLink>
        </div>
        <p class="home-note">{{ homeIntro.note }}</p>
      </div>
      <aside class="home-start" aria-labelledby="start-title">
        <div class="home-start-header">
          <span id="start-title">从这里开始</span><span aria-hidden="true">START HERE ↘</span>
        </div>
        <RouterLink
          v-for="point in startPoints"
          :key="point.number"
          class="home-start-link"
          :to="point.href"
        >
          <span class="home-start-number">{{ point.number }}</span>
          <div>
            <small>{{ point.label }}</small>
            <h2>{{ point.title }}</h2>
            <p>{{ point.description }}</p>
          </div>
          <span class="home-start-arrow" aria-hidden="true">↗</span>
        </RouterLink>
      </aside>
      <dl v-if="stats && !error" class="home-stats" aria-label="站点数据">
        <div>
          <dt>在线工具</dt>
          <dd>{{ formatNumber(stats.toolCount) }}</dd>
        </div>
        <div>
          <dt>解决方案</dt>
          <dd>{{ formatNumber(stats.errorCount) }}</dd>
        </div>
        <div>
          <dt>技术文章</dt>
          <dd>{{ formatNumber(stats.articleCount) }}</dd>
        </div>
        <div>
          <dt>累计使用</dt>
          <dd>{{ formatNumber(stats.totalUsage) }}</dd>
        </div>
      </dl>
    </section>

    <ErrorMessage v-if="error" class="home-load-error" :message="error" @retry="home.fetchHome" />
    <SectionHeading
      eyebrow="THE TOOLBOX"
      title="把时间留给创造"
      title-id="home-tools-title"
      lead="日常开发里的小事，用顺手的工具解决。"
    >
      <RouterLink class="section-more" to="/tools">
        全部工具 <span aria-hidden="true">↗</span>
      </RouterLink>
    </SectionHeading>
    <section class="home-tool-grid" aria-labelledby="home-tools-title" :aria-busy="loading">
      <template v-if="loading"><AppSkeleton v-for="i in 3" :key="i" :lines="4" /></template>
      <template v-else-if="hotTools.length">
        <ToolCard v-for="tool in hotTools" :key="tool.slug" :tool="tool" />
      </template>
      <EmptyState
        v-else
        :title="error ? '工具暂时无法加载' : '工具箱正在整理中'"
        description="你可以进入工具中心浏览，或稍后重试。"
      />
    </section>

    <div class="home-reading-grid">
      <section aria-labelledby="home-errors-title" :aria-busy="loading">
        <SectionHeading eyebrow="FIND A WAY" title="卡住了？从这里继续" title-id="home-errors-title">
          <RouterLink class="section-more" to="/errors">知识库 ↗</RouterLink>
        </SectionHeading>
        <AppSkeleton v-if="loading" :lines="5" />
        <div v-else-if="commonErrors.length" class="home-error-list">
          <RouterLink
            v-for="(item, index) in commonErrors"
            :key="item.slug"
            class="home-error-row"
            :to="item.href"
          >
            <span class="home-row-number" aria-hidden="true">{{
              String(index + 1).padStart(2, '0')
            }}</span>
            <div>
              <span class="home-content-category">{{ item.category }}</span>
              <h3>{{ item.title }}</h3>
              <p>{{ item.summary }}</p>
            </div>
            <span aria-hidden="true">↗</span>
          </RouterLink>
        </div>
        <EmptyState v-else title="暂时没有解决方案" description="前往知识库，探索更多开发问题。" />
      </section>
      <section aria-labelledby="home-articles-title" :aria-busy="loading">
        <SectionHeading
          eyebrow="NOTES & IDEAS"
          title="实践之后，留下一点记录"
          title-id="home-articles-title"
        >
          <RouterLink class="section-more" to="/articles">全部文章 ↗</RouterLink>
        </SectionHeading>
        <AppSkeleton v-if="loading" :lines="5" />
        <div v-else-if="latestArticles.length" class="home-article-list">
          <RouterLink
            v-for="article in latestArticles"
            :key="article.slug"
            class="home-article-row"
            :to="article.href"
          >
            <div class="home-article-meta">
              <span>{{ article.category }}</span><time :datetime="article.publishedAt">{{ formatDate(article.publishedAt) }}</time>
            </div>
            <h3>{{ article.title }}</h3>
            <p>{{ article.summary }}</p>
            <div class="home-article-foot">
              <span>{{ article.author }} · 阅读 {{ formatNumber(article.viewCount) }}</span><span aria-hidden="true">↗</span>
            </div>
          </RouterLink>
        </div>
        <EmptyState v-else title="暂时没有文章" description="新的技术记录会出现在这里。" />
      </section>
    </div>

    <template v-if="loading || featuredProjects.length">
      <SectionHeading
        eyebrow="BUILT WITH CURIOSITY"
        title="想法，也有自己的形状"
        title-id="home-projects-title"
        lead="从一个小问题出发，做一些可以用起来的东西。"
      >
        <RouterLink class="section-more" to="/projects">探索项目 ↗</RouterLink>
      </SectionHeading>
      <section class="home-project-grid" aria-labelledby="home-projects-title" :aria-busy="loading">
        <template v-if="loading"><AppSkeleton v-for="i in 3" :key="i" :lines="4" /></template>
        <RouterLink
          v-for="project in loading ? [] : featuredProjects"
          :key="project.slug"
          class="home-project-card"
          :to="`/projects/${project.slug}`"
        >
          <div class="home-project-top">
            <span>{{ project.type || '开源项目' }}</span><span aria-hidden="true">↗</span>
          </div>
          <h3>{{ project.name }}</h3>
          <p>{{ project.summary }}</p>
          <ul v-if="project.tags?.length" class="home-project-tags" aria-label="技术标签">
            <li v-for="tag in project.tags.slice(0, 3)" :key="tag">{{ tag }}</li>
          </ul>
        </RouterLink>
      </section>
    </template>

    <SectionHeading
      eyebrow="ELSEWHERE"
      title="在别处，也在这里"
      title-id="home-platforms-title"
      lead="项目、写作和日常的其他入口。"
    />
    <section aria-labelledby="home-platforms-title">
      <ErrorMessage
        v-if="widget.error && !platforms.length"
        :message="widget.error"
        @retry="widget.fetchWidgets"
      />
      <PlatformGrid :platforms="platforms" :loading="widget.loading" />
    </section>

    <details class="home-dashboard" @toggle="toggleDashboard">
      <summary>
        <span><strong>日常看板</strong><small>世界时间、天气与市场指数</small></span><span class="home-dashboard-toggle" aria-hidden="true">＋</span>
      </summary>
      <div v-if="dashboardOpen" class="home-dashboard-content">
        <h2>世界时间与天气</h2>
        <WorldClockBoard
          :cities="worldClock.cities"
          :weather="weather"
          :loading="dashboardLoading"
        />
        <p
          v-if="!dashboardLoading && !worldClock.cities.length"
          class="home-widget-empty"
          role="status"
        >
          时间与天气暂时无法加载，请收起后重试。
        </p>
        <h2>市场指数</h2>
        <MarketTicker :markets="markets" :loading="dashboardLoading" />
      </div>
    </details>
    <details class="home-dashboard home-quick-links">
      <summary>
        <span><strong>常用导航</strong><small>收藏一份顺手的开发资源</small></span><span class="home-dashboard-toggle" aria-hidden="true">＋</span>
      </summary>
      <div class="home-dashboard-content"><QuickLinks /></div>
    </details>
  </main>
</template>
