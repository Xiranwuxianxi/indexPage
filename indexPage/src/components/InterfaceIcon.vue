<script setup>
defineProps({ name: { type: String, default: '' } })

const paths = {
  'nginx-generator':
    'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M8 8v8m0-8 8 8m0-8v8',
  'nginx-checker': 'm9 11 2 2 4-4M12 3l8 4v5c0 5-8 9-8 9S4 17 4 12V7l8-4Z',
  'cors-generator':
    'M8 7H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h3m8-10h3a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-3M7 12h10m-3-3 3 3-3 3',
  'jwt-parser': 'M14 7a4 4 0 1 1-2.5 7.7L5 21H2v-3l6.3-6.5A4 4 0 0 1 14 7Zm1 3h.01',
  'sitemap-checker': 'M9 3h6v5H9V3ZM2 16h6v5H2v-5Zm14 0h6v5h-6v-5ZM12 8v4M5 16v-4h14v4',
  'cron-generator': 'M12 8v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z',
  tools: 'm8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14',
  errors: 'M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5Zm4 4v6m0 4h.01',
  projects: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
}
</script>

<template>
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="paths[name] || paths.tools" />
  </svg>
</template>
