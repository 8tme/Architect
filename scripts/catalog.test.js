import { test } from 'node:test'
import assert from 'node:assert/strict'
import { currentSlot, published, offset } from './catalog.js'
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
