import { test } from 'node:test'
import assert from 'node:assert/strict'
import { currentSlot, published, offset, isAISlot, shelfPicks } from './catalog.js'
test('AI 专题每三期一篇，早晚交替且跨年不断档', () => {
  assert.equal(isAISlot('2026-12-26-20'),false)
  const slots = Array.from({length:13},(_,i)=>offset('2026-12-27-08',i))
  assert.deepEqual(slots.filter(isAISlot), [
    '2026-12-27-08','2026-12-28-20','2026-12-30-08','2026-12-31-20','2027-01-02-08'
  ])
})
test('北京时间早晚边界与跨年', () => {
  for (const [t,slot] of [
    ['2026-12-31T23:59:59Z','2026-12-31-20'],
    ['2027-01-01T00:00:00Z','2027-01-01-08'],
    ['2027-01-01T11:59:59Z','2027-01-01-08'],
    ['2027-01-01T12:00:00Z','2027-01-01-20']
  ]) assert.equal(currentSlot(Date.parse(t)),slot)
  assert.equal(offset('2026-12-31-20', 1),'2027-01-01-08')
})
test('重复构建只包含到期题目', () => {
  const posts = ['08','20'].map(n => ({slot:'2026-12-23-'+n}))
  const now = Date.parse('2026-12-23T11:00Z')
  assert.deepEqual(published(posts, now), [posts[0]])
  assert.deepEqual(published(posts, now), published(posts, now))
  assert.deepEqual(published(posts, now+3600000), posts)
})
test('首页精选栏优先覆盖不同技术方向再补足剩余名额', () => {
  const sample = [
    {slug:'a', category:'架构设计', featured:true},
    {slug:'b', category:'架构设计', featured:true},
    {slug:'c', category:'性能优化', featured:false},
    {slug:'d', category:'性能优化', featured:true},
    {slug:'e', category:'工程化', featured:true},
    {slug:'f', category:'稳定性', featured:true},
    {slug:'g', category:'数据与状态', featured:true}
  ]
  assert.deepEqual(shelfPicks(sample, 6).map(p=>p.slug), ['a','d','e','f','g','b'])
})
