// Draw a stack of axonometric plates with a shared 2:1 projection.
const blue = '#2457ec'
const line = '#507bf5'
const path = (d, fill='none', stroke='currentColor', width=1, attrs='') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`
const circle = (x,y,r,fill=blue,stroke='none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`
const group = (x,y,content,attrs='') => `<g transform="translate(${x} ${y})" ${attrs}>${content}</g>`
const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('')
const diamond = r => `M0 ${-r/2}l${r} ${r/2} -${r} ${r/2} -${r} ${-r/2}Z`
function plate(x,y,w,h,style='light',detail='') {
  const v = w/2
  const [top,left,right] = {
    light:['url(#ice)','#e2ecff','#aec8ff'],
    dark:['url(#azur)','#3467ff','#1740cf'],
    ghost:['#e5edff','#ccddff','#a8c1fc']
  }[style]
  return group(x,y,
    path(`M${-w} 0v${h}l${w} ${v}v${-h}Z`,left)+
    path(`M${w} 0v${h}l${-w} ${v}v${-h}Z`,right)+path(diamond(w),top)+detail)
}
const vents = w => repeat(12,i=>path(`M${w-12-i*3} ${11+i*1.5}v7`,'none',blue,1.45))+
  repeat(3,i=>circle(12-w+i*8,14+i*4,2,i===0?'#00bbec':blue))
const chip = (x,y) => group(x,y,
  path('M-30 7v10l30 15 30-15V7','#c8d9ff')+
  plate(0,0,30,10)+plate(0,-8,21,9,'dark')+path(diamond(13),'none','#a4caff'))
const circuit = (d,x,y,weight=1.4) => path(d,'none',line,weight)+circle(x,y,4,'white',line)+circle(x,y,1.8)
const dash='stroke-dasharray="4 5"'
export const blueprint = `<svg viewBox="0 0 620 370" xmlns="http://www.w3.org/2000/svg" fill="none" color="#3462dc" stroke-linejoin="round" stroke-linecap="round">
<defs>
  <linearGradient id="ice" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f9fcff"/><stop offset="1" stop-color="#d4e4ff"/></linearGradient>
  <linearGradient id="azur" x2=".25" y2="1"><stop stop-color="#779fff"/><stop offset="1" stop-color="#285aff"/></linearGradient>
  <pattern id="net" width="56" height="28" patternUnits="userSpaceOnUse"><path d="M0 0 56 28M0 28 56 0" stroke="#92b5ff" stroke-width=".6" opacity=".58"/></pattern>
  <linearGradient id="edge"><stop/><stop offset=".26" stop-color="white"/><stop offset=".9" stop-color="white"/><stop offset="1"/></linearGradient>
  <mask id="fade"><path fill="url(#edge)" d="M0 0h620v370H0z"/></mask>
  <filter id="shadow" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<g mask="url(#fade)"><path d="M0 0h620v370H0z" fill="url(#net)"/>
${path('M80 70 550 305M126 358 610 116M28 210 465 -8M90 130 556 363M126 257 504 68M60 330 398 161','none','#87aafa',.95,dash)}
${circuit('M306 230 198 284 133 251 43 296',43,296)}
${circuit('M250 220 181 254 105 216 60 239',60,239)}
${circuit('M303 226 389 269 430 249 543 306',543,306)}
${circuit('M406 215 508 266 589 225',589,225)}
${circuit('M401 194 513 138 556 159 616 129',556,159)}
${circuit('M360 141 452 95 417 77 512 30',512,30)}
${circuit('M271 158 148 96 77 131',77,131)}
${circuit('M175 196 116 166 159 144 73 101',73,101)}
${circuit('M248 271 147 322 189 343',189,343)}
${path('M284 296 239 319 348 374M470 191 552 232 606 205M361 293 401 313 335 346','none','#6996ff',1.2)}
</g>
${[[100,180],[201,50],[542,93],[459,314],[374,36],[93,286],[577,265],[237,329]].map(([x,y])=>group(x,y,path('M-4 0h8M0 -4v8','none',line,1.25))).join('')}
${chip(149,99)}
${group(479,101,plate(0,3,35,9)+plate(0,-9,35,9)+plate(0,-21,35,9,'dark')+path(diamond(19),'none','#c1deff'))}
${group(309,256,path(diamond(143),'#5c8efa','none',0,'filter="url(#shadow)" opacity=".31"'))}
${group(309,0,
  path('M-116 107V250M116 107V250M0 35V195','none',line,1.15,dash)+
  plate(0,226,119,24,'light',vents(119))+
  plate(0,214,119,10,'dark')+
  plate(0,190,119,23,'light',vents(119))+
  group(0,188,path(diamond(103),'#94b9ff','none',0,'opacity=".65"'))+
  plate(0,153,116,17,'dark',repeat(3,i=>circle(-98+7*i,17+i*3.5,1.7,'white')))+
  group(0,153,path(diamond(100),'none','#afceff')+path(diamond(78),'none','#8aaeff'))+
  path('M-94 94v59M94 94v59M0 148v57','none',blue,1.2,dash)+
  plate(0,98,116,22,'light',vents(116))+
  group(0,98,path(diamond(104),'none','#aac4ff')+
  '<g transform="matrix(1 .5 -1 .5 0 0)">'+path('M-17 -18 -36 0 -17 18M17 -18 36 0 17 18M8 -27 -8 27','none',blue,8)+'</g>')+
  path('M-116 98V63M116 98V63M0 40V19','none',line,.9,dash)+
  circle(-116,63,2.5,'white',line)+circle(116,63,2.5,'white',line)+circle(0,19,2.5,'white',line)
)}
${group(121,215,plate(0,6,43,11)+plate(0,-7,35,12,'dark')+plate(0,-31,35,24,'light',repeat(4,i=>path(`M${8+i*5} ${20-2.5*i}v9`,'none',line,2)))+group(0,-31,path(diamond(19),'#c9dcff','none')))}
${group(491,235,plate(0,0,46,9)+plate(0,-11,35,11,'dark')+repeat(3,i=>group(0,-20-i*14,path('M-27 0v12a27 13 0 0 0 54 0V0','#dce9ff')+'<ellipse rx="27" ry="13" fill="url(#ice)" stroke="currentColor"/>'+circle(-14,18,1.6))))}
${chip(334,319)}
${plate(208,297,12,12,'dark')}${plate(548,188,11,11,'dark')}${plate(179,157,9,10,'dark')}
</svg>`

