import { setTimeout as delay } from 'node:timers/promises'

const asset = process.argv[2]
const homepage = new URL('https://xiranya.cn/')
if (process.env.GITHUB_SHA) homepage.searchParams.set('release', process.env.GITHUB_SHA)

async function fetchPage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
  if (!response.ok) throw new Error(url.pathname + ' returned HTTP ' + response.status)
  return response
}

async function verify() {
  const page = await fetchPage(homepage)
  if (!(await page.text()).includes(asset)) throw new Error('Homepage is serving a different release')
  const bundle = await fetchPage(new URL(asset, homepage))
  if (!bundle.headers.get('content-type')?.includes('javascript')) {
    throw new Error('Homepage resource is not JavaScript')
  }
  await bundle.body?.cancel()
}

for (let attempt = 1; attempt <= 8; attempt++) {
  try {
    await verify()
    console.log('Verified public homepage and its JavaScript bundle')
    break
  } catch (error) {
    console.error('Homepage check ' + attempt + ': ' + error.message)
    if (attempt === 8) process.exitCode = 1
    else await delay(3000)
  }
}
