const $=sel=>document.querySelector(sel)
const {Game,cast,edges,index,route,search,plan,endings}=Pawn
let game=new Game(),timer
const modal=$('#modal'),body=$('#body')
const symbols={
  undo:'M3 11A9 9 0 1 1 6 19 M3 4V11H10 M12 7V12L16 14',
  save:'M4 3H17L21 7V21H3V3Z M7 3V10H16V3 M7 21V14H17V21',
  help:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12 M9 9A3 3 0 1 1 13 12L12 13V14 M12 17V17.3',
  time:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12 M12 6V12L16 14',
  gem:'M12 1L20 10L12 23L4 10Z M12 1L9 10L12 23L15 10Z M4 10H20',
  shelf:'M3 7L12 3L21 7V20H3Z M3 10H21 M9 14H15 M5 5V2H18V5',
  log:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  map:'M12 3L21 17H3Z M12 3V12L3 17M12 12L21 17 M15 5A3 3 0 1 0 9 5A3 3 0 1 0 15 5 M7 17A3 3 0 1 0 1 17A3 3 0 1 0 7 17 M23 17A3 3 0 1 0 17 17A3 3 0 1 0 23 17',
  tree:'M12 20V11H5V7M12 11H19V7M3 2H7V7H3ZM17 2H21V7H17ZM10 17H14V22H10Z',
  data:'M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12 M2 17L12 22L22 17',
  deal:'M4 20H20V16H4Z M7 16V13L10 11L9 6A3 3 0 0 1 15 6L14 11L17 13V16 M4 23H20',
  no:'M3 12H21 M10 5L3 12L10 19'
}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>'
const btn=(act,label,style='btn',disabled=false)=>`<button data-act="${act}" class="${style}" ${disabled?'disabled':''}>${label}</button>`
const row=(a,b,c='')=>`<div class="row"><strong>${a}</strong><span class="good">${b}</span>${c?'<p>'+c+'</p>':''}</div>`
const num=n=>String(n).padStart(2,'0')
const dock=[['shelf','记忆库'],['log','交易簿'],['map','人物关系'],['tree','命运树'],['data','数据结构']]
$('#dock').innerHTML=dock.map(([k,v])=>btn(k,icon(k)+v,'')).join('<em></em>')
for(const k of ['undo','save','help'])$('nav [data-act='+k+']').innerHTML=icon(k)+(k==='undo'?'回溯':'')
$('#dust').innerHTML=Array.from({length:95},(_,i)=>{
  const r=1+Math.random()*2
  return `<i style="left:${Math.random()*100}%;top:${Math.random()*100}%;width:${r}px;height:${r}px;animation-delay:-${i%17}s"></i>`
}).join('')
function render(anim='enter'){
  const c=game.guest,e=game.ending
  $('#meters').innerHTML=`<span>${icon('time')}可用时光 <b>${num(game.hours)}</b> 小时</span><span>${icon('gem')}记忆值 <b>${num(game.light)}</b></span>`
  $('#undo').disabled=!game.history.size
  const scene=$('#scene')
  const dots=cast.map(x=>'<i class="'+(!c||x.id<c.id?'past':x.id===c.id?'now':'')+'"></i>').join('')
  const cost=c?.cost>game.hours
  const title=c?c.title:e[0]
  scene.innerHTML=`<figure>${portrait(c?.id||7)}<figcaption>${c?.name||'黎明'}<small>─　${c?.job||'终章'}　─</small></figcaption></figure>
    <article><div class="eyebrow">${c?'第 '+num(c.id)+' 位来客 / 06':'结局 '+num(endings.indexOf(e)+1)+' / 04'}<div class="steps">${dots}</div></div>
    <h2>${title}</h2><p class="story">${c?c.story:e[1]}</p>
    ${c?`<p class="wish">“${c.wish}”</p>
    <div class="ticket"><div><small>典当之物</small><b>${c.item}</b></div><div><small>支付时光</small><b>−${c.cost} 小时</b></div><div><small>获得记忆</small><b>+${c.value} 点</b></div></div>
    <div class="actions">${btn('reject',icon('no')+'婉拒来客')}${btn('accept',icon('deal')+(cost?'时光不足':'签下当票'),'primary',cost)}</div>
    <div class="note">${cost?'余下的时光不够，可以婉拒或回溯。':'签约后，来客将永远失去当物。婉拒不消耗时光。'}</div>`:
    `<p class="wish">收下 ${game.shelf.size} 件当物，留下 ${game.hours} 小时，积累 ${game.light} 点记忆。</p>
    <p class="note">回溯可以探索另一种命运，走过的分支会留在树上。</p><br>
    <div class="actions">${btn('tree','查看命运树')}${btn('new','再开一局','primary')}</div>`}
    </article>`
  scene.className='';void scene.offsetWidth;scene.className=anim
}
function show(title,html){
  $('#heading').textContent=title
  body.innerHTML=html
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function toast(msg){
  clearTimeout(timer)
  $('#toast').textContent=msg;$('#toast').style.display='block'
  timer=setTimeout(()=>$('#toast').style.display='none',2000)
}
function store(key){
  try{localStorage.setItem('pawn.'+key,game.save());return true}
  catch{return false}
}
function read(key){
  try{return Game.load(localStorage.getItem('pawn.'+key))}
  catch{return null}
}
function sync(){if(!store('auto'))toast('浏览器存储不可用，本局只在当前页面保留')}
function trade(accept){
  const c=game.guest
  if(!game.trade(accept))return
  sync();render()
  const hint=game.path[0]==='1' && c.id===3 && accept?'两件当物同时发亮。只差一把钥匙。':''
  show(accept?'契约已成':'来客离去',`<div class="meta">第 ${num(c.id)} 笔 · ${c.name}　${accept?'−'+c.cost+' 小时　+'+c.value+' 记忆':'未成交'}</div><p class="story">${accept?c.yes:c.no}</p><p class="good">${hint}</p><div class="actions">${btn('undo','回溯此笔')}${btn('close',game.guest?'接待下一位':'揭晓结局','primary')}</div>`)
}
function shelf(){
  show('记忆库',`<div class="tabs"><input id="keyword" aria-label="检索当物" placeholder="编号、人物或当物"><select aria-label="排序" id="order"><option value="id">入库顺序</option><option value="value">记忆值优先</option><option value="rare">稀有度优先</option><option value="cost">时光成本优先</option></select></div><div id="list"></div>`)
  function refresh(){
    const list=search(game.shelf,$('#keyword').value,$('#order').value)
    $('#list').innerHTML=list.map(c=>row(num(c.id)+'　'+c.item,'◆'.repeat(c.rare)+'　'+c.value+' 点',c.name+' · '+c.cost+' 小时　'+c.yes)).join('')||
      (game.shelf.size?'没有符合条件的当物。':'柜子还空着。签下第一张当票后，当物会存放在这里。')
  }
  $('#keyword').oninput=$('#order').onchange=refresh;refresh()
}
function log(){
  show('交易簿',[...game.history].reverse().map(({c,accept})=>row(num(c.id)+'　'+c.name+' · '+c.item,accept?'−'+c.cost+' 小时 / +'+c.value+' 点':'婉拒',accept?c.yes:c.no)).join('')||'今夜尚未做出决定。')
}
function map(){
  const options=cast.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')
  show('人物关系',`<div class="tabs"><select id="from" aria-label="起点">${options}</select> 到 <select id="to" aria-label="终点">${options}</select></div><div id="net"></div>`)
  $('#to').value=2
  function draw(){
    const path=route(+$('#from').value,+$('#to').value)
    const points=[[85,73],[403,210],[245,45],[245,243],[403,73],[85,210]]
    const lines=edges.map(([a,b])=>{
      const [x,y]=points[a-1],[u,v]=points[b-1]
      const hit=path.some((p,i)=>i&&((p===a&&path[i-1]===b)||(p===b&&path[i-1]===a)))
      return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="${hit?'lit':''}"/>`
    })
    const nodes=cast.map(c=>{
      const [x,y]=points[c.id-1]
      return `<circle cx="${x}" cy="${y}" r="32" class="${path.includes(c.id)?'lit':''}"/><text x="${x}" y="${y+5}">${c.name}</text>`
    })
    $('#net').innerHTML='<svg class="chart" viewBox="0 0 490 290">'+lines.join('')+nodes.join('')+'</svg><h3>最短联系 · '+(path.length-1)+' 步</h3>'+path.map((id,i)=>{
      if(!i)return index.get(id).name
      const edge=edges.find(([a,b])=>[a,b].includes(id)&&[a,b].includes(path[i-1]))
      return ' <span class="good">— '+edge[2]+' →</span> '+index.get(id).name
    }).join('')
  }
  $('#from').onchange=$('#to').onchange=draw;draw()
}
function tree(){
  let lines='',nodes='',leaves=0
  function visit(node,path){
    const children=[]
    node.children.forEach((n,i)=>{if(n)children.push(visit(n,path+i))})
    const y=children.length?(children[0]+children.at(-1))/2:30+leaves++*52
    const x=32+path.length*80
    const lit=game.path.startsWith(path)
    for(const cy of children)lines+=`<line x1="${x}" y1="${y}" x2="${x+80}" y2="${cy}"/>`
    nodes+=`<circle cx="${x}" cy="${y}" r="17" class="${lit?'lit':''}"/><text x="${x}" y="${y+5}">${path?(path.endsWith('1')?'签':'拒'):'始'}</text>`
    return y
  }
  visit(game.root,'')
  show('命运树',`<p>从左到右对应六位来客，青色圆环标出当前路径。回溯后做出不同决定，就能看到分叉。</p>
  <div style="overflow:auto;max-height:330px"><svg class="chart" style="max-height:none;min-width:440px" viewBox="0 0 548 ${leaves*52+10}">${lines+nodes}</svg></div>
  <h3>本局已发现的结局</h3>${[...new Set(game.branches().filter(p=>p.length===6).map(p=>Game.load(JSON.stringify({v:1,path:p,branches:[]})).ending[0]))].join('　')||'尚未走完这一夜。'}<p>${btn('undo','回溯上一笔','btn',!game.history.size)}</p>`)
}
function data(){
  const tag=c=>'<span class="tag">'+num(c.id)+' '+c.name+'</span>'
  const flow=list=>'<div class="flow">'+(list.join(' → ')||'空')+'</div>'
  const planNow=plan(game.line,game.hours)
  show('数据结构 · 实时状态',`<p class="meta">每次签约或婉拒后，可在这里查看队首、栈顶和链尾的变化。</p>
  <h3>来客队列　FIFO · ${game.line.size}</h3>${flow([...game.line].map(tag))}
  <h3>回溯栈　LIFO · ${game.history.size}</h3>${flow([...game.history].map(r=>tag(r.c)+(r.accept?'签':'拒')))}
  <h3>典当链表　HEAD → TAIL</h3>${flow([...game.shelf].map(c=>'<span class="tag">'+c.item+'</span>'))}
  <h3>时光分配 · 0/1 背包</h3>
  <p>可用 ${game.hours} 小时。若只追求记忆值，剩余来客最多还能带来 <b class="good">${planNow.value}</b> 点。</p>
  ${flow(planNow.ids.map(id=>tag(index.get(id))))}
  <h3>散列表 · 按编号或姓名查找</h3><div class="tabs"><input id="probe" placeholder="例如 01 或 林晚" aria-label="按编号或姓名查找"></div><p id="hit"></p>
  <div class="tabs">${btn('tree','决策二叉树')}${btn('map','关系图 · 广度优先搜索')}</div>`)
  $('#probe').oninput=()=>{
    const t=$('#probe').value.trim(),k=/^\d+$/.test(t)?Number(t):t,c=index.get(k)
    $('#hit').textContent=c?'第 '+index.buckets.indexOf(index.bucket(k))+' 号桶 · '+c.name+' · '+c.job+' · '+c.item:'没有匹配的来客'
  }
}
function save(){
  const s=read('manual')
  show('存档与读档',`<p>每次决定后自动保存进度。刷新页面会继续当前故事。手动存档独立保留在本浏览器中。</p>
  ${row('当前进度',game.history.size+' / 6',game.hours+' 小时 · '+game.light+' 点记忆')}
  ${row('手动存档',s?s.history.size+' / 6':'空',s?s.hours+' 小时 · '+s.light+' 点记忆':'')}
  <div class="actions">${btn('store',s?'覆盖存档':'手动保存','primary')}${btn('load','读取存档','btn',!s)}</div><p>${btn('new','重新开始')}</p>`)
}
function help(){
  show('第十三任掌柜',`<p>零点，停摆十三年的钟响了。你继承了一家当铺、十二小时的时光，还有一张写着自己名字的空白当票。</p>
  ${row('签下当票','支付时光','来客用珍贵的记忆换取时间。你收下当物和记忆值，时光用完后仍可婉拒。')}
  ${row('婉拒来客','不花时间','保留对方的记忆，听另一段故事。交易簿会记录全部决定。')}
  ${row('探索四种结局','六笔决定','记忆值达到 24 点能点亮长街。还有一种结局藏在画、渡船与钥匙之间。')}
  <p>右上角可回溯或存档。底栏可查当物、追踪人物关系、浏览命运树和查看算法状态。</p>${btn('close','回到柜台','primary')}`)
}
const actions={
  accept:()=>trade(true),reject:()=>trade(false),
  close:()=>modal.close(),
  undo:()=>{if(game.undo()){modal.close();sync();render('rewind');toast('已回到 '+game.guest.name+' 的当票')}},
  shelf,log,map,tree,data,save,help,
  new:()=>show('重新开始？','<p>本局的进度和命运树会重置，手动存档不会删除。</p><div class="actions">'+btn('close','取消')+btn('reset','确认重开','primary')+'</div>'),
  reset:()=>{game=new Game();sync();modal.close();render()},
  store:()=>{const ok=store('manual');modal.close();toast(ok?'已保存当前进度':'存储失败，请检查浏览器设置')},
  load:()=>{const s=read('manual');modal.close();if(!s)return toast('存档不可用');game=s;sync();render();toast('已读取手动存档')}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]')
  if(b && !b.disabled)actions[b.dataset.act]()
})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
game=read('auto')||game
render()
