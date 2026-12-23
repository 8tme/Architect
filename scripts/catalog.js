import { readFileSync, readdirSync } from 'node:fs'

// Asia/Shanghai is UTC+8. Slot boundaries are independent of the runner's timezone.
const hour = 3_600_000
export const slotTime = slot => Date.parse(`${slot.slice(0, 10)}T${slot.slice(11)}:00:00+08:00`)
export function currentSlot(time = Date.now()) {
  const day = new Date(time).toISOString()
  return day.slice(0, 10) + (day.slice(11, 13) < '12' ? '-08' : '-20')
}
export const offset = (slot, n) => currentSlot(slotTime(slot) + n * 12 * hour)

export function catalog() {
  const seen = new Set(['index','saved','library'])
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
    assert(chars >= 750 && /^## .*落地/m.test(body) && /^## .*追问/m.test(body) && /\]\(https:\/\//.test(body), '请补足解析、落地方案、追问与参考资料')
    return {...meta, slot, body, number: i+1, minutes: Math.ceil(chars/245)}
  })
  for (let i = 1; i < posts.length; i++) {
    if(offset(posts[i-1].slot, 1) !== posts[i].slot) throw Error('排期缺失 ' + offset(posts[i-1].slot, 1))
  }
  return posts.reverse()
}
export const published = (posts, now = Date.now()) => posts.filter(p => p.slot <= currentSlot(now))
