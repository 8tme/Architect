import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { catalog, published } from './catalog.js'
const base = process.argv[2] ?? 'http://localhost:5173/'
const browser = await chromium.launch({ channel:'chrome' })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  const current = published(catalog())
  for(const width of [1366, 1024, 768, 390, 320]) {
    await page.setViewportSize({width,height:850})
    await page.goto(base)
    assert.equal(await page.locator('h1').textContent(),current[0].title)
    assert(await page.evaluate(()=> document.documentElement.scrollWidth === innerWidth))
    assert(await page.locator('.diagram').evaluate(img=>img.naturalWidth>0))
  }
  await page.click('.hero .save')
  await page.click('a[href="./saved.html"]')
  assert.equal(await page.locator('article:visible').count(),1)
  await page.click('article:visible .save')
  await page.waitForSelector('#empty')
  await page.click('nav a[href="./library.html"]')
  await page.selectOption('select','性能优化')
  assert.equal(await page.locator('article:visible').count(),Math.min(current.filter(p=>p.category==='性能优化').length,10))
  await page.click('[data-view="grid"]')
  await page.waitForSelector('.grid article:visible')
  await page.click('#theme')
  await page.click('#search')
  await page.fill('input','秒杀')
  await page.click('#matches a')
  await page.waitForSelector('.prose blockquote')
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  for(const p of current) {
    const res=await page.goto(base+p.slug+'.html')
    assert.equal(res.status(),200)
    assert.equal(await page.locator('h1').textContent(),p.title)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  }
  const index=await (await page.request.get(base+'search.json')).json()
  assert.deepEqual(index.map(x=>x.slug),current.map(x=>x.slug))
  assert.deepEqual(errors,[])
  console.log('通过',base,current.length,'道题，响应式布局、收藏、筛选、视图、主题、搜索、详情和排期')
} finally {await browser.close()}
