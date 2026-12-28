import { readFileSync, readdirSync } from 'node:fs'

// Asia/Shanghai is UTC+8. Slot boundaries are independent of the runner's timezone.
const hour = 3_600_000
export const slotTime = slot => Date.parse(`${slot.slice(0, 10)}T${slot.slice(11)}:00:00+08:00`)
export function currentSlot(time = Date.now()) {
  const day = new Date(time).toISOString()
  return day.slice(0, 10) + (day.slice(11, 13) < '12' ? '-08' : '-20')
}
export const offset = (slot, n) => currentSlot(slotTime(slot) + n * 12 * hour)

export function isAISlot(slot) {
  const gap = slotTime(slot) - slotTime('2026-12-27-08')
  return gap >= 0 && gap % (36 * hour) === 0
}
export function catalog() {
  const seen = new Set(['index','saved','library','ai','featured'])
  const posts = readdirSync('content').filter(name => name.endsWith('.md')).sort().map((name, i) => {
    const slot = name.slice(0,-3)
    const [header, ...rest] = readFileSync('content/' + name,'utf8').split('\n')
    const meta = JSON.parse(header)
    const {title, slug, tags, category} = meta
    const body = rest.join('\n').trim()
    const assert = (valid, reason) => { if (!valid) throw Error(name + ' ' + reason) }
    assert(/^\d{4}-\d\d-\d\d-(08|20)$/.test(slot) && currentSlot(slotTime(slot)) === slot, '日期或时段错误')
    const validText = value => typeof value === 'string' && value.trim().length > 0
    assert(validText(slug) && /^[a-z][a-z0-9-]+$/.test(slug), '无效 slug')
    assert(Array.isArray(tags) && tags.length===2 && [title,category,...tags].every(validText), '元信息错误')
    for(const key of [slug, title.replace(/[\s\p{P}]/gu,'').toLowerCase()]) {
      assert(!seen.has(key), '重复题目 ' + key)
      seen.add(key)
    }
    const chars = body.replace(/\s|https?:\S+/g,'').length
    assert(validText(meta.focus), '缺少核心考点')
    assert(meta.series === undefined || meta.series === 'AI', '未知专题')
    assert(meta.featured === undefined || typeof meta.featured === 'boolean', '精选标记必须为布尔值')
    assert(meta.featuredReason === undefined || validText(meta.featuredReason), '精选理由不能为空')
    if (meta.reference) assert(validText(meta.reference.point) && /^https:\/\//.test(meta.reference.url), '面经参考缺少考点或链接')
    const [analysis, practice] = body.split(/^## 面试追问\s*$/m)
    assert(chars >= 1100 && /^## .*落地/m.test(analysis) && practice && /\]\(https:\/\//.test(practice), '请补足解析、落地方案、追问与参考资料')
    const blocks = practice.trim().split(/\n\s*\n/)
    const sources = blocks.pop()
    assert(/\]\(https:\/\//.test(sources), '请将参考链接单列在最后一段')
    const questions = blocks.map(block => {
      const match = block.match(/^\*\*(.+？)\*\*\s+(.+)$/)
      assert(match && match[2].length > 30, '追问格式或解析不完整')
      return {question:match[1], answer:match[2]}
    })
    assert(new Set(questions.map(q=>q.question)).size >= 4, '需要四道不同的追问，最后一道为场景迁移')
    return {...meta, slot, body:analysis.trim(), questions, sources, number: i+1, minutes: Math.ceil(chars/245)}
  })
  for (let i = 1; i < posts.length; i++) {
    if(offset(posts[i-1].slot, 1) !== posts[i].slot) throw Error('排期缺失 ' + offset(posts[i-1].slot, 1))
  }
  return posts.reverse()
}
export const published = (posts, now = Date.now()) => posts.filter(p => p.slot <= currentSlot(now))
export function shelfPicks(posts, max = 6) {
  const featured = posts.filter(p => p.featured)
  const picked = []
  const used = new Set()
  const seenCat = new Set()
  for (const p of featured) {
    if (picked.length >= max) break
    if (!seenCat.has(p.category)) {
      seenCat.add(p.category)
      used.add(p.slug)
      picked.push(p)
    }
  }
  for (const p of featured) {
    if (picked.length >= max) break
    if (!used.has(p.slug)) picked.push(p)
  }
  return picked
}
