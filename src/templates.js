const libraryKey='sketchleaf:templates:1'
function templateCatalog(){
  return [
    {id:'list',cat:'ds',name:tr('链表','Linked list'),kw:'linked list node next pointer 链表 指针'},
    {id:'tree',cat:'ds',name:tr('二叉树','Binary tree'),kw:'binary tree bst heap 二叉树 树'},
    {id:'array',cat:'ds',name:tr('数组与双指针','Array & pointers'),kw:'array sliding window two pointer 数组 滑动窗口 双指针'},
    {id:'stackqueue',cat:'ds',name:tr('栈与队列','Stack & queue'),kw:'stack queue lifo fifo 栈 队列'},
    {id:'hash',cat:'ds',name:tr('哈希表','Hash table'),kw:'hash map bucket 哈希表 散列'},
    {id:'graph',cat:'ds',name:tr('状态机 / 图','FSM & graph'),kw:'fsm state machine graph 状态机 图'},
    {id:'flow',cat:'sys',name:tr('流程图','Flowchart'),kw:'flowchart process decision 流程图 决策'},
    {id:'arch',cat:'sys',name:tr('Web 架构','Web architecture'),kw:'web architecture api cache redis db 架构 服务'},
    {id:'layered',cat:'sys',name:tr('分层架构','Layered architecture'),kw:'layered tier mvc clean architecture 分层 架构 三层'},
    {id:'sequence',cat:'sys',name:tr('时序图','Sequence diagram'),kw:'sequence http request response 时序图 交互'},
    {id:'memory',cat:'sys',name:tr('内存布局','Memory layout'),kw:'memory stack heap bss code 内存 堆栈'},
    {id:'mindmap',cat:'note',name:tr('思维导图','Mind map'),kw:'mind map brainstorm topic branch 思维导图 脑图'},
    {id:'matrix2x2',cat:'note',name:tr('2×2 对比矩阵','2×2 matrix'),kw:'matrix quadrant swot compare 矩阵 象限 对比'},
    {id:'cornell',cat:'note',name:tr('康奈尔笔记框','Cornell notes frame'),kw:'cornell note cue summary study 康奈尔 笔记 复盘'}
  ]
}
function diagram(type,ctx){
  const lines=[]
  const stroke=(points,group,color=colors[0],extra={})=>{
    const l={id:memberId(group),points,color,width:4,...extra}
    lines.push(l)
    return l
  }
  const writeAt=(cx,cy,text,group=null,{size=24,color=colors[0]}={})=>{
    const rows=text.split('\n')
    ctx.save();ctx.font=size+'px sans-serif'
    const w=Math.ceil(Math.max(...rows.map(s=>ctx.measureText(s).width)))+4
    ctx.restore()
    const h=Math.round(size*1.35)*rows.length
    const left=Math.round(cx-w/2),top=Math.round(cy-h/2)
    return stroke([[left,top],[left+w,top+h]],group,color,{text,size,width:1})
  }
  const node=(x,y,label,shape='rect',opts={})=>{
    const key=opts.group===null?null:(opts.group||newGroup())
    const w=opts.w||(shape==='oval'?104:shape==='diamond'?160:196)
    const h=opts.h||(shape==='oval'?104:shape==='diamond'?116:opts.split?148:88)
    const extra={}
    if(opts.fill)extra.fill=opts.fill
    if(opts.rx&&shape==='rect')extra.rx=opts.rx
    if(opts.dash)extra.dash=opts.dash
    if(opts.width)extra.width=opts.width
    const box=stroke(geometry(shape,[Math.round(x-w/2),Math.round(y-h/2)],[Math.round(x+w/2),Math.round(y+h/2)]),key,opts.color||colors[0],extra)
    const size=opts.size||(shape==='oval'?24:24)
    if(opts.split){
      stroke([[Math.round(x-w/2),y],[Math.round(x+w/2),y]],key,opts.color||colors[0])
      writeAt(x,y-Math.round(h/4),label,key,{size})
      writeAt(x,y+Math.round(h/4),opts.bottom||'next',key,{size:opts.bottomSize||size,color:colors[1]})
    }else if(label){
      writeAt(x,y,label,key,{size,color:opts.textColor||colors[0]})
    }
    return box
  }
  const edge=(a,b,i=1,j=3,opts={})=>{
    const g=opts.label?newGroup():null
    const pts=routed(ports(a)[i],ports(b)[j],opts.route||'direct',opts.heads||'end',opts.bend)
    const extra={link:a.id+i+':'+b.id+j}
    if(opts.dash)extra.dash=opts.dash
    if(opts.width)extra.width=opts.width
    const l=stroke(pts,g,opts.color||colors[1],extra)
    if(opts.label){
      const info=routeInfo(l)
      const c=info?edgeLabelCenter(info):midPoint(ports(a)[i],ports(b)[j]).map(Math.round)
      writeAt(c[0],c[1],opts.label,g,{size:opts.labelSize||18,color:opts.color||colors[1]})
    }
    return l
  }
  const freeEdge=(start,end,opts={})=>{
    const g=opts.label?newGroup():null
    const pts=routed(start,end,opts.route||'direct',opts.heads||'end',opts.bend)
    const extra={}
    if(opts.dash)extra.dash=opts.dash
    if(opts.width)extra.width=opts.width
    const l=stroke(pts,g,opts.color||colors[1],extra)
    if(opts.label){
      const info=routeInfo(l)
      const c=info?edgeLabelCenter(info):midPoint(start,end).map(Math.round)
      writeAt(c[0],c[1],opts.label,g,{size:opts.labelSize||18,color:opts.color||colors[1]})
    }
    return l
  }
  if(type==='tree'){
    const vals=[8,4,12,2,6,10,14]
    const nodes=[[600,104],[348,312],[852,312],[184,520],[476,520],[724,520],[1016,520]]
      .map(([x,y],i)=>node(x,y,String(vals[i]),'oval',{w:104,h:104,fill:i===0?'#dbeafe':'#e2e8f0',size:32}))
    for(let i=1;i<nodes.length;i++)edge(nodes[(i-1)>>1],nodes[i],2,0)
  }else if(type==='list'){
    const nodes=[230,600,970].map(x=>node(x,320,'data','rect',{w:206,h:156,rx:12,fill:'#dbeafe',split:true,bottom:'next'}))
    edge(nodes[0],nodes[1]);edge(nodes[1],nodes[2])
  }else if(type==='array'){
    const vals=['3','1','4','1','5','9']
    const startX=180,cellW=140,cy=320
    for(let i=0;i<vals.length;i++){
      const x=startX+i*cellW
      const inWin=i>=1&&i<=3
      node(x,cy,vals[i],'rect',{w:cellW,h:108,fill:inWin?'#fef3c7':'#e2e8f0',size:32})
      writeAt(x,cy+86,String(i),null,{size:24,color:colors[1]})
    }
    writeAt(startX+cellW,136,'L',null,{size:24,color:colors[2]})
    freeEdge([startX+cellW,164],[startX+cellW,252],{color:colors[2]})
    writeAt(startX+3*cellW,136,'R',null,{size:24,color:colors[3]})
    freeEdge([startX+3*cellW,164],[startX+3*cellW,252],{color:colors[3]})
    writeAt(startX+2*cellW,486,tr('滑动窗口 [L, R]','Window [L, R]'),null,{size:24,color:colors[0]})
  }else if(type==='stackqueue'){
    writeAt(260,72,tr('栈 Stack (LIFO)','Stack (LIFO)'),null,{size:24,color:colors[0]})
    const stackVals=['Frame 3','Frame 2','Frame 1']
    for(let i=0;i<3;i++)node(260,210+i*108,stackVals[i],'rect',{w:210,h:84,rx:12,fill:i===0?'#ede9fe':'#dbeafe',size:24})
    freeEdge([96,210],[146,210],{color:colors[2]})
    writeAt(62,210,'top',null,{size:24,color:colors[2]})
    freeEdge([210,104],[210,156],{color:colors[3],label:'push'})
    freeEdge([310,156],[310,104],{color:colors[2],label:'pop'})
    writeAt(820,176,tr('队列 Queue (FIFO)','Queue (FIFO)'),null,{size:24,color:colors[0]})
    const qVals=['A','B','C']
    for(let i=0;i<3;i++)node(680+i*140,320,qVals[i],'rect',{w:124,h:96,rx:12,fill:'#d1fae5',size:32})
    freeEdge([490,320],[604,320],{color:colors[3],label:'in'})
    freeEdge([1036,320],[1150,320],{color:colors[2],label:'out'})
    writeAt(680,406,'front',null,{size:18,color:colors[1]})
    writeAt(960,406,'rear',null,{size:18,color:colors[1]})
  }else if(type==='hash'){
    writeAt(200,66,tr('桶 Buckets','Buckets'),null,{size:24,color:colors[0]})
    const buckets=[0,1,2,3].map(i=>node(200,164+i*116,String(i),'rect',{w:120,h:88,rx:12,fill:'#e2e8f0',size:24}))
    const n1=node(560,280,'k1 : v1','rect',{w:184,h:80,rx:12,fill:'#dbeafe',size:24})
    const n2=node(910,280,'k2 : v2','rect',{w:184,h:80,rx:12,fill:'#dbeafe',size:24})
    const n3=node(560,512,'k3 : v3','rect',{w:184,h:80,rx:12,fill:'#d1fae5',size:24})
    edge(buckets[1],n1,1,3);edge(n1,n2,1,3);edge(buckets[3],n3,1,3)
    writeAt(740,126,'hash(key) % 4',null,{size:24,color:colors[1]})
  }else if(type==='graph'){
    const idle=node(180,320,'Idle','oval',{w:120,h:120,fill:'#e2e8f0',size:24})
    const run=node(540,190,'Run','oval',{w:120,h:120,fill:'#dbeafe',size:24})
    const done=node(960,190,'Done','oval',{w:120,h:120,fill:'#d1fae5',size:24})
    const err=node(740,470,'Err','oval',{w:120,h:120,fill:'#fee2e2',size:24})
    edge(idle,run,0,3,{label:'start'})
    edge(run,done,1,3,{label:'ok',color:colors[3]})
    edge(run,err,2,0,{label:'fail',color:colors[2]})
    edge(err,idle,3,2,{route:'arc',label:'retry',color:colors[1]})
  }else if(type==='arch'){
    const client=node(170,320,'Client','rect',{w:176,h:96,rx:12,fill:'#dbeafe',size:24})
    const api=node(540,320,'API Server','rect',{w:206,h:104,rx:12,fill:'#ede9fe',size:24})
    const cache=node(980,176,'Cache\n(Redis)','rect',{w:200,h:108,rx:12,fill:'#fef3c7',size:24})
    const db=node(980,464,'Database\n(SQL)','rect',{w:200,h:108,rx:12,fill:'#d1fae5',size:24})
    edge(client,api,1,3,{heads:'both',label:'HTTP'})
    edge(api,cache,1,3,{heads:'both',label:'Hit',color:colors[3]})
    edge(api,db,1,3,{heads:'both',label:'Query',color:colors[1]})
  }else if(type==='sequence'){
    const xs=[200,600,1000]
    const names=['Client','Server','DB']
    const fills=['#dbeafe','#ede9fe','#d1fae5']
    for(let i=0;i<3;i++){
      node(xs[i],96,names[i],'rect',{w:172,h:72,rx:12,fill:fills[i],size:24})
      stroke([[xs[i],136],[xs[i],580]],null,colors[0],{dash:1,width:2})
    }
    freeEdge([200,224],[600,224],{label:'1. Request',color:colors[1]})
    freeEdge([600,316],[1000,316],{label:'2. Query',color:colors[1]})
    freeEdge([1000,416],[600,416],{dash:1,label:'3. Rows',color:colors[3]})
    freeEdge([600,516],[200,516],{dash:1,label:'4. 200 OK',color:colors[3]})
  }else if(type==='memory'){
    writeAt(210,104,'0xFFFF...',null,{size:18,color:colors[1]})
    writeAt(210,560,'0x0000...',null,{size:18,color:colors[1]})
    node(600,126,'Stack','rect',{w:360,h:96,rx:12,fill:'#fef3c7',size:24})
    freeEdge([600,180],[600,248],{color:colors[2],label:tr('向下增长','grows down')})
    freeEdge([600,356],[600,288],{color:colors[3],label:tr('向上增长','grows up')})
    node(600,404,'Heap','rect',{w:360,h:88,rx:12,fill:'#d1fae5',size:24})
    node(600,498,'Data / BSS','rect',{w:360,h:72,fill:'#dbeafe',size:24})
    node(600,574,'Text (Code)','rect',{w:360,h:72,fill:'#e2e8f0',size:24})
  }else if(type==='layered'){
    const ui=node(600,124,tr('表现层 · UI / API Gateway','Presentation · UI / Gateway'),'rect',{w:620,h:92,rx:12,fill:'#dbeafe',size:24})
    const biz=node(600,312,tr('业务层 · Domain / Services','Application · Domain Services'),'rect',{w:620,h:92,rx:12,fill:'#ede9fe',size:24})
    const data=node(600,500,tr('数据层 · Storage / Cache / MQ','Infrastructure · DB / Cache / MQ'),'rect',{w:620,h:92,rx:12,fill:'#d1fae5',size:24})
    edge(ui,biz,2,0,{route:'stepV',heads:'both',label:tr('请求 / 响应','DTO / RPC')})
    edge(biz,data,2,0,{route:'stepV',heads:'both',label:tr('读写 / 事件','SQL / Events'),color:colors[3]})
  }else if(type==='mindmap'){
    const root=node(600,320,tr('核心主题','Core Topic'),'rect',{w:216,h:96,rx:24,fill:'#dbeafe',size:24})
    const b1=node(220,160,tr('要点一','Branch 1'),'rect',{w:184,h:72,rx:12,fill:'#fef3c7',size:24})
    const b2=node(220,480,tr('要点二','Branch 2'),'rect',{w:184,h:72,rx:12,fill:'#d1fae5',size:24})
    const b3=node(980,160,tr('要点三','Branch 3'),'rect',{w:184,h:72,rx:12,fill:'#ede9fe',size:24})
    const b4=node(980,480,tr('要点四','Branch 4'),'rect',{w:184,h:72,rx:12,fill:'#fee2e2',size:24})
    edge(root,b1,3,1,{route:'arc',heads:'none',color:colors[1]})
    edge(root,b2,3,1,{route:'reverse',heads:'none',color:colors[3]})
    edge(root,b3,1,3,{route:'reverse',heads:'none',color:colors[1]})
    edge(root,b4,1,3,{route:'arc',heads:'none',color:colors[2]})
  }else if(type==='matrix2x2'){
    freeEdge([600,580],[600,56],{color:colors[0]})
    freeEdge([120,320],[1080,320],{color:colors[0]})
    writeAt(600,34,tr('高影响','High Impact'),null,{size:18,color:colors[1]})
    writeAt(1050,352,tr('高紧急','High Urgency'),null,{size:18,color:colors[2]})
    node(360,188,tr('重要不紧急','Plan'),'rect',{w:340,h:176,rx:12,fill:'#dbeafe',size:24})
    node(840,188,tr('重要且紧急','Do First'),'rect',{w:340,h:176,rx:12,fill:'#fee2e2',size:24})
    node(360,452,tr('不重要不紧急','Eliminate'),'rect',{w:340,h:176,rx:12,fill:'#e2e8f0',size:24})
    node(840,452,tr('紧急不重要','Delegate'),'rect',{w:340,h:176,rx:12,fill:'#fef3c7',size:24})
  }else if(type==='cornell'){
    node(600,76,tr('主题 / 日期','Topic / Date'),'rect',{w:1040,h:76,rx:12,fill:'#dbeafe',size:24})
    node(216,314,tr('线索 / 问题','Cues / Questions'),'rect',{w:272,h:360,rx:12,fill:'#fef3c7',size:24})
    node(744,314,tr('核心笔记','Main Notes'),'rect',{w:752,h:360,rx:12,fill:'#e2e8f0',size:24})
    node(600,564,tr('总结与行动项','Summary & Takeaways'),'rect',{w:1040,h:104,rx:12,fill:'#d1fae5',size:24})
  }else{
    const start=node(150,250,tr('开始','Start'),'oval',{w:124,h:84,fill:'#d1fae5',size:24})
    const action=node(410,250,tr('处理','Process'),'rect',{w:168,h:88,rx:12,fill:'#dbeafe',size:24})
    const check=node(720,250,tr('条件?','Check?'),'diamond',{w:176,h:126,fill:'#fef3c7',size:24})
    const end=node(1040,250,tr('结束','End'),'oval',{w:124,h:84,fill:'#d1fae5',size:24})
    edge(start,action,1,3)
    edge(action,check,1,3)
    edge(check,end,1,3,{label:'Yes',color:colors[3]})
    edge(check,action,2,2,{route:'arc',label:'No',color:colors[2]})
  }
  return lines
}
