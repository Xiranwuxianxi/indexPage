/* global AbortSignal: readonly */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { siteBaseUrl } from '../src/config/seo.js'

const key = '8e467721b93e46c49d8c73b546f92b8e'
const keyLocation = `${siteBaseUrl}/${key}.txt`
const mainSitemap = await readFile(
  fileURLToPath(new URL('../dist/sitemap.xml', import.meta.url)),
  'utf8',
)
const blogResponse = await fetch(`${siteBaseUrl}/myblogs/sitemap.xml`, {
  signal: AbortSignal.timeout(15000),
})
if (!blogResponse.ok) throw new Error(`Blog sitemap HTTP ${blogResponse.status}`)
const sitemap = `${mainSitemap}\n${await blogResponse.text()}`
const urlList = [
  ...new Set(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replaceAll('&amp;', '&')),
  ),
].filter((value) => new URL(value).origin === siteBaseUrl)

if (!urlList.length) throw new Error('No public sitemap URLs to submit')
const proof = await fetch(keyLocation, { signal: AbortSignal.timeout(15000) })
if (!proof.ok || (await proof.text()).trim() !== key) {
  throw new Error('Deploy the IndexNow proof file before submitting URLs')
}
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(siteBaseUrl).host, key, keyLocation, urlList }),
  signal: AbortSignal.timeout(30000),
})
if (![200, 202].includes(response.status)) {
  throw new Error(`IndexNow HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`)
}
console.log(
  `IndexNow accepted ${urlList.length} URLs (HTTP ${response.status}); indexing is determined by each search engine.`,
)
