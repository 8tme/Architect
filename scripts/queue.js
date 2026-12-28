import { catalog, currentSlot, offset, isAISlot } from './catalog.js'
const posts = catalog()
const current = currentSlot()
const featuredCount = posts.filter(p => p.featured).length
console.log('北京时间当前期',current, '剩余库存',posts.filter(p => p.slot > current).length, '总题数',posts.length, '精选数',featuredCount, '下一个空档',offset(posts[0].slot, 1))
for (let n=1; n<=4; n++) {
  const slot = offset(posts[0].slot,n)
  console.log(slot, isAISlot(slot) ? 'AI 专题' : '常规前端架构题')
}
for(const p of posts.slice(0, 24)) console.log(p.slot, p.category, p.series ?? '-', p.featured ? '精选' : '-', p.title)
