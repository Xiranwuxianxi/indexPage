<script setup>
import { defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import InterfaceIcon from '../components/InterfaceIcon.vue'
import AppSkeleton from '../components/common/AppSkeleton.vue'
import { homeIntro } from '../config/home.js'
import { simpleBlog } from '../config/content.js'

const HomeExplorer = defineAsyncComponent({
  loader: () => import('./HomeExplorer.vue'),
  loadingComponent: AppSkeleton,
  delay: 0,
})
const explorerDialog = ref(null)
const explorerOpen = ref(false)
const initialTab = ref('tools')
const section = ref('explore')
const pageVisible = ref(true)

async function openExplorer(tab = 'tools', targetSection = 'explore') {
  initialTab.value = tab
  section.value = targetSection
  explorerOpen.value = true
  await nextTick()
  explorerDialog.value?.showModal()
}

function closeExplorer() {
  explorerDialog.value?.close()
}

function onDialogClose() {
  explorerOpen.value = false
}

function onVisibilityChange() {
  pageVisible.value = !document.hidden
}

onMounted(() => {
  onVisibilityChange()
  document.addEventListener('visibilitychange', onVisibilityChange)
})
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisibilityChange))
</script>

<template>
  <main
    id="main-content"
    class="page-view portal-home"
    :class="{ 'is-paused': explorerOpen || !pageVisible }"
    tabindex="-1"
  >
    <section class="portal-scene" aria-labelledby="site-title">
      <div class="portal-copy">
        <p class="portal-eyebrow"><span aria-hidden="true"></span> XIRAN · PERSONAL UNIVERSE</p>
        <h1 id="site-title">
          {{ homeIntro.title }}<span>{{ homeIntro.accent }}</span>
        </h1>
        <p class="portal-subtitle">{{ homeIntro.note }}</p>
        <div class="portal-actions">
          <button class="portal-enter" type="button" aria-haspopup="dialog" @click="openExplorer()">
            开始探索 <span aria-hidden="true">↗</span>
          </button>
          <a class="portal-quiet" :href="simpleBlog.href" target="_blank" rel="noopener noreferrer">简单博客</a>
          <button
            class="portal-more"
            type="button"
            aria-label="更多空间"
            aria-haspopup="dialog"
            @click="openExplorer('tools', 'more')"
          >
            <span aria-hidden="true">···</span>
          </button>
        </div>
      </div>

      <div class="portal-art" aria-hidden="true">
        <div class="portal-aura"></div>
        <div class="portal-grid"></div>
        <span class="portal-orbit orbit-one"><i></i></span>
        <span class="portal-orbit orbit-two"><i></i></span>
        <span class="portal-orbit orbit-three"></span>
        <svg class="portal-circuits" viewBox="0 0 520 460" fill="none">
          <path
            d="M104 122h66q20 0 20 20v46h40M416 338h-66q-20 0-20-20v-46h-40M108 334h38q20 0 20-20v-52h64M412 126h-38q-20 0-20 20v52h-64"
          />
          <circle cx="104" cy="122" r="3" />
          <circle cx="416" cy="338" r="3" />
          <circle cx="108" cy="334" r="3" />
          <circle cx="412" cy="126" r="3" />
        </svg>
        <div class="portal-object">
          <span class="portal-glass glass-back"></span><span class="portal-glass glass-middle"></span><span class="portal-core"><InterfaceIcon name="projects" /><span class="core-point"></span></span>
        </div>
        <span class="portal-satellite satellite-one"><InterfaceIcon name="tools" /></span>
        <span class="portal-satellite satellite-two"><InterfaceIcon name="sitemap-checker" /></span>
        <span class="portal-satellite satellite-three"><span>✦</span></span>
        <span class="portal-axis axis-left">01 / INFINITE POSSIBILITIES</span>
        <span class="portal-axis axis-right">IDEAS → REALITY</span>
      </div>
    </section>

    <dialog
      ref="explorerDialog"
      class="portal-dialog"
      aria-labelledby="explorer-title"
      @close="onDialogClose"
      @click="$event.target === $event.currentTarget && closeExplorer()"
    >
      <div class="portal-dialog-surface">
        <header class="portal-dialog-heading">
          <div>
            <span class="portal-dialog-kicker">XIRAN / EXPLORE</span>
            <h2 id="explorer-title">{{ section === 'more' ? '更多空间' : '发现你的下一步' }}</h2>
          </div>
          <button
            class="portal-close"
            type="button"
            aria-label="关闭探索窗口"
            autofocus
            @click="closeExplorer()"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M6 18 18 6" />
            </svg>
          </button>
        </header>
        <HomeExplorer v-if="explorerOpen" :initial-tab="initialTab" :section="section" />
      </div>
    </dialog>
  </main>
</template>
