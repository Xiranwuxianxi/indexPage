<script setup>
import { storeToRefs } from 'pinia'
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ToolCard from '../components/ToolCard.vue'
import InterfaceIcon from '../components/InterfaceIcon.vue'
import AppSkeleton from '../components/common/AppSkeleton.vue'
import EmptyState from '../components/common/EmptyState.vue'
import ErrorMessage from '../components/common/ErrorMessage.vue'
import { startPoints } from '../config/home.js'
import { useHomeStore } from '../stores/home.js'
import { useWidgetStore } from '../stores/widgets.js'

const PlatformGrid = defineAsyncComponent(() => import('../components/widgets/PlatformGrid.vue'))
const QuickLinks = defineAsyncComponent(() => import('../components/widgets/QuickLinks.vue'))
const MarketTicker = defineAsyncComponent(() => import('../components/widgets/MarketTicker.vue'))
const WorldClockBoard = defineAsyncComponent(
  () => import('../components/widgets/WorldClockBoard.vue'),
)
const props = defineProps({
  initialTab: { type: String, default: 'tools' },
  section: { type: String, default: 'explore' },
})

const home = useHomeStore()
const widget = useWidgetStore()
const { hotTools, featuredProjects, stats, loading, error } = storeToRefs(home)
const { platforms, worldClock, weather, markets } = storeToRefs(widget)
const activeTab = ref(props.initialTab)
const showDescriptions = ref(false)
const activeExtra = ref('')
const dashboardLoading = ref(false)
const tabButtons = ref([])
const tabs = computed(() => [
  { id: 'tools', label: '工具箱', count: hotTools.value.length, href: '/tools' },
  { id: 'projects', label: '项目实验', count: featuredProjects.value.length, href: '/projects' },
])
const currentTab = computed(() => tabs.value.find((tab) => tab.id === activeTab.value))
const extras = [
  { id: 'platforms', title: '在别处', description: '博客、平台与更多入口', icon: 'projects' },
  { id: 'daily', title: '日常看板', description: '世界时间、天气与市场', icon: 'cron-generator' },
  { id: 'links', title: '常用导航', description: '收藏顺手的开发资源', icon: 'sitemap-checker' },
]
let marketTimer = null
let marketRequest = null
let disposed = false

