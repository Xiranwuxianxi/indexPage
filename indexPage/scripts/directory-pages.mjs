import { homeIntro } from '../src/config/home.js'
import { buildStructuredData, siteNavigationLinks } from '../src/config/seo.js'
import { escapeHtml, setAppContent, setJsonLd, updatePageHtml } from './seo-html-utils.mjs'

export function buildDirectoryPage(template, seo, entries = []) {
  const navigation = siteNavigationLinks
    .map(
      (link) =>
        `<li><a href="${escapeHtml(link.url)}">${escapeHtml(link.label)}</a> — ${escapeHtml(link.description)}</li>`,
    )
    .join('\n')
  const heading =
    seo.routeName === 'home'
      ? `${homeIntro.title}${homeIntro.accent}`
      : seo.title.split('|')[0].trim()
  const items = entries
    .map((entry) => {
      const href = `/${seo.routeName}/${encodeURIComponent(entry.slug)}/`
      return `<li><a href="${href}">${escapeHtml(entry.name)}</a><p>${escapeHtml(entry.summary || '')}</p></li>`
    })
    .join('\n')
  const body = `<main class="seo-directory" style="max-width:820px;margin:0 auto;padding:48px 24px;line-height:1.8">
    <h1>${escapeHtml(heading)}</h1>
    <p>${escapeHtml(seo.description)}</p>
    ${seo.routeName === 'home' ? `<p>${escapeHtml(homeIntro.note)}</p>` : ''}
    ${items ? `<section><h2>${seo.routeName === 'tools' ? '在线工具' : '公开项目'}</h2><ul>${items}</ul></section>` : ''}
    <nav aria-label="站点入口"><h2>继续探索</h2><ul>${navigation}</ul></nav>
  </main>`
  const data = buildStructuredData(seo)
  if (entries.length) {
    const page = data['@graph'].find((node) => node['@type'] === 'WebPage')
    page['@type'] = 'CollectionPage'
    page.mainEntity = {
      '@type': 'ItemList',
      itemListElement: entries.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: entry.name,
        url: `${seo.canonical}${encodeURIComponent(entry.slug)}/`,
      })),
    }
  }
  return setAppContent(setJsonLd(updatePageHtml(template, seo), data), body)
}
