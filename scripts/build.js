import { readFileSync, writeFileSync, cpSync, rmSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import octicons from '@primer/octicons'
import { blueprint, thumbnail } from './illustrations.js'
import { catalog, currentSlot, published, shelfPicks } from './catalog.js'

const md = new MarkdownIt()
const esc = md.utils.escapeHtml
const posts = published(catalog())
if (!posts.length) throw Error('没有到期题目')
if (process.env.GITHUB_EVENT_NAME === 'schedule' && posts[0].slot !== currentSlot()) throw Error('缺少当期题目，请补稿')
rmSync('dist',{force:true, recursive:true})
cpSync('site','dist',{recursive:true})
const write = (file,data) => writeFileSync('dist/'+file,data)
write('blueprint.svg',blueprint)
write('licenses.txt', ['lucide-static','@primer/octicons'].map(pkg=>readFileSync('node_modules/'+pkg+'/LICENSE','utf8')).join('\n'))
const icons = JSON.parse(readFileSync('node_modules/lucide-static/icon-nodes.json'))
function icon(name) {
  const path = name==='github' ? octicons['mark-github'].heights[24].path : icons[name].map(([tag,attrs]) =>
    '<'+tag+' '+Object.entries(attrs).map(([key,val])=>key+'="'+val+'"').join(' ')+'/>').join('')
  return `<svg aria-hidden="true" class="icon ${name}" viewBox="0 0 24 24">${path}</svg>`
}
const isAM = p => p.slot.endsWith('08')
const issue = p => isAM(p)?'晨题':'晚题'
const day = p => p.slot.slice(0,10).replaceAll('-','.')
const marks = (p,label=false) => `<button class="save ${label?'btn':''}" aria-label="收藏" aria-pressed="false" data-save="${p.slug}">${icon('bookmark')}${label?'<span>收藏</span>':''}</button>`
const meta = (p, showBadge=true) => `<div class="meta">${showBadge && p.featured ? `<span class="badge-pick">${icon('award')}精选</span>` : ''}${[p.category,...p.tags].map(x=>'<span>'+esc(x)+'</span>').join('')}<small>${icon('clock')}${p.minutes} 分钟阅读</small></div>`
const link = p => './'+p.slug+'.html'
const search = []
const brand = '<a class="brand" href="./"><img src="./logo.svg" alt="" width="35" height="35">Architect</a>'
const aiPosts = posts.filter(p=>p.series==='AI')
const featuredPosts = posts.filter(p=>p.featured)
const homePicks = shelfPicks(posts.slice(1), 6)
const pages = [
  ['./','每日一题',posts.slice(1)],
  ['./featured.html','精选',featuredPosts],
  ['./library.html','全部题库',posts],
  ['./ai.html','AI 专题',aiPosts],
  ['./saved.html','我的收藏',posts]
]
function shell(title,content,page='') {
 return `<!DOCTYPE html><html lang="zh-CN"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Architect 前端架构师面试题</title>
<meta name="description" content="前端架构师场景面试题，每日早晚更新。围绕架构设计、性能优化与工程化，拆解业务约束、技术选型和上线方案。">
<link rel="icon" href="./logo.svg">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||'light'}catch{}</script>
<link rel="stylesheet" href="./style.css"><script src="./app.js" defer></script></head>
<body data-page="${page}">
<header><div class="wrap bar">${brand}<nav>${pages.map(([url,label])=>`<a href="${url}" ${page===url?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<div class="tools"><button id="search" aria-label="搜索题目">${icon('search')}<span>搜索题目</span><kbd>⌘ K</kbd></button>
<button id="theme" aria-label="切换深浅色主题">${icon('moon')}${icon('sun')}</button>
<a href="https://github.com/8tme/Architect" aria-label="GitHub 仓库" target="_blank" rel="noopener">${icon('github')}</a></div></div></header>
<main class="wrap">${content}</main>
<footer class="wrap"><span>Architect · 前端架构师面试题</span>北京时间 08:00 / 20:00 更新</footer>
<dialog aria-label="搜索题目"><form method="dialog">${icon('search')}<input autocomplete="off" type="search" aria-label="关键词" placeholder="搜索题目、考点、正文或追问" autofocus><button type="button" id="close" aria-label="关闭">${icon('x')}</button></form><div id="matches"></div></dialog>
<div role="status" id="toast"></div></body></html>`
}
function hero(p) {
 const label = p.slot===currentSlot() ? '今日'+issue(p) : '最新'+issue(p)
 const title = p.split ? esc(p.title.slice(0,p.split))+'<wbr><br>'+esc(p.title.slice(p.split)) : esc(p.title)
 return `<section class="hero"><img class="diagram" alt="" src="./blueprint.svg"><div class="copy">
 <div class="date"><strong>${icon(isAM(p)?'sun':'moon')}${label}</strong><i></i>${day(p)}</div>
 <h1><a href="${link(p)}">${title}</a></h1>${meta(p)}
 <div class="actions"><a class="btn primary" href="${link(p)}">查看解析 ${icon('arrow-right')}</a>${marks(p,true)}</div>
 </div></section>`
}
function pickCard(p) {
 return `<div class="pick-card" data-id="${p.slug}">
 <div class="pick-top"><span class="pick-badge">${icon('award')}精选</span><span class="pick-cat">${esc(p.category)}</span>${p.series==='AI'?'<span class="pick-ai">AI</span>':''}${marks(p)}</div>
 <h3><a href="${link(p)}">${esc(p.title)}</a></h3>
 <p class="pick-reason">${esc(p.featuredReason || p.focus)}</p>
 <div class="pick-foot"><div class="pick-tags">${p.tags.map(t=>'<span>'+esc(t)+'</span>').join('')}</div><small>${icon('clock')}${p.minutes} 分钟</small></div>
 </div>`
}
function featuredShelf(items, total) {
 if (!items.length) return ''
 return `<section class="featured-shelf" aria-labelledby="featured-heading">
 <div class="shelf-head"><div><h2 id="featured-heading">${icon('award')}高阶精选</h2>
 <p class="shelf-sub">更高一个档次的架构深水区：聚焦跨层一致性、运行时边界与平台级演进决策</p></div>
 <a class="shelf-all" href="./featured.html">全部 ${total} 道精选 ${icon('arrow-right')}</a></div>
 <div class="pick-grid">${items.map(pickCard).join('')}</div></section>`
}
function row(p, showNote=false) {
 const note = showNote && p.featuredReason ? `<p class="pick-note">${esc(p.featuredReason)}</p>` : ''
 return `<article data-category="${esc(p.category)}" data-id="${p.slug}">${thumbnail(p.category)}
 <div class="info"><h3><a href="${link(p)}">${esc(p.title)}</a></h3>${note}${meta(p, !showNote)}</div>
 <time class="${isAM(p)?'am':'pm'}" datetime="${p.slot.slice(0,10)}T${p.slot.slice(-2)}:00:00+08:00">${icon(isAM(p)?'sun':'moon')}${p.backfill?'补录 ':''}${day(p)}</time>${marks(p)}</article>`
}
for(const [url,title,items] of pages) {
 const home = url === './'
 const ai = url === './ai.html'
 const feat = url === './featured.html'
 const categories = [...new Set(items.map(p=>p.category))]
 const totalFollowups = items.reduce((n,p)=>n+p.questions.length,0)
 const intro = ai
   ? `<p class="series-info">共 ${items.length} 道场景题，${totalFollowups} 道追问。可按技术方向筛选，或从题目里的「练习追问」开始自测。</p>`
   : feat
     ? `<p class="series-info">共 ${items.length} 道高阶精选场景题，${totalFollowups} 道追问。聚焦跨层一致性、浏览器内核与安全边界、多智能体与大规模平台演进，适合冲击高级与首席前端架构师时重点精读。</p>`
     : ''
 write(home?'index.html':url.slice(2),shell(feat?'高阶精选':title,`
 ${home?hero(posts[0])+featuredShelf(homePicks,featuredPosts.length):''}
 <section class="archive"><div class="toolbar"><h2>${home?'往期题目':feat?'高阶精选':title}</h2>
 <label>${icon('sliders-horizontal')}<select aria-label="题目方向"><option value="">全部方向</option>${categories.map(c=>'<option>'+esc(c)+'</option>').join('')}</select>${icon('chevron-down')}</label>
 <div class="views"><button data-view="list" aria-label="列表视图">${icon('list')}</button><button data-view="grid" aria-label="网格视图">${icon('layout-grid')}</button></div>
 </div>
 ${intro}
 <div id="questions">${items.map(p=>row(p, feat)).join('')}</div>
 <p id="empty" hidden>${url==='./saved.html'?'这里还没有收藏，收藏的题目会保存在当前浏览器。':'暂无符合条件的题目。'} <a href="./library.html">浏览全部题库</a></p>
 <button class="btn" id="more" hidden>加载更多 ${icon('chevron-down')}</button>
 </section>`,url))
}
for(const [i,p] of posts.entries()){
 const sections=p.body.split(/^## /m).map((block,i)=>{
   const [label,...lines]=block.trim().split('\n')
   return {id:i?'part-'+i:'prompt',label:i?label:'题干',text:i?lines.join(' '):block}
 })
 const {slug,title,category,tags,focus,series,featured,featuredReason}=p
 const practice=p.questions.map(({question,answer},n)=>{
   const id='follow-'+(n+1)
   sections.push({id,label:question,text:answer})
   return `<details class="follow" id="${id}"><summary><small>${n===p.questions.length-1?'迁移':'追问 '+(n+1)}</small>${esc(question)}${icon('chevron-down')}</summary><p>${md.renderInline(answer)}</p></details>`
 }).join('')
 search.push({slug,title,category,tags,focus,series,featured:Boolean(featured),featuredReason:featuredReason||'',sections})
 const headings=[]
 const html=md.render(p.body).replace(/<h2>(.*?)<\/h2>/g,(_,t)=>{
   headings.push(t)
   return `<h2 id="part-${headings.length}">${t}</h2>`
 })
 headings.push('面试追问')
 const outline=headings.map((t,i)=>`<a href="#part-${i+1}">${t}</a>`).join('')
 const ref=p.reference
 const source=ref?`<p><a href="${esc(ref.url)}">公开面经</a>中涉及${esc(ref.point)}。面经来自社区分享，具体场景、解答和追问由本站编写。</p>`:''
 const ai = series === 'AI'
 const featOnly = !ai && Boolean(featured)
 const related = ai ? aiPosts : featOnly ? featuredPosts : posts
 const pos = ai ? aiPosts.indexOf(p) : featOnly ? featuredPosts.indexOf(p) : i
 const backHref = ai ? './ai.html' : featOnly ? './featured.html' : './library.html'
 const backLabel = ai ? 'AI 专题' : featOnly ? '高阶精选' : '全部题库'
 const neighbor=(other,dir)=>other?`<a href="${link(other)}"><small>${dir}一题</small>${esc(other.title)}</a>`:'<span></span>'
 const pickTag = featured ? `<i></i><a class="date-pick" href="./featured.html">${icon('award')}高阶精选</a>` : ''
 const pickCallout = featured && featuredReason ? `<p class="pick-callout"><b>精选理由</b>${esc(featuredReason)}</p>` : ''
 write(p.slug+'.html',shell(p.title,`
 <a class="back" href="${backHref}">${icon('chevron-left')} ${backLabel}</a>
 <div class="reader"><div><div class="date"><strong>${issue(p)}</strong><i></i>${p.backfill?'补录 · ':''}${day(p)}<i></i>模拟场景${pickTag}</div>
 <h1>${esc(p.title)}</h1>${meta(p, false)}<p class="focus"><b>核心考点</b>${esc(focus)} <a href="#part-${headings.length}">练习追问（${p.questions.length}）</a></p>${pickCallout}
 <details class="outline"><summary>解析目录</summary>${outline}</details>
 <div id="prompt" class="prose">${html}
 <div class="practice"><h2 id="part-${headings.length}">面试追问</h2><button id="toggle">展开全部答案</button></div>
 ${practice}<div class="refs">${source}${md.render(p.sources)}</div></div>
 <div class="actions">${marks(p,true)}<a class="btn" href="#">回到顶部 ${icon('arrow-up')}</a></div>
 <div class="neighbors">${neighbor(related[pos+1],'上')}${neighbor(related[pos-1],'下')}</div></div>
 <aside><b>解析目录</b>${outline}${marks(p,true)}</aside></div>`))
}
write('search.json', JSON.stringify(search))
console.log('已构建',posts.length,'题（精选',featuredPosts.length,'题），最新一期',posts[0].slot)
