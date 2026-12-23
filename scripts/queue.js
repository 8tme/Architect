import { catalog, currentSlot, offset } from './catalog.js'
const posts = catalog()
const current = currentSlot()
console.log('北京时间当前期',current, '剩余库存',posts.filter(p => p.slot > current).length, '下一个空档',offset(posts[0].slot, 1))
for(const p of posts.slice(0, 24)) console.log(p.slot, p.category, p.title)
