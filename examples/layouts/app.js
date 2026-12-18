'use strict'
// 每一项依次描述名称、任务组、默认导航、选择理由、窄屏处理、练习、观察点。
const pages = [
  ['展示长页',1,'top','先让访客了解内容，再给出一个明确入口。','海报按比例收小，时间、地点和操作单独保留。','切换四种开场，再展开日程。你会先点哪一个？','去掉配图，还能复述主题、时间和下一步吗？'],
  ['单栏阅读',1,'none','正文保持舒适行长，超宽屏也无需撑满。','留足两侧边距，标题和正文自然换行。','切换字号，检查长段落和章节标题。','字号增大后，还有被截断或横向滚动的正文吗？'],
  ['居中单任务',2,'none','一页解决一件事，保留必要的条件与结果。','去掉多余外框，动作跟随字段自然下移。','清空文件名尝试生成，再补齐后保存文本。','出错后输入还在吗？成功后能找到文件吗？'],
  ['分步向导',2,'none','上一步决定下一步，确认前集中检查。','紧凑显示进度，已填内容跟着步骤保留。','选场次，到确认页后再回去更改。','返回时独立字段是否保留？模拟结果是否明确？'],
  ['资源图库',1,'top','按画面寻找对象，让预览占据主要面积。','根据实际宽度减少列数，保留完整作品名称。','按类别筛选，选一件作品，再返回。','返回后原来的筛选、位置和焦点还在吗？'],
  ['数据表格',3,'side','字段沿列排列，便于检索、排序与批量处理。','名称和状态常驻，次要信息可展开查看。','勾选两条后搜索，再按份数排序。','过滤掉已选项后，能判断下一步会处理几条吗？'],
  ['列表与详情',3,'top','一边连续选对象，一边处理具体内容。','并排空间不足时，先显示列表，点开详情再返回。','点开记录，写一句批注，换一条再回来。','在编辑中换宽度，当前项与输入是否都在？'],
  ['并排对照',3,'none','左右同时提供判断依据，差异逐项对齐。','每个字段的两个值上下成对，避免来回翻页。','只看变化项，再切换至窄屏。','能同时看清版本、变化方向和计量单位吗？'],
  ['数据概览',3,'top','先读概况，再沿趋势找到具体记录。','指标换行，趋势与明细从上到下排列。','切换统计周期，再展开明细核对合计。','时间、合计、趋势和明细是否对应同一批数据？'],
  ['分组看板',4,'top','分列呈现阶段，用位置表达处理进度。','各阶段纵向排列，保留计数与移动入口。','将一项工作移到下一阶段，再撤销。','只用键盘是否可以移动和撤销？数量能对上吗？'],
  ['对话时间流',4,'foot','回复按时间排列，追问和输入始终在手边。','消息自然换行，输入区避开底部导航。','询问“开放时间”或“地址”，再问其他问题。','示例能明确区分已知答案与信息不足吗？'],
  ['全幅编辑器',4,'none','让作品拥有主要空间，调整工具贴近画面。','将属性区放到画面下方，保持编辑内容。','改变海报标题、主题和比例，再撤销。','换导航时，编辑结果与撤销历史是否保持？']
]
const groups = ['全部','了解与查找','完成任务','比较与分析','协作与创作']
const navNames = {side:'侧栏',top:'顶栏',foot:'底栏',none:'无常驻导航'}
const $ = id => document.getElementById(id)
const $$ = s => [...document.querySelectorAll(s)]
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num = n => String(n).padStart(2,'0')
const show = html => { $('body').innerHTML = html }
const setCurrent = (button, active) => button.setAttribute('aria-pressed',String(active))
let styleChoice=0, lastCover=false
let page = 0, filter = 0, current = 'body', activeNav, last = 1
const cache = new Map()
function cards(){
  $('filters').innerHTML = groups.map((v,i)=>`<button aria-pressed="${filter===i}" data-filter="${i}">${v}</button>`).join('')
  $('tiles').innerHTML = pages.map(([name,g],i)=>filter && g!==filter?'':`
    <a class="tile" href="#${num(i+1)}">
      <div class="mini"><img alt="" src="../../docs/assets/layouts.svg" style="transform:translate(${-(i%3)*100/3}%,${-Math.floor(i/3)*25}%)"></div>
      <div class="row"><small>${num(i+1)}</small><strong>${name}</strong><span aria-hidden="true">↗</span></div>
      <div class="desc">${pages[i][3]}</div>
    </a>`).join('')
}
$('filters').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  filter=+b.dataset.filter
  cards()
  document.querySelector('[data-filter="'+filter+'"]').focus({preventScroll:true})
}
$('theme').onclick=()=>{
  const dark=document.documentElement.dataset.theme!=='dark'
  document.documentElement.dataset.theme=dark?'dark':'light'
  $('theme').textContent=dark?'浅色模式':'深色模式'
}

