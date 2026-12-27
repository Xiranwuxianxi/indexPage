export const simpleBlog = {
  name: '简单博客',
  href: 'https://xiranya.cn/myblogs/',
  description: '随手记录想法与生活片段。',
}

// 兼容尚未更新的后端数据，停用的博客不再作为项目或平台入口展示。
export function isRetiredBlog(entry) {
  return [entry.href, entry.demoUrl].some((href) => {
    if (!href) return false
    try {
      return new URL(href, simpleBlog.href).hostname === 'halo.xiranya.cn'
    } catch {
      return false
    }
  })
}
