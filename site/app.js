const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const root = document.documentElement
let timer
function notify(message) {
  $('#toast').textContent = message
  clearTimeout(timer)
  timer = setTimeout(()=> $('#toast').textContent = '', 1700)
}
function get(key, defaultValue) {
  try { return localStorage.getItem('architect-'+key) || defaultValue }
  catch {return defaultValue}
}
function set(key,value) {
  try {localStorage.setItem('architect-'+key,value)}
  catch {notify('浏览器无法保存此设置')}
}
$('#theme').onclick = () => {
  const theme = root.dataset.theme === 'dark' ? 'light':'dark'
  root.dataset.theme = theme
  try {localStorage.setItem('theme', theme)} catch {}
}

let saved = new Set()
let limit = 10
const rows = all('#questions article')
function filter() {
  if (!$('#questions')) return
  const category = $('select').value
  let count = 0
  for (const row of rows) {
    const match = (!category || row.dataset.category===category) &&
      (document.body.dataset.page!=='./saved.html' || saved.has(row.dataset.id))
    row.hidden = !match || ++count>limit
  }
  $('#more').hidden = count <= limit
  $('#empty').hidden = count > 0
}
function update() {
  for(const btn of all('[data-save]')) {
    const active = saved.has(btn.dataset.save)
    btn.setAttribute('aria-pressed',active)
    btn.setAttribute('aria-label',active?'取消收藏':'收藏')
    if(btn.lastElementChild.tagName==='SPAN') btn.lastElementChild.textContent=active?'已收藏':'收藏'
  }
  filter()
}
function sync() {
  try {saved = new Set(JSON.parse(get('saved','[]')))} catch {}
  update()
}
for(const btn of all('[data-save]')) btn.onclick = () => {
  const id=btn.dataset.save
  if (saved.delete(id)) notify('已取消收藏')
  else { saved.add(id); notify('已加入我的收藏') }
  set('saved',JSON.stringify([...saved]))
  update()
}
sync()
window.addEventListener('pageshow',sync)
window.addEventListener('storage',sync)
if ($('#questions')) {
  const view = value => {
    $('#questions').className=value
    for(const btn of all('[data-view]')) btn.setAttribute('aria-pressed',btn.dataset.view===value)
  }
  view(get('view','list'))
  for (const btn of all('[data-view]')) btn.onclick = () => {
    set('view',btn.dataset.view)
    view(btn.dataset.view)
  }
  $('select').onchange=()=>{limit=10; filter()}
  $('#more').onclick=()=>{limit+=10; filter()}
}
const dialog=$('dialog')
const input=$('input')
let index
function search() {
  const query=input.value.trim().toLowerCase().split(/\s+/)
  const matches=[]
  for (const item of index) {
    const title=[item.title,item.category,...item.tags,item.focus,item.series,item.featured?'精选':'',item.featuredReason].join(' ').toLowerCase()
    const missing=query.filter(q=>!title.includes(q))
    if (!missing.length) { matches.push({item,rank:0}); continue }
    const parts=item.sections ?? []
    const rank=part=>missing.reduce((sum,q)=>sum+
      (part.label.toLowerCase().includes(q)?3:part.text.toLowerCase().includes(q)?1:0),0)
    if (!missing.every(q=>parts.some(p=>(p.label+' '+p.text).toLowerCase().includes(q)))) continue
    const part=parts.reduce((a,b)=>rank(a)>=rank(b)?a:b)
    matches.push({item,part,rank:1/rank(part)})
  }
  matches.sort((a,b)=>a.rank-b.rank)
  const results=$('#matches')
  results.replaceChildren()
  if (!matches.length) results.textContent='没有找到相关题目，试试其他关键词。'
  for (const {item,part} of matches) {
    const a=document.createElement('a')
    a.href='./'+item.slug+'.html'+(part?'#'+part.id:'')
    a.textContent=item.title
    const small=document.createElement('small')
    small.textContent=part?.label || item.focus
    a.append(small)
    a.onclick=()=>dialog.close()
    results.append(a)
  }
}
$('#search').onclick=async()=>{
  dialog.showModal()
  input.select()
  try {
    index ??= await (await fetch('./search.json')).json()
    search()
  } catch {$('#matches').textContent='题库加载失败，请检查网络后重试。'}
}
input.oninput=()=>index && search()
$('form').onsubmit=e=>{ e.preventDefault(); $('#matches a')?.click() }
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog) dialog.close()}
document.addEventListener('keydown',e=>{
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='k'){
    e.preventDefault()
    $('#search').click()
  }
})

const followups=all('.follow')
if (followups.length) {
  const toggle=$('#toggle')
  function syncToggle(){
    toggle.textContent=followups.every(d=>d.open)?'收起全部答案':'展开全部答案'
  }
  toggle.onclick=()=>{
    const open=!followups.every(d=>d.open)
    followups.forEach(d=>d.open=open)
  }
  followups.forEach(d=>d.ontoggle=syncToggle)
  function reveal(){
    const selected=followups.find(d=>'#'+d.id===location.hash)
    if(selected) {
      selected.open=true
      selected.scrollIntoView()
    }
  }
  window.addEventListener('hashchange',reveal)
  reveal()
}