// Small diagrams are individually coloured by topic.
export function thumbnail(category) {
 const styles = {
   '架构设计':['#7051ce','#f2efff','#c1afff','blocks'],
   '性能优化':['#09816a','#e6f9f3','#75dec2','speed'],
   '工程化':['#cb6819','#fff3e5','#ffc584','package'],
   '数据与状态':['#157aaa','#e6f6fd','#84dafa','data'],
   '稳定性':['#c0507d','#fff0f5','#ffb3ca','chart']
 }
 const [ink,bg,shade,type] = styles[category] || ['#3567dc','#eaf1ff','#99bcff','layers']
 const tile = (x,y,w,h,fill='#fff') => group(x,y,path(`M-${w} 0v${h}l${w} ${w/2} ${w} ${-w/2}v-${h}`,shade)+path(`M0 ${w/2}v${h}`)+path(diamond(w),fill))
 const art = {
   blocks:tile(0,-11,13,12)+tile(-16,-2,13,12)+tile(16,-2,13,12)+tile(0,7,13,12,shade),
   package:path('M0-21 23-9V13L0 25 -23 13V-9Z',shade)+path('M-23-9 0 3 23-9 0-21Z','white')+path('M0 3V25M-14-14 9-2V8L15 5V-5L-8-17Z','white')+path('M-17 9l7 4M-17 5l4 2'),
   speed:path('M-22 13A25 25 0 1 1 22 13L14 9A16 16 0 1 0-14 9Z',shade)+path('M-25 0h8M-18-17l6 6M0-25v8M18-17l-6 6')+path('M-3 0 14-10 3 5Z',ink)+circle(0,3,4,'white',ink)+path('M-9 17H9'),
   data:repeat(3,i=>group(0,4-i*12,path('M-19 0v11a19 8 0 0 0 38 0V0',shade)+'<ellipse ry="8" rx="19" stroke="currentColor" fill="white"/>'+circle(-10,11,1,ink))),
   chart:path('M-24-16h48v33h-48z',shade)+path('M-20-20h48v33h-48z','white')+path('M-15-2h8l5-9 7 18 6-12 4 3h8','none',ink,2),
   layers:tile(0,6,22,6)+tile(0,-5,22,6)+tile(0,-16,22,6)
 }[type]
 return `<svg class="thumb" aria-hidden="true" viewBox="0 0 98 74" style="background:${bg};color:${ink}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${group(49,37,art)}</svg>`
}
