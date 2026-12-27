<script setup>
import SectionHeading from '../components/SectionHeading.vue'
</script>

<template>
  <main class="page-view">
    <section class="content-panel" aria-labelledby="about-title">
      <SectionHeading
        variant="page"
        eyebrow="ABOUT THE PLATFORM"
        title="关于这个平台"
        title-id="about-title"
        lead="这里是希燃呀的个人数字空间，放一些实用工具、正在尝试的项目和简单的日常记录。"
      />

      <div class="about-layout">
        <article class="about-panel reveal reveal-2">
          <h2>保持好奇，慢慢做些东西。</h2>
          <p>
            把日常用到的工具整理在一起，把做过的项目留在这里。想法不必一次成形，做一点，再改一点。
          </p>
          <p>简单博客用来记录生活片段、随手的想法和正在发生的事。愿意的话，也可以去看看。</p>
          <div class="panel-actions">
            <a
              class="action primary"
              href="https://github.com/Xiranwuxianxi"
              target="_blank"
              rel="me noopener noreferrer"
            >
              关注 GitHub
            </a>
            <a
              class="action secondary"
              href="https://xiranya.cn/myblogs/"
              target="_blank"
              rel="noreferrer"
            >
              简单博客
            </a>
          </div>
        </article>

        <div class="timeline" aria-label="平台建设节奏">
          <div class="timeline-item reveal reveal-2">
            <strong>Explore</strong>
            <span>从一个小问题出发，试着做些可以用起来的东西。</span>
          </div>
          <div class="timeline-item reveal reveal-3">
            <strong>Tool</strong>
            <span>使用在线工具生成配置、检查风险、验证片段。</span>
          </div>
          <div class="timeline-item reveal reveal-4">
            <strong>Life</strong>
            <span>去简单博客，看看最近的生活和想法。</span>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.about-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(320px, 1.1fr);
  gap: 16px;
  margin-top: 26px;
}

.about-panel {
  min-height: 340px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--paper);
}

.about-panel h2 {
  font-size: clamp(1.7rem, 4vw, 2.8rem);
  font-weight: 950;
  line-height: 1.1;
}

.about-panel p {
  margin-top: 16px;
  color: var(--muted);
  line-height: 1.85;
}

.timeline {
  display: grid;
  gap: 12px;
}

.timeline-item {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--paper);
  transition:
    transform 0.25s var(--ease-out),
    border-color 0.25s var(--ease-out),
    background 0.25s var(--ease-out);
}

.timeline-item:hover {
  transform: translateX(4px) scale(1.01);
  border-color: rgba(var(--brand-rgb), 0.22);
  background: rgba(255, 255, 255, 0.95);
  transition-timing-function: var(--ease-spring);
}

.timeline-item strong {
  color: var(--brand);
  font-weight: 950;
}

.timeline-item span {
  color: var(--muted);
  line-height: 1.7;
}

html.dark .timeline-item:hover {
  background: rgba(var(--brand-rgb), 0.08);
}

@media (max-width: 980px) {
  .about-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .timeline-item {
    grid-template-columns: 1fr;
  }
}
</style>