function moveTab(event, index) {
  const directions = { ArrowRight: 1, ArrowLeft: -1 }
  if (!(event.key in directions) && !['Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? tabs.value.length - 1
        : (index + directions[event.key] + tabs.value.length) % tabs.value.length
  activeTab.value = tabs.value[next].id
  tabButtons.value[next]?.focus()
}

function stopMarketTimer() {
  window.clearTimeout(marketTimer)
  marketTimer = null
}

async function refreshMarkets() {
  stopMarketTimer()
  if (disposed || activeExtra.value !== 'daily' || document.hidden) return
  if (marketRequest) return marketRequest
  marketRequest = widget.fetchMarkets()
  try {
    await marketRequest
  } finally {
    marketRequest = null
    if (!disposed && activeExtra.value === 'daily' && !document.hidden)
      marketTimer = window.setTimeout(refreshMarkets, 30000)
  }
}

async function toggleExtra(id) {
  activeExtra.value = activeExtra.value === id ? '' : id
  stopMarketTimer()
  if (activeExtra.value !== 'daily') return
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

onMounted(() => {
  const hasContent = [hotTools, featuredProjects].some((items) => items.value.length > 0)
  if (!hasContent && !loading.value) home.fetchHome()
  if (!platforms.value.length && !widget.loading) widget.fetchWidgets()
  document.addEventListener('visibilitychange', onVisibilityChange)
})
onUnmounted(() => {
  disposed = true
  stopMarketTimer()
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <div class="home-page home-curated explorer-content">
    <ErrorMessage v-if="error" class="home-load-error" :message="error" @retry="home.fetchHome" />

    <section v-if="section !== 'more'" class="home-workspace" aria-labelledby="workspace-title">
      <div class="workspace-heading">
        <div>
          <p class="workspace-eyebrow">THE WORKSPACE</p>
          <h2 id="workspace-title">探索，从这里展开</h2>
        </div>
        <span class="workspace-heading-note">保持好奇，专注眼前。</span>
      </div>
      <div class="workspace-toolbar">
        <div class="workspace-tabs" role="tablist" aria-label="探索内容">
          <button
            v-for="(tab, index) in tabs"
            :id="`tab-${tab.id}`"
            :key="tab.id"
            :ref="
              (el) => {
                tabButtons[index] = el
              }
            "
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            :aria-controls="`panel-${tab.id}`"
            :tabindex="activeTab === tab.id ? 0 : -1"
            @click="activeTab = tab.id"
            @keydown="moveTab($event, index)"
          >
            {{ tab.label }}<span v-if="!loading && !error">{{ tab.count }}</span>
          </button>
        </div>
        <button
          v-if="activeTab === 'tools'"
          class="workspace-detail-toggle"
          type="button"
          :aria-pressed="showDescriptions"
          @click="showDescriptions = !showDescriptions"
        >
          {{ showDescriptions ? '收起介绍' : '显示介绍'
          }}<span aria-hidden="true">{{ showDescriptions ? '−' : '＋' }}</span>
        </button>
      </div>

      <div class="workspace-panels" :aria-busy="loading">
        <div v-if="loading" class="workspace-loading">
          <AppSkeleton v-for="i in 3" :key="i" :lines="2" />
        </div>
        <div
          v-show="activeTab === 'tools'"
          id="panel-tools"
          role="tabpanel"
          aria-labelledby="tab-tools"
          tabindex="0"
        >
          <div
            v-if="!loading && hotTools.length"
            class="home-tool-grid curated-tool-grid"
            :class="{ 'show-descriptions': showDescriptions }"
          >
            <ToolCard v-for="tool in hotTools" :key="tool.slug" :tool="tool" />
          </div>
          <EmptyState
            v-else-if="!loading"
            title="工具箱正在整理中"
            description="你可以进入工具中心浏览，或稍后重试。"
          />
        </div>
        <div
          v-show="activeTab === 'projects'"
          id="panel-projects"
          role="tabpanel"
          aria-labelledby="tab-projects"
          tabindex="0"
        >
          <div v-if="!loading && featuredProjects.length" class="home-project-grid">
            <RouterLink
              v-for="project in featuredProjects"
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
                <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
              </ul>
            </RouterLink>
          </div>
          <EmptyState
            v-else-if="!loading"
            title="项目正在整理中"
            description="更多想法与实验会出现在这里。"
          />
        </div>
      </div>
      <div class="workspace-bottom">
        <span>工具、记录与实践，慢慢积累。</span><RouterLink :to="currentTab.href">
          浏览全部{{ currentTab.label }} <span aria-hidden="true">↗</span>
        </RouterLink>
      </div>
    </section>

    <section class="home-more-space" aria-labelledby="more-space-title">
      <div class="more-space-heading">
        <h2 id="more-space-title">还有一些，留在这里</h2>
        <span>需要时，再展开。</span>
      </div>
      <div class="space-entry-grid">
        <button
          v-for="extra in extras"
          :id="`extra-${extra.id}`"
          :key="extra.id"
          class="space-entry"
          type="button"
          :aria-expanded="activeExtra === extra.id"
          :aria-controls="`space-${extra.id}`"
          @click="toggleExtra(extra.id)"
        >
          <span class="space-entry-icon"><InterfaceIcon :name="extra.icon" /></span><span class="space-entry-copy"><strong>{{ extra.title }}</strong><small>{{ extra.description }}</small></span><span class="space-entry-plus" aria-hidden="true">{{
            activeExtra === extra.id ? '−' : '＋'
          }}</span>
        </button>
      </div>
      <div
        v-show="activeExtra === 'platforms'"
        id="space-platforms"
        class="space-expanded"
        role="region"
        aria-labelledby="extra-platforms"
      >
        <template v-if="activeExtra === 'platforms'">
          <ErrorMessage
            v-if="widget.error && !platforms.length"
            :message="widget.error"
            @retry="widget.fetchWidgets"
          /><PlatformGrid :platforms="platforms" :loading="widget.loading" />
        </template>
      </div>
      <div
        v-show="activeExtra === 'daily'"
        id="space-daily"
        class="space-expanded home-dashboard"
        role="region"
        aria-labelledby="extra-daily"
      >
        <div v-if="activeExtra === 'daily'" class="home-dashboard-content">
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
      </div>
      <div
        v-show="activeExtra === 'links'"
        id="space-links"
        class="space-expanded"
        role="region"
        aria-labelledby="extra-links"
      >
        <QuickLinks v-if="activeExtra === 'links'" />
      </div>
    </section>

    <details class="curated-colophon">
      <summary><span>关于这个空间</span><span aria-hidden="true">＋</span></summary>
      <p>
        这里收集实用工具、个人项目与日常记录。找到顺手的工具，看看正在尝试的想法，或去简单博客坐一会儿。
      </p>
      <div class="curated-guide">
        <RouterLink v-for="point in startPoints" :key="point.number" :to="point.href">
          <strong>{{ point.label }} · {{ point.title }}</strong><span>{{ point.description }}</span>
        </RouterLink>
      </div>
      <dl v-if="stats && !error" class="home-stats" aria-label="站点数据">
        <div>
          <dt>在线工具</dt>
          <dd>{{ formatNumber(stats.toolCount) }}</dd>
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
    </details>
  </div>
</template>