function tab(name){
  current=name
  for(const id of ['body','guide','test'])$(id).hidden=id!==name
  $$('[data-tab]').forEach(b=>setCurrent(b,b.dataset.tab===name))
  if($('device').classList.contains('compact')){
    $('opener').setAttribute('aria-expanded','false')
    if($('demoNav').contains(document.activeElement)) $('opener').focus({preventScroll:true})
  }
}
$('demoNav').onclick=e=>{if(e.target.dataset.tab)tab(e.target.dataset.tab)}
$('opener').onclick=()=>{
  const expanded=$('opener').getAttribute('aria-expanded')==='true'
  $('opener').setAttribute('aria-expanded',String(!expanded))
}
$('device').onkeydown=e=>{
  if(e.key==='Escape'&&$('opener').getAttribute('aria-expanded')==='true'){
    $('opener').setAttribute('aria-expanded','false');$('opener').focus()
  }
}
function measure(){
  if(!page)return
  const box=$('device'), width=box.clientWidth
  const compact=activeNav==='side'&&width<700
  box.classList.toggle('compact',compact)
  const net=$('region').clientWidth
  $('scale').textContent=(compact?'侧栏收为菜单':navNames[activeNav])+'　•　可用 '+width+' px　/　主体 '+net+' px'
  if(page===7) adjustSplit()
}
function layout(){
  if(!page)return
  const p=pages[page-1], w=$('width').value
  $('device').style.width=w==='auto'?'100%':(Number(w)+2)+'px'
  activeNav=$('shell').value==='auto'?p[2]:$('shell').value
  $('device').dataset.nav=activeNav
  $('opener').setAttribute('aria-expanded','false')
  tab(activeNav==='none'?'body':current)
  measure()
}
$('shell').onchange=$('width').onchange=layout
const resize=new ResizeObserver(measure)
resize.observe($('device'))
resize.observe($('region'))
function makeExample(fresh=false){
  if(fresh)cache.delete(page)
  let node=cache.get(page)
  if(!node){
    node=document.createElement('div')
    node.id='body'
    $('body').replaceWith(node)
    demos[page-1]()
    cache.set(page,node)
  }else if($('body')!==node)$('body').replaceWith(node)
  tab('body')
  layout()
}
$('reset').onclick=()=>{makeExample(true);$('name').focus()}
function route(initial=false){
  const parts=location.hash.slice(1).split('-')
  const n=Number(parts[0])
  if(n===1&&styles.includes(parts[1])) { styleChoice=styles.indexOf(parts[1]); lastCover=true }
  else if(n>0) lastCover=false
  page=Number.isInteger(n)&&n>0&&n<=pages.length?n:0
  $('gallery').hidden=!!page
  $('example').hidden=!page
  if(!page){
    document.title='设计灵感 · UNSIAO Design'
    if(filter&&pages[last-1][1]!==filter)filter=0
    cards()
    if(location.hash==='#layouts'){ $('layouts').scrollIntoView();return }
    if(!initial){
      const dest=lastCover?document.querySelectorAll('.look')[styleChoice]:document.querySelector('.tile[href="#'+num(last)+'"]')
      if(location.hash==='#home'&&document.activeElement===$('home'))window.scrollTo(0,0)
      else dest?.focus()
    }
    return
  }
  last=page
  const [name,,,intro,narrow,tryIt,check]=pages[page-1]
  document.title=name+' · UNSIAO Design'
  $('name').textContent=num(page)+'　'+name
  $('intro').textContent=intro
  $('counter').textContent=num(page)+' / '+pages.length
  $('prev').hash=num(page===1?pages.length:page-1)
  $('next').hash=num(page===pages.length?1:page+1)
  $('guide').innerHTML=`<h2>何时用${name}</h2><p>${intro}</p><h3>窗口变窄时</h3><p>${narrow}</p>`
  $('test').innerHTML=`<h2>试一试</h2><p>${tryIt}</p><h3>留意一下</h3><p>${check}</p>`
  $('notes').innerHTML=`<p><b>试一试</b>${tryIt}</p><p><b>屏幕变窄</b>${narrow}</p><p><b>留意一下</b>${check}</p>`
  $('shell').value='auto'
  if(page===1)cache.delete(1)
  makeExample()
  window.scrollTo(0,0)
  if(!initial)$('name').focus({preventScroll:true})
}
function headline(){
  show(`<div class="looks row" role="group" aria-label="开场方式">${styles.map((v,i)=>`<button data-look="${i}">${labels[i]}</button>`).join('')}</div>
    <div id="liveCover" class="cover" role="group"></div>
    <div class="description row ends">
      <div><h2>听见城市</h2><p>4 月 18 日，14:00–16:00 · 南岸艺术空间</p></div>
      <button id="agenda" class="primary" aria-expanded="false" aria-controls="hours">查看活动安排</button></div>
    <section id="hours" hidden class="pad"><h3>活动安排</h3><p>14:00 集合与设备试用　·　14:25 河岸采样　·　15:20 剪辑与分享</p><p>可自带手机和耳机，现场提供练习素材。</p></section>`)
  function choose(i){
    styleChoice=i
    $('liveCover').innerHTML=cover(i)
    $('liveCover').setAttribute('aria-label',labels[i])
    $$('[data-look]').forEach(b=>setCurrent(b,+b.dataset.look===i))
  }
  $$('[data-look]').forEach(b=>b.onclick=()=>choose(+b.dataset.look))
  choose(styleChoice)
  $('agenda').onclick=e=>{
    $('hours').hidden=!$('hours').hidden
    e.currentTarget.setAttribute('aria-expanded',String(!$('hours').hidden))
    e.currentTarget.textContent=$('hours').hidden?'查看活动安排':'收起安排'
    if(!$('hours').hidden)$('hours').scrollIntoView({block:'nearest'})
  }
}
function reading(){
  show(`<article id="story"><small>现场笔记　/　声音采集</small><h2>给一段声音留下坐标</h2>
    <button class="linebtn" aria-pressed="false" id="font">放大正文</button>
    <p>多年以后，再听一段雨声，你最想知道什么？也许是那场雨落在什么地方，录音的人站在桥上，还是躲在桥下。</p>
    <h3>先记下你的位置</h3><p>从一个你能准确描述的地点开始。比如“东门旁第一棵树下，面向水面”。它比一个很大的地名更容易让人重新找到现场。</p>
    <h3>再听一遍远处</h3><p>先录三十秒，戴上耳机。留意远处的风声、路过的脚步和不断变化的车流。它们能帮你记起当天的节奏。</p></article>`)
  $('font').onclick=e=>{
    const large=$('story').classList.toggle('larger')
    e.currentTarget.textContent=large?'恢复字号':'放大正文'
    setCurrent(e.currentTarget,large)
  }
}
function exportPage(){
  show(`<form id="out" novalidate class="formbox">
    <h2>导出活动安排</h2><p>生成一份可离线阅读的纯文本文件。</p>
    <label>文件名（不含扩展名）<input id="filename" value="活动安排" maxlength="48" required aria-describedby="problem"></label>
    <div id="problem" class="err" role="alert"></div>
    <button class="primary" id="make">生成文件</button>
    <p id="ready" role="status"></p></form>`)
  const f=$('filename')
  f.oninput=()=>{$('ready').replaceChildren();$('problem').textContent='';f.removeAttribute('aria-invalid')}
  $('out').onsubmit=e=>{
    e.preventDefault()
    if(!f.value.trim()||/[\\/:*?"<>|]/.test(f.value)){
      f.setAttribute('aria-invalid','true')
      $('problem').textContent='请填写文件名，避免使用斜杠、冒号等特殊字符。'
      f.focus();return
    }
    const a=document.createElement('a')
    a.download=f.value.trim()+'.txt'
    a.href='data:text/plain;charset=utf-8,'+encodeURIComponent('听见城市 · 活动示例\n4 月 18 日 14:00–16:00\n南岸艺术空间\n14:00 集合　14:25 河岸采样　15:20 剪辑与分享')
    a.textContent='下载 '+a.download
    $('ready').replaceChildren('已生成。',a)
  }
}

function wizard(){
  let step=1, slot='14:00', nick=''
  function paint(){
    const titles=['选择场次','填写参加人','核对申请','已完成模拟']
    const bodies=[
      `<fieldset><legend>4 月 18 日 · 听见城市</legend>${['10:00','14:00'].map(s=>`<label class="pick"><input type="radio" name="slot" value="${s}" ${slot===s?'checked':''}>${s} 开始</label>`).join('')}</fieldset>`,
      `<label>昵称（请用虚构内容）<input id="nick" required maxlength="30" value="${esc(nick)}" aria-describedby="warn"></label><div id="warn" role="alert" class="err"></div>`,
      `<p>${esc(nick)}　·　4 月 18 日 ${slot}</p><p>本例仅演示申请流程，不会占用真实名额。</p>`,
      `<p>已模拟收到 ${esc(nick)} 的申请，场次为 ${slot}。实际业务此时仍需等待确认。</p>`
    ]
    show(`<form class="formbox" id="wiz" novalidate><small>${step<4?'第 '+step+' 步，共 3 步':'示例回执'}</small>
      <h2 id="stepTitle" tabindex="-1">${titles[step-1]}</h2>${bodies[step-1]}
      <div class="row">${step===2||step===3?'<button type="button" id="prior">上一步</button>':''}
      <button class="primary" id="advance">${['下一步','核对信息','模拟提交','重新体验'][step-1]}</button></div></form>`)
    if($('prior'))$('prior').onclick=()=>{
      if(step===2)nick=$('nick').value
      step--;paint();$('stepTitle').focus()
    }
    $('wiz').onsubmit=e=>{
      e.preventDefault()
      if(step===1)slot=new FormData(e.target).get('slot')
      if(step===2){
        nick=$('nick').value.trim()
        if(!nick){$('warn').textContent='请填一个昵称，例如“小陈”。';$('nick').setAttribute('aria-invalid','true');$('nick').focus();return}
      }
      if(step===4){nick='';slot='14:00'}
      step=step%4+1;paint();$('stepTitle').focus()
    }
  }
  paint()
}
const designs=['回声','潮汐','步行记','透光','河岸','岛屿']
function artwork(n,title){
  return `<span class="poster style${n}"><b>${esc(title)}</b><span>STUDY　/　${num(n+1)}</span></span>`
}
function collection(){
  show(`<div class="pad"><h2>封面作品</h2><div class="row" id="kinds">${['全部','声音','空间'].map((v,i)=>`<button data-group="${i}">${v}</button>`).join('')}</div>
    <div class="album"></div><dialog id="lightbox" aria-label="作品预览"><div id="work"></div><button id="exitPreview">关闭预览</button></dialog></div>`)
  $('exitPreview').onclick=()=>$('lightbox').close()
  function paint(g){
    $$('#kinds button').forEach(b=>setCurrent(b,+b.dataset.group===g))
    document.querySelector('.album').innerHTML=designs.map((n,i)=>!g||i%2+1===g?`<button data-work="${i}">${artwork(i,n)}</button>`:'').join('')
    $$('[data-work]').forEach(b=>b.onclick=()=>{
      $('work').innerHTML=b.innerHTML;$('lightbox').showModal()
    })
  }
  $$('#kinds button').forEach(b=>b.onclick=()=>paint(+b.dataset.group))
  paint(0)
}
function table(){
  const info=[['入场指南',14,'已校对'],['开放日手册',56,'待核对'],['工作人员名册',9,'待核对'],['签到表',25,'已校对'],['场地导览图',18,'待核对']]
  const picks=new Set()
  let direction=0
  show(`<div class="pad"><h2>交付清单</h2><div class="row ends"><input type="search" id="find" aria-label="搜索文件名" placeholder="搜索文件名">
    <button id="sort">按份数排序</button></div><div id="result"></div><div id="bulk" class="row" hidden>
    <span id="count" role="status"></span><button id="mark" class="primary">标为已校对</button><button id="clear">清空选择</button></div>
    <p id="response" role="status"></p></div>`)
  let rows=[]
  function batch(){
    const hidden=picks.size-rows.filter(i=>picks.has(i)).length
    $('bulk').hidden=!picks.size
    $('count').textContent='已选 '+picks.size+' 项'+(hidden?'，其中 '+hidden+' 项已隐藏':'')
    $('mark').textContent='标记 '+picks.size+' 项已校对'
    if(picks.size&&document.activeElement?.matches('[data-file]')){
      const rect=document.activeElement.getBoundingClientRect()
      const strip=$('bulk').getBoundingClientRect()
      if(rect.bottom>strip.top-6&&rect.top<strip.bottom)window.scrollBy(0,rect.bottom-strip.top+17)
    }
  }
  function paint(){
    rows=info.map((x,i)=>i).filter(i=>info[i][0].includes($('find').value.trim()))
    if(direction)rows.sort((i,j)=>direction*(info[i][1]-info[j][1]))
    $('result').innerHTML=rows.length?`<table aria-label="交付文件"><thead><tr><th>文件</th><th class="quantity" aria-sort="${direction===1?'ascending':direction===-1?'descending':'none'}">份数</th><th>状态</th></tr></thead><tbody>${rows.map(i=>{
      const [title,n,state]=info[i]
      return `<tr><td><label class="pick"><input type="checkbox" data-file="${i}" ${picks.has(i)?'checked':''}>${title}</label><details class="tiny"><summary>数量</summary>${n} 份</details></td><td class="quantity">${n}</td><td>${state}</td></tr>`
    }).join('')}</tbody></table>`:'<p>未找到文件。<button id="all">清除搜索</button></p>'
    if($('all'))$('all').onclick=()=>{$('find').value='';paint();$('find').focus()}
    $$('[data-file]').forEach(b=>b.onchange=()=>{const i=+b.dataset.file;if(b.checked)picks.add(i);else picks.delete(i);batch()})
    batch()
  }
  $('find').oninput=e=>{if(!e.isComposing)paint()}
  $('find').oncompositionend=paint
  $('sort').onclick=()=>{direction=direction===1?-1:1;$('sort').textContent=direction===1?'份数 ↑':'份数 ↓';paint()}
  $('mark').onclick=()=>{
    picks.forEach(i=>info[i][2]='已校对')
    $('response').textContent='已将 '+picks.size+' 项标为已校对。'
    $('clear').click()
  }
  $('clear').onclick=()=>{picks.clear();paint();$('find').focus({preventScroll:true})}
  paint()
}

function adjustSplit(){
  const split=$('inbox')
  if(!split)return
  const compact=$('region').clientWidth<724
  const chosen=split.dataset.chosen==='yes'
  $('cases').hidden=compact&&chosen
  $('case').hidden=compact&&!chosen
  $('toList').hidden=!compact
}
function inbox(){
  const messages=[
    ['场次变更','陈青','下午的场次还有名额吗？我想把上午的报名改到下午。'],
    ['无障碍入口','苏亭','同行的朋友使用轮椅，请问从哪一个入口进入？'],
    ['发票信息','吴言','上周的活动已经结束，请问在哪里查看开票进度？'],
    ['寄存行李','何明','活动当天提前到场，可以暂存行李吗？']
  ]
  const drafts=messages.map(()=>'')
  let selected=0
  show(`<div id="inbox"><div id="cases"><h2>服务请求</h2>${messages.map(([t,n],i)=>`<button data-case="${i}"><b>${t}</b><small>${n}　·　0${i+1}</small></button>`).join('')}</div>
    <div id="case" class="pad"><button id="toList">← 返回列表</button><h2 id="caseName" tabindex="-1"></h2>
    <small id="from"></small><p id="mail"></p><label>内部批注<textarea rows="3" id="draft" maxlength="500"></textarea></label><small>按记录保留在本页，刷新后清空。</small></div></div>`)
  function paint(i){
    selected=i
    const [title,author,body]=messages[i]
    $('caseName').textContent=title;$('from').textContent='来自 '+author;$('mail').textContent=body
    $('draft').value=drafts[i]
    $$('[data-case]').forEach(b=>setCurrent(b,+b.dataset.case===i))
  }
  $('draft').oninput=e=>{drafts[selected]=e.target.value}
  $('draft').onfocus=()=>{$('inbox').dataset.chosen='yes'}
  $$('[data-case]').forEach(b=>b.onclick=()=>{
    paint(+b.dataset.case);$('inbox').dataset.chosen='yes';adjustSplit()
    if($('cases').hidden)$('caseName').focus()
  })
  $('toList').onclick=()=>{
    $('inbox').dataset.chosen='no';adjustSplit()
    $$('[data-case]')[selected].focus()
  }
  paint(0)
}
function compare(){
  const fields=[['项目','春季工作坊','春季工作坊'],['场次','周五 14:00','周六 10:00'],['人数','24 人','30 人'],['地点','一层报告厅','一层报告厅'],['时长','90 分钟','120 分钟']]
  show(`<section class="pad"><div class="row ends"><h2>方案校对</h2><label class="pick"><input id="changes" type="checkbox">仅看差异</label></div><p>共 5 个字段，3 项有变化。</p>
    ${fields.map(([k,a,b])=>`<div class="pair ${a!==b?'diff':'same'}"><h3>${k}　<small>${a===b?'相同':'已变更'}</small></h3>
      <div><span>原方案</span>${a}</div><div><span>新方案</span>${b}</div></div>`).join('')}</section>`)
  $('changes').onchange=e=>$$('.same').forEach(n=>n.hidden=e.target.checked)
}
function insights(){
  const data=[[32,48,56,42,68,89,73],[38,41,23,53,52,67,44]]
  show(`<section class="pad"><div class="row ends"><h2>到访概览</h2><div class="row"><button data-range="0">本周</button><button data-range="1">上周</button></div></div>
    <div id="stats" aria-live="polite"></div><div class="summaryPlot"><div class="plot" aria-hidden="true"></div><p id="peak"></p></div>
    <details><summary>查看每天的到访人次</summary><table><thead><tr><th>日期</th><th>到访人次</th></tr></thead><tbody id="values"></tbody></table></details></section>`)
  const day='一二三四五六日'
  function paint(r){
    const values=data[r],sum=values.reduce((a,b)=>a+b,0),peak=Math.max(...values)
    $$('[data-range]').forEach(b=>setCurrent(b,r===+b.dataset.range))
    $('stats').innerHTML=`<small>${r?'上周':'本周'}到访人次</small><strong>${sum}</strong>`
    document.querySelector('.plot').innerHTML=values.map((v,i)=>`<div>${v}<i style="height:${v*1.45}px" class="${v===peak?'peak':''}"></i>${day[i]}</div>`).join('')
    $('peak').textContent=`${r?'上周':'本周'}共接待 ${sum} 人次。周${day[values.indexOf(peak)]} 最多，达到 ${peak} 人次。`
    $('values').innerHTML=values.map((v,i)=>`<tr><td>周${day[i]}</td><td>${v}</td></tr>`).join('')
  }
  $$('[data-range]').forEach(b=>b.onclick=()=>paint(+b.dataset.range))
  paint(0)
}

function board(){
  const columns=['待准备','进行中','已交付']
  const items=[['修订活动日程',0],['核对报名人数',0],['印刷导览图',1],['确认会场',2]]
  const history=[]
  show(`<div class="pad"><div class="row ends"><h2>发布计划</h2><button id="undoMove">撤销移动</button></div>
    <p role="status" id="moved">用每项下方的菜单更改阶段。</p><div id="board"></div></div>`)
  function paint(focus){
    $('board').innerHTML=columns.map((c,j)=>`<section><h3>${c}　${items.filter(d=>d[1]===j).length}</h3>
      ${items.map(([name,k],i)=>k===j?`<div><b>${name}</b><select aria-label="移动${name}" data-move="${i}">${columns.map((s,index)=>`<option value="${index}" ${k===index?'selected':''}>${s}</option>`).join('')}</select></div>`:'').join('')}</section>`).join('')
    $('undoMove').disabled=!history.length
    $$('[data-move]').forEach(s=>s.onchange=()=>{
      const i=+s.dataset.move
      history.push([i,items[i][1]])
      items[i][1]=+s.value
      $('moved').textContent=items[i][0]+'已移到“'+columns[+s.value]+'”。'
      paint(i)
    })
    if(focus!==undefined)document.querySelector('[data-move="'+focus+'"]').focus()
  }
  $('undoMove').onclick=()=>{
    if(!history.length)return
    const [i,k]=history.pop()
    items[i][1]=k
    $('moved').textContent=items[i][0]+'已恢复到“'+columns[k]+'”。'
    paint(i)
  }
  paint()
}
function chat(){
  show(`<section class="chat"><h2>访客咨询</h2><small>本地示例，只回答开放时间和地址。</small>
    <div id="log" tabindex="0" role="log" aria-label="示例对话"><p>服务台　想了解场馆的什么信息？</p></div>
    <button id="latest" hidden>查看新回复</button><div class="row"><button data-question="开放时间">开放时间</button><button data-question="地址">地址</button></div>
    <form class="row" id="ask"><input aria-label="问题" id="question" maxlength="160" placeholder="输入问题…" required><button class="primary">发送</button></form></section>`)
  const log=$('log')
  $('ask').onsubmit=e=>{
    e.preventDefault()
    const v=$('question').value.trim()
    if(!v){$('question').focus();return}
    const tail=log.scrollHeight-log.scrollTop-log.clientHeight<32
    const reply=/时间|几点/.test(v)?'周二至周日 10:00–18:00，周一休息。':/地址|在哪/.test(v)?'南岸艺术空间，示例路 18 号。':'这份示例资料里还没有答案。可以问我开放时间或地址。'
    log.insertAdjacentHTML('beforeend',`<p class="mine">我　${esc(v)}</p><p>服务台　${reply}</p>`)
    $('question').value=''
    $('latest').hidden=tail
    if(tail)log.scrollTop=log.scrollHeight
    $('question').focus({preventScroll:true})
  }
  $('latest').onclick=()=>{log.scrollTop=log.scrollHeight;$('latest').hidden=true;log.focus({preventScroll:true})}
  $$('[data-question]').forEach(b=>b.onclick=()=>{$('question').value=b.dataset.question;$('ask').requestSubmit()})
}
function editor(){
  let model={title:'南岸回声',color:2,shape:'portrait'},typing=false
  const history=[]
  show(`<div class="row ends editbar"><b>封面编辑　<small>本页草稿</small></b><button id="undoEdit">撤销</button></div>
    <div class="studio"><div id="art"></div><div class="controls">
    <label>标题<input id="editTitle" value="南岸回声" maxlength="10"></label>
    <label>主题<select id="palette"><option value="2">苍松</option><option value="1">日落</option><option value="4">晴空</option></select></label>
    <label>画幅<select id="shape"><option value="portrait">竖幅</option><option value="square">方形</option><option value="wide">横幅</option></select></label>
    <p id="editResult" role="status"></p></div></div>`)
  function draw(){
    $('art').innerHTML=artwork(model.color,model.title)
    $('art').className=model.shape
    $('undoEdit').disabled=!history.length
  }
  $('editTitle').oninput=e=>{
    if(!typing)history.push({...model})
    typing=true;model.title=e.target.value;$('editResult').textContent='';draw()
  }
  $('editTitle').onblur=()=>{typing=false}
  for(const [id,k] of [['palette','color'],['shape','shape']]){
    $(id).onchange=e=>{
      history.push({...model});model[k]=k==='color'?+e.target.value:e.target.value
      $('editResult').textContent='';draw()
    }
  }
  $('undoEdit').onclick=()=>{
    if(!history.length)return
    model=history.pop()
    $('editTitle').value=model.title;$('palette').value=model.color;$('shape').value=model.shape
    $('editResult').textContent='已撤销最近一次调整。';draw()
    if(!history.length)$('editTitle').focus({preventScroll:true})
  }
  draw()
}
// 同一个虚构工作坊，以四种阅读顺序开场。所有图案用 CSS 排版形成。
const styles=['poster','journal','schedule','pass']
const labels=['声音海报','城市杂志','活动时间表','入场票根']
const phrases=['让声波带出主题','让人想多读一段','让时间成为目录','把页面做成纪念物']
function cover(i){
  const art=[
    `<div class="vinyl"><div class="rings"></div><span class="micro">SOUND WALK　/　SPRING</span><strong>听见<br>城市</strong><em>04.18　南岸艺术空间</em></div>`,
    `<div class="journal"><div class="jtop">南 岸 手 记<span>FIELD NOTES　/　04</span></div><div class="spread"><div><strong>听见城市</strong><p>从街口走向河岸，<br>收集一座城的声音。</p><em>4 月 18 日　南岸艺术空间</em></div><div class="scape"><i></i><b></b></div></div></div>`,
    `<div class="event"><span>04 / 18　　工作坊</span><div class="eventHead"><strong>听见城市</strong><b>↘</b></div>
    ${['14:00　 集合，调试设备','14:25　 沿河岸采样','15:20　 剪辑与分享'].map((v,j)=>`<div class="slot"><i>0${j+1}</i>${v}</div>`).join('')}</div>`,
    `<div class="pass"><div class="ticket"><div><span>南岸艺术空间　·　SOUND WALK</span><strong>听见城市</strong><div class="bars"></div><span>04.18　入场联　/　示例</span></div><div class="stub">04<br>18<em>14:00</em></div></div></div>`
  ]
  return art[i]
}
$('covers').innerHTML=styles.map((s,i)=>`<a href="#01-${s}" class="look" aria-label="${labels[i]}，${phrases[i]}"><div class="cover" aria-hidden="true">${cover(i)}</div>
  <div class="row"><strong>${labels[i]}</strong><span>${phrases[i]}</span><i aria-hidden="true">↗</i></div></a>`).join('')
$('skin').onchange=()=>{$('device').dataset.skin=$('skin').value;measure()}


const demos=[headline,reading,exportPage,wizard,collection,table,inbox,compare,insights,board,chat,editor]
window.addEventListener('hashchange',()=>route())
route(true)

