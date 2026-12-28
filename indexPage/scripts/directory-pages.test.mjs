import assert from 'node:assert/strict'
import test from 'node:test'
import { buildDirectoryPage } from './directory-pages.mjs'
import { buildToolPage } from './content-pages.mjs'
import { routeSeoMap } from '../src/config/seo.js'

const template =
  '<html><head><title>Site</title><meta name="robots" content=""><link rel="canonical" href="https://xiranya.cn/"><script id="site-jsonld" type="application/ld+json">{}</script></head><body><div id="app"><!--app-html--><!--/app-html--></div></body></html>'

test('directory HTML exposes public links and escapes API content without JavaScript', () => {
  const html = buildDirectoryPage(template, routeSeoMap.tools, [
    { slug: 'nginx-generator', name: 'Nginx <script>bad()</script>', summary: 'A & B' },
  ])
  assert.match(html, /href="\/tools\/nginx-generator\/"/)
  assert.match(html, /Nginx &lt;script&gt;bad\(\)&lt;\/script&gt;/)
  assert.match(html, /A &amp; B/)
  assert.match(html, /href="https:\/\/xiranya.cn\/myblogs\/"/)
})

test('detail prerender replaces nested directory content without leaving homepage markup', () => {
  const home = buildDirectoryPage(template, routeSeoMap.home)
  const detail = buildToolPage(home, {
    slug: 'jwt-parser',
    name: 'JWT parser',
    summary: 'Decode a JWT',
  })
  assert.match(detail, /<h1>JWT parser<\/h1>/)
  assert.doesNotMatch(detail, /seo-directory|让想法落地/)
  assert.equal((detail.match(/<main[ >]/g) || []).length, 1)
  assert.equal((detail.match(/<!--app-html-->/g) || []).length, 1)
})
