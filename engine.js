/* 游戏只保存选择序列。存档恢复和撤销都不依赖 DOM。 */
const Pawn = (() => {
  const cast = [
    ['林晚','画师','一幅没有他的画','那年在渡口，他说等画上的颜料干了就回来。十三年了，我一直在给那片海补色。','我想借三个小时，回到那天，画完他的脸。','初遇的记忆',3,7,3,'画终于干了。她认不出画中人，却在背面留下了你的名字。','她带走了未干的画。海面上，一座没有指针的钟楼慢慢浮现。'],
    ['陆沉','守钟人','停在零点的钟','钟停的那晚，我在塔顶听见了女儿的脚步。她早已不在这座城里了。','借我两小时，修好这座钟。让她知道，回家的路还在。','女儿的脚步声',2,4,2,'钟楼重新报时。他听不出门外是谁，还是把门打开了。','他决定让钟再停一晚。门外有人轻轻叩了三下。'],
    ['沈汐','摆渡人','最后一班渡船','我把全城的人都送过了海，唯独忘了接岸边那个提灯的孩子。','给我四小时，赶在潮水之前，把那孩子接回来。','归途的方向',4,9,3,'船回到了岸边。她忘了回家的路，手里却多出一盏写着“十三”的灯。','潮水漫过了木桩。她把船系在当铺外，留下了一张半价船票。'],
    ['白榆','邮差','无人签收的信','这封信我送了十三年。每次走到门前，收信人的名字就会变成我的名字。','只要一小时，让我在落笔之前见一见写信的人。','自己的笔迹',1,3,1,'邮差递来一张收据。签名处的字迹和你一模一样。','她把信从门缝里塞了进来。里面只有一句话，别让孩子上船。'],
    ['程砚','制灯师','灯火以北','一盏灯可以照亮十步。我做了一千盏，却没有一盏能照到海的那头。','借我三小时，让所有的灯同时亮起。','辨认颜色的能力',3,6,2,'整座城亮如白昼。他眼中的世界褪成银灰，却说终于看见了那条船。','他熄了炉火，把最后一盏蓝灯留在你的柜台。'],
    ['无名客','旧掌柜','第十三张当票','你以为你在替客人保管过去？看清楚，这些当票的背面，写的都是你遗失的那一夜。','给我两小时，赎回灯下那个孩子的名字。','当铺的钥匙',2,5,3,'钥匙落在你手里，齿痕与掌心旧伤严丝合缝。','他把钥匙挂回门外。钟声一响，来客的脚步又从巷口传来。']
  ].map(([name,job,title,story,wish,item,cost,value,rare,yes,no],i)=>({id:i+1,name,job,title,story,wish,item,cost,value,rare,yes,no}))
  // 关系边的两个端点均为来客编号。
  const edges = [[1,3,'渡口的画像'],[3,5,'引路灯'],[5,2,'钟楼灯匠'],[2,4,'父女'],[4,6,'寄信人'],[6,1,'画中人'],[3,6,'失约的渡船']]
  class List {
    constructor(){this.head=this.tail=null;this.size=0}
    push(data){
      const node={data,next:null}
      if(this.tail)this.tail.next=node
      else this.head=node
      this.tail=node
      this.size++
    }
    *[Symbol.iterator](){for(let p=this.head;p;p=p.next)yield p.data}
  }
  class Queue extends List {
    take(){
      if(!this.head)return
      const first=this.head.data
      this.head=this.head.next
      if(--this.size===0)this.tail=null
      return first
    }
    putBack(data){
      this.head={data,next:this.head}
      if(!this.tail)this.tail=this.head
      this.size++
    }
  }
  class Stack {
    constructor(){this.top=null;this.size=0}
    push(data){this.top={data,below:this.top};this.size++}
    pop(){
      if(!this.top)return
      const data=this.top.data
      this.top=this.top.below
      this.size--
      return data
    }
    *[Symbol.iterator](){for(let p=this.top;p;p=p.below)yield p.data}
  }
  class Index {
    constructor(){this.buckets=Array.from({length:7},()=>[])}
    bucket(key){
      let h=0
      for(const ch of String(key))h=(h*31+ch.codePointAt(0))%this.buckets.length
      return this.buckets[h]
    }
    set(k,v){this.bucket(k).push([k,v])}
    get(k){for(const [key,v] of this.bucket(k))if(k===key)return v}
  }
  const index=new Index()
  for(const c of cast){index.set(c.id,c);index.set(c.name,c)}
  function search(items,word='',key='id'){
    const result=[],q=word.trim()
    for(const c of items){
      if(q && ![String(c.id).padStart(2,'0'),c.name,c.job,c.item,c.title].some(s=>s.includes(q)))continue
      // 在副本中稳定插入排序，避免打乱实际的入库顺序。
      let j=result.length
      while(j && (key==='id'?result[j-1].id>c.id:result[j-1][key]<c[key])){
        result[j]=result[j-1]; j--
      }
      result[j]=c
    }
    return result
  }
  function route(start,end){
    const q=new Queue(), prev={[start]:null}
    q.push(start)
    while(q.size){
      const v=q.take()
      if(v===end){
        const path=[]
        for(let p=v;p!=null;p=prev[p])path.unshift(p)
        return path
      }
      for(const [a,b] of edges){
        const w=a===v?b:b===v?a:null
        if(w!=null && !(w in prev)){prev[w]=v;q.push(w)}
      }
    }
    return []
  }
  // 0/1 背包。倒序更新以防止重复签下同一张当票。
  function plan(waiting,hours){
    const dp=Array.from({length:hours+1},()=>({value:0,ids:[]}))
    for(const c of waiting){
      for(let h=hours;h>=c.cost;h--){
        const base=dp[h-c.cost]
        if(base.value+c.value>dp[h].value)
          dp[h]={value:base.value+c.value,ids:[...base.ids,c.id]}
      }
    }
    return dp[hours]
  }
  const endings=[
    ['第十三声钟响','画、渡船与钥匙终于重逢。你认出画里提灯的孩子正是自己。十三年前的你终于上了船，今夜的你也可以离开了。'],
    ['满柜星光','记忆点亮了整条街。你用它们照亮每一位归人的路，唯独忘了灯下那个孩子的名字。'],
    ['空白的账本','没有一段记忆被留下。天光越过柜台，你第一次听清了自己心跳的声音。你将招牌翻到背面，从此这里只修钟。'],
    ['来日方长','你留下的记忆还不足以拼出那个夜晚。钟摆折返，掌心的字渐渐清晰。下次，请认出那幅画、渡船与钥匙。']
  ]
  // 按访问过的分支延伸二叉决策树。回溯后仍可查看旧分支。
  function branch(){return {children:[null,null]}}
  class Game{
    constructor(){
      this.line=new Queue()
      cast.forEach(c=>this.line.push(c))
      this.history=new Stack()
      this.shelf=new List()
      this.root=this.cursor=branch()
      this.hours=12; this.light=0
    }
    get guest(){return this.line.head?.data}
    get path(){return [...this.history].reverse().map(r=>+r.accept).join('')}
    get ending(){
      if(this.guest)return null
      const p=this.path
      return endings[p[0]+p[2]+p[5]==='111'?0:this.light>=24?1:!this.light?2:3]
    }
    trade(accept){
      const c=this.guest
      if(!c || typeof accept!=='boolean'||(accept && c.cost>this.hours))return false
      this.history.push({c,accept,parent:this.cursor,tail:this.shelf.tail})
      this.line.take()
      if(accept){this.shelf.push(c);this.hours-=c.cost;this.light+=c.value}
      this.cursor=this.cursor.children[+accept]??=branch()
      this.cursor.ending=this.ending?.[0]
      return true
    }
    undo(){
      const r=this.history.pop()
      if(!r)return false
      this.cursor=r.parent
      this.line.putBack(r.c)
      if(r.accept){
        this.hours+=r.c.cost;this.light-=r.c.value
        this.shelf.tail=r.tail
        if(r.tail)r.tail.next=null
        else this.shelf.head=null
        this.shelf.size--
      }
      return true
    }
    branches(){
      const paths=[]
      function visit(node,p){
        if(!node.children.some(Boolean))paths.push(p)
        node.children.forEach((child,i)=>{if(child)visit(child,p+i)})
      }
      visit(this.root,'')
      return paths
    }
    save(){return JSON.stringify({v:1,path:this.path,branches:this.branches()})}
    static load(text){
      const s=JSON.parse(text)
      const g=new Game()
      if(s?.v!==1||!Array.isArray(s.branches)||s.branches.length>64)throw Error('无效存档')
      for(const path of [...s.branches,s.path]){
        if(typeof path!=='string'||!/^[01]{0,6}$/.test(path))throw Error('路径无效')
        while(g.undo()){}
        for(const x of path)if(!g.trade(x==='1'))throw Error('时数不足')
      }
      return g
    }
  }
  return {Game,cast,edges,index,route,search,plan,endings}
})()
if(typeof module!=='undefined')module.exports=Pawn

