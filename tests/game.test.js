const test=require('node:test')
const assert=require('node:assert/strict')
const {Game,cast,search,route,edges,index,plan,endings}=require('../engine')
const ids=seq=>Array.from(seq,c=>c.id)
const sum=(list,key)=>list.reduce((s,c)=>s+c[key],0)
function play(path){
  const g=new Game()
  for(const bit of path)assert.ok(g.trade(bit==='1'))
  return g
}
function check(g,p){
  const accepted=cast.filter((c,i)=>p[i]==='1')
  assert.equal(g.path,p)
  assert.equal(g.history.size,p.length)
  assert.equal(g.line.size,6-p.length)
  assert.deepEqual(ids(g.line),ids(cast.slice(p.length)))
  assert.equal(g.line.tail?.data, p.length===6?undefined:cast[5])
  assert.equal(g.hours,12-sum(accepted,'cost'))
  assert.equal(g.light,sum(accepted,'value'))
  assert.equal(g.shelf.size,accepted.length)
  assert.deepEqual(ids(g.shelf),ids(accepted))
  assert.equal(g.shelf.tail?.data,accepted.at(-1))
}
test('枚举六次选择，检查所有中间状态、结局优先级和逐步撤销',()=>{
  const counts=[0,0,0,0]
  let blocked=0
  for(let n=0;n<64;n++){
    const p=n.toString(2).padStart(6,'0')
    const g=new Game()
    for(const bit of p){
      const before=g.save(),ok=g.trade(bit==='1')
      if(!ok){
        assert.ok(g.hours<g.guest.cost && bit==='1')
        assert.equal(g.save(),before)
        blocked++
        break
      }
      check(g,p.slice(0,g.history.size))
    }
    if(g.guest)assert.equal(g.ending,null)
    else{
      const k=(n&41)===41?0:g.light>=24?1:n===0?2:3
      assert.equal(g.ending,endings[k])
      counts[k]++
      assert.equal(g.trade(false),false)
    }
    const copy=Game.load(g.save())
    assert.equal(copy.save(),g.save())
    while(copy.undo())check(copy,p.slice(0,copy.history.size))
    assert.equal(copy.undo(),false)
  }
  console.log('四种结局的路径数',counts,'时光不足的选择序列数',blocked)
  assert.ok(counts.every(x=>x>0))
})
test('回溯后可改签，存档保留兄弟分支和当前非叶节点',()=>{
  const g=play('101000')
  g.undo();g.trade(true);g.undo()
  const restored=Game.load(g.save())
  check(restored,'10100')
  assert.deepEqual(restored.branches(),['101000','101001'])
  restored.trade(true)
  assert.equal(restored.ending[0],'第十三声钟响')
})
test('拒绝非法输入、损坏的存档及超额交易',()=>{
  assert.equal(new Game().trade('true'),false)
  for(const s of ['null','X','{}','{"v":2,"branches":[],"path":"1"}'])assert.throws(()=>Game.load(s))
  for(const path of ['1011a','0000000','111111',42])assert.throws(()=>Game.load(JSON.stringify({v:1,branches:[],path})))
})
test('姓名和编号散列即使冲突也能查到正确来客',()=>{
  assert.ok(index.buckets.some(b=>b.length>1))
  for(const c of cast){assert.equal(index.get(c.id),c);assert.equal(index.get(c.name),c)}
  assert.equal(index.get('未知'),undefined)
})
test('检索、稳定排序不改变链表和撤销顺序',()=>{
  const g=play('1111')
  assert.deepEqual(ids(search(g.shelf,'','rare')),[1,3,2,4])
  assert.deepEqual(ids(search(g.shelf,'','value')),[3,1,2,4])
  assert.deepEqual(ids(search(g.shelf,' 03 ')),[3])
  assert.deepEqual(ids(search(g.shelf,'笔迹')),[4])
  assert.deepEqual(ids(search(g.shelf,'制灯师')),[])
  g.undo();check(g,'111')
})
test('用 Floyd 算法交叉核对 36 对端点的 BFS 最短路',()=>{
  const d=Array.from({length:7},(_,i)=>Array.from({length:7},(_,j)=>i===j?0:Infinity))
  for(const [a,b] of edges)d[a][b]=d[b][a]=1
  for(const k of ids(cast))for(const i of ids(cast))for(const j of ids(cast))
    d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j])
  for(const i of ids(cast))for(const j of ids(cast)){
    const p=route(i,j)
    assert.equal(p[0],i);assert.equal(p.at(-1),j);assert.equal(p.length-1,d[i][j])
    p.slice(1).forEach((v,k)=>assert.equal(d[p[k]][v],1))
  }
})
test('用子集枚举验证 7 个队列后缀和 13 种容量的背包方案',()=>{
  for(let i=0;i<=6;i++)for(let h=0;h<=12;h++){
    const waiting=cast.slice(i),r=plan(waiting,h)
    let best=0
    for(let n=0;n<2**waiting.length;n++){
      const set=waiting.filter((c,j)=>n&(1<<j))
      if(sum(set,'cost')<=h)best=Math.max(best,sum(set,'value'))
    }
    const chosen=waiting.filter(c=>r.ids.includes(c.id))
    assert.deepEqual(ids(chosen),r.ids)
    assert.ok(sum(chosen,'cost')<=h)
    assert.equal(sum(chosen,'value'),r.value)
    assert.equal(r.value,best)
  }
  assert.deepEqual(plan(cast,12),{value:28,ids:[1,2,3,4,6]})
})
