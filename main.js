const {Plugin, PluginSettingTab, Setting, getLanguage, MarkdownRenderChild, Notice, TFile, setIcon} = require('obsidian')
const currentDoc=()=>window.activeDocument||window.document
const hostChinese=()=>(getLanguage?.()||currentDoc().documentElement.lang||navigator.language).toLowerCase().startsWith('zh')
const chinese=hostChinese()
const settingsLanguageKey='sketchleaf:settings-language'
function settingsLocale(plugin){
  const saved=localInput(plugin,settingsLanguageKey)
  const value=saved==='zh'||saved==='en'?saved:'auto'
  const zh=value==='auto'?hostChinese():value==='zh'
  return {value,chinese:zh,tr:(cn,en)=>zh?cn:en,t:key=>zh?key:english[key]??key}
}
const english={
  '文本框':'Text box','输入文字':'Type here','字号':'Font size','文字颜色':'Text color','保存文字':'Save text','删除文字':'Delete text',
  '画板已变化，请重新打开文本框':'Board changed. Reopen the text box.',
  '适应全部':'Fit all','平移画布':'Pan board','文字与自由画布':'Text and free canvas',
  "坐标异常": "Invalid coordinates",
  "压感异常": "Invalid pressure",
  "坐标超出画板": "Coordinates outside board",
  "文件格式已改变，停止写入": "Unexpected SVG format. Saving stopped",
  "正在读取": "Loading",
  "保存中": "Saving",
  "等待画板文件同步": "Waiting for the board file to sync",
  "已存本地": "Saved locally",
  "未保存 · ": "Unsaved · ",
  " · 重试": " · Retry",
  "墨黑": "Black",
  "蓝色": "Blue",
  "红色": "Red",
  "绿色": "Green",
  "点阵": "Dots",
  "方格": "Grid",
  "横线": "Ruled",
  "白纸": "Plain",
  "书写": "Draw",
  "图形": "Shapes",
  "画笔": "Pen",
  "荧光笔": "Highlighter",
  "整笔擦除": "Stroke eraser",
  "局部擦除": "Partial eraser",
  "框选笔迹": "Box select",
  "套索选择": "Lasso select",
  "手绘识别": "Recognize shapes",
  "吸附连接箭头": "Snap connector",
  "直线": "Line",
  "箭头": "Arrow",
  "矩形": "Rectangle",
  "椭圆": "Ellipse",
  "撤销": "Undo",
  "重做": "Redo",
  "放大书写": "Expand board",
  "退出大画板": "Exit expanded view",
  "完成编辑": "Finish editing",
  "完成": "Done",
  "滚动笔记": "Pan",
  "切换笔粗": "Change stroke width",
  "复制选中笔迹": "Duplicate selection",
  "删除选中笔迹": "Delete selection",
  "切换纸张": "Change paper",
  "缩放画布": "Zoom",
  "向下加长画布": "Extend board",
  "设备已连接": "Device already connected",
  "请将两端升级至 0.19.1 或更高版本": "Update both devices to 0.19.1 or later",
  "请先完成当前画板的编辑和保存": "Finish editing and saving the current board first",
  "实时编辑": "Live editing",
  "重新读取或重试保存": "Reload or retry saving",
  "编辑画板": "Edit board",
  "编辑": "Edit",
  "手写画板": "Drawing board",
  "发送中 · ": "Sharing · ",
  "细": "Fine",
  "中": "Medium",
  "粗": "Bold",
  "柠檬黄": "Yellow",
  "天蓝": "Sky blue",
  "粉色": "Pink",
  "薄荷绿": "Mint",
  "拖动选区 · ": "Drag selection · ",
  " 笔": " selected",
  "圈住整笔": "Circle whole strokes",
  "框住整笔": "Enclose whole strokes",
  "画板数据无效": "Invalid board",
  "笔迹无效": "Invalid stroke",
  "连接已结束": "Session ended",
  "配对超时，请重新发起": "Pairing timed out. Start again",
  "连接已断开": "Disconnected",
  "无效的画板数据，已断开": "Invalid preview data. Disconnected",
  "画板超出实时编辑容量，仍可使用文件同步": "Board too large for live preview. Use file sync instead",
  "实时发送中断": "Preview interrupted",
  "会话已关闭": "Session closed",
  "设备连接数据不完整": "Incomplete connection data",
  "请在两端打开同一张画板": "Open the same board on both devices",
  "连接信息不匹配": "Invalid connection data",
  "取消": "Cancel",
  "本机双端连接超时": "Local peer timeout",
  "画布尺寸": "Canvas dimensions",
  "默认收起": "Collapsed view",
  "阅读防误触": "View mode",
  "展开菜单": "Toolbar",
  "图形分组": "Shape tools",
  "压感与平滑": "Pressure and smoothing",
  "收起、编辑、完成、压感、平滑、局部擦除": "editing, pressure, smoothing, erasing",
  "套索": "Lasso",
  "加长": "Extension",
  "缩放": "Zoom",
  "、套索、加长、缩放": ", lasso, extension, zoom",
  "手绘矩形": "Rectangle detection",
  "手绘椭圆": "Ellipse detection",
  "端点吸附": "Snapping",
  "连接跟随": "Connector tracking",
  "、识别、连接跟随": ", shapes, connectors",
  "、WebRTC 双端收发": ", WebRTC",
  " 自检通过 · ": " checks passed · ",
  "Sketchleaf 自检失败 · ": "Sketchleaf checks failed · ",
  "正文已变化，请手动插入画板代码块 ": "Note changed. Insert this sketchleaf block ID manually: ",
  "画板插入失败 · ": "Could not insert board · ",
  "插入画板": "Insert drawing board",
  "画板编号无效": "Invalid board ID"
}
const t=key=>chinese?key:english[key]??key
const folder = 'Sketchleaf'
const colors = ['#233048','#2563eb','#dc4545','#05856c']
const darkFills = {'#e2e8f0':'#2c3648','#dbeafe':'#1e3a5f','#fee2e2':'#4c1d24','#d1fae5':'#133b2e','#fef3c7':'#453212','#ede9fe':'#322252'}
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2,'0')).join('')
const pathOf = (id,legacy=false) => (legacy?'Inline Ink':folder) + '/' + id + '.svg'
const header = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640" width="1200" height="640" fill="none" stroke-linecap="round" stroke-linejoin="round">\n<rect width="1200" height="640" fill="white"/>\n'
const dashPatterns=[[],[18,12],[1,12]]
function isRectShape(l){
  const p=l?.points
  return !!(l&&!l.text&&!l.widths&&!l.marker&&p?.length===5&&p[0][0]===p[4][0]&&p[0][1]===p[4][1]&&
    p[0][1]===p[1][1]&&p[1][0]===p[2][0]&&p[2][1]===p[3][1]&&p[3][0]===p[0][0])
}
function svgLine(l){
  const fillAttr=l.fill?' fill="'+l.fill+'" fill-opacity="0.85"':''
  if(l.rx&&isRectShape(l)){
    const b=bounds([l]),w=round1(b.right-b.left),h=round1(b.bottom-b.top)
    if(w>0&&h>0)return '<rect id="s'+l.id+'" x="'+b.left+'" y="'+b.top+'" width="'+w+'" height="'+h+'" rx="'+l.rx+'"'+fillAttr+' stroke="'+l.color+'" stroke-width="'+l.width+'"'+(l.dash?' stroke-dasharray="'+dashPatterns[l.dash].join(',')+'"':'')+'/>\n'
  }
  const base='<polyline id="s'+l.id+'"'+(l.link?' data-link="'+l.link+'"':'')+fillAttr+' stroke="'+l.color+'" stroke-width="'+l.width+'"'+(l.marker?' stroke-opacity="0.42"':'')+(l.dash?' stroke-dasharray="'+dashPatterns[l.dash].join(',')+'"':'')+' points="'+l.points.join(' ')+'"/>\n'
  if(!l.widths)return base
  return '<g visibility="hidden" data-widths="'+l.widths.join(',')+'">'+base+'</g>\n'+
    l.points.slice(1).map((pt,i)=>'<path stroke="'+l.color+'" stroke-width="'+l.widths[i+1]+'" d="M'+l.points[i]+' L'+pt+'"/>\n').join('')
}
// Keep a fixed-size display surface. Only content bounds affect the SVG extent.
const LIMIT=10000000
const round1=n=>Math.round(n*10)/10
const midPoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
const validCoord=n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=LIMIT&&Math.abs(n*10-Math.round(n*10))<1e-6
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(validCoord)
const cleanText=s=>typeof s==='string'&&s.length>0&&s.length<=2000&&![...s].some(c=>{const n=c.charCodeAt(0);return n<9||n>10&&n<32||n>=65534})
function esc(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function svgText(l){
  const [[x,y],[u,v]]=l.points
  const spans=l.text.split('\n').map((row,i)=>'<tspan x="'+x+'" y="'+(y+l.size+i*Math.round(l.size*1.35))+'">'+esc(row)+'</tspan>').join('')
  return '<text id="s'+l.id+'" data-box="'+[x,y,u,v].join(',')+'" fill="'+l.color+'" font-size="'+l.size+'" font-family="sans-serif" xml:space="preserve">'+spans+'</text>\n'
}
function extent(lines){
  const {left,top,right,bottom}=bounds(lines)
  const x=left<0?Math.floor(left-32):0,y=top<0?Math.floor(top-32):0
  const width=(right>1200?Math.ceil(right+32):1200)-x
  const h=lines.height||640
  return {x,y,width,height:(bottom>h?Math.ceil(bottom+32):h)-y}
}
function encode(lines){
  const {x,y,width,height}=extent(lines)
  const start=x===0&&y===0&&width===1200&&height===(lines.height||640)
    ?header.replaceAll("640",String(height))
    :'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,width,height].join(' ')+'" width="'+width+'" height="'+height+'" data-base="'+(lines.height||640)+'" fill="none" stroke-linecap="round" stroke-linejoin="round">\n<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="white"/>\n'
  return start+lines.map(l=>l.text?svgText(l):svgLine(l)).join('')+'</svg>\n'
}
function smooth(line){
  const points=line.points
  line.points=points.map((p,i)=>i===0||i===points.length-1?p:p.map((v,k)=>round1((points[i-1][k]+v*4+points[i+1][k])/6)))
}
// Subdivide sparse segments, including straight lines, before cutting the stroke.
function cut(line,path,radius,box=bounds([{points:path}])){
  const parts=[]
  let part=null,hit=false
  const r=radius+line.width/2
  if(!overlaps(strokeBounds(line),box,r))return null
  function point(p,w){
    if(inside(box,p,r)&&near(p,{points:path,width:0},r)){
      hit=true;part=null;return
    }
    if(!part){
      part={...line,link:undefined,fill:undefined,rx:undefined,id:uid(),points:[],widths:line.widths?[]:undefined}
      parts.push(part)
    }
    part.points.push(p)
    if(part.widths)part.widths.push(w)
  }
  point(line.points[0],line.widths?.[0])
  for(let i=1;i<line.points.length;i++){
    const [x,y]=line.points[i-1],[u,v]=line.points[i]
    if(Math.min(x,u)>box.right+r||Math.max(x,u)<box.left-r||Math.min(y,v)>box.bottom+r||Math.max(y,v)<box.top-r){
      point([u,v],line.widths?.[i])
      continue
    }
    const n=clamp(Math.ceil(Math.hypot(u-x,v-y)/Math.max(2,r/3)),1,8192)
    for(let j=1;j<=n;j++)point([Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n)],line.widths?.[i])
  }
  if(!hit)return null
  return parts.filter(l=>l.points.length>1)
}
function decode(data) {
  const lines = []
  lines.height=Number(data.match(/viewBox="0 0 1200 (640|1280|1920|2560)"/)?.[1]||640)
  const base=data.match(/data-base="(640|1280|1920|2560)"/)
  if(base)lines.height=Number(base[1])
  const order=new Map()
  for(const m of data.matchAll(/<text id="s([a-f0-9]{24})" data-box="([-0-9,]+)" fill="(#[a-f0-9]{6})" font-size="(18|24|32|40|56|72)" font-family="sans-serif" xml:space="preserve">([^\n]*)<\/text>/g)){
    const [,id,box,color,size,body]=m
    const [x,y,u,v]=box.split(',').map(Number)
    const text=Array.from(body.matchAll(/<tspan [^>]+>([^<]*)<\/tspan>/g),span=>span[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')).join('\n')
    if(!cleanText(text)||!validPoint([x,y])||!validPoint([u,v]))throw Error(t('画板数据无效'))
    lines.push({id,text,color,size:Number(size),width:1,points:[[x,y],[u,v]]})
    order.set(id,m.index)
  }
  for(const match of data.matchAll(/<rect id="s([a-f0-9]{24})" x="(-?\d+(?:\.\d)?)" y="(-?\d+(?:\.\d)?)" width="(\d+(?:\.\d)?)" height="(\d+(?:\.\d)?)" rx="(12|24)"(?: fill="(#[a-f0-9]{6})" fill-opacity="0\.85")? stroke="(#[a-f0-9]{6})" stroke-width="(\d+)"(?: stroke-dasharray="(18,12|1,12)")?\/>/g)){
    const [,id,rxX,rxY,rw,rh,rx,fill,color,width,pattern]=match
    const x=Number(rxX),y=Number(rxY),w=Number(rw),h=Number(rh)
    const pairs=geometry('rect',[x,y],[round1(x+w),round1(y+h)])
    if(!pairs.every(validPoint))throw Error(t('坐标超出画板'))
    order.set(id,match.index)
    lines.push({id,fill:fill||undefined,rx:Number(rx),dash:pattern?(pattern==="18,12"?1:2):undefined,color,width:Number(width),marker:false,points:pairs})
  }
  for (const match of data.matchAll(/(?:<g visibility="hidden" data-widths="([0-9,]+)">)?<polyline id="s([a-f0-9]{24})"(?: data-link="((?:_|[a-f0-9]{24}[0-3]):(?:_|[a-f0-9]{24}[0-3]))")?(?: fill="(#[a-f0-9]{6})" fill-opacity="0\.85")? stroke="(#[a-f0-9]{6})" stroke-width="(\d+)"( stroke-opacity="0\.42")?(?: stroke-dasharray="(18,12|1,12)")? points="([-0-9., ]+)"\/>/g)) {
    const [,pressure,id,link,fill,color,width,opacity,pattern,points]=match
    order.set(id,match.index)
    const pairs = points.split(' ').map(p => p.split(',').map(Number))
    if (pairs.some(p=>p.length!==2 || !p.every(Number.isFinite))) throw Error(t('坐标异常'))
    const widths=pressure?.split(',').map(Number)
    if(widths&&(widths.length!==pairs.length||widths.some(w=>!Number.isInteger(w)||w<1||w>32)))throw Error(t('压感异常'))
    if(!pairs.every(validPoint))throw Error(t('坐标超出画板'))
    lines.push({id,link,fill:fill||undefined,dash:pattern?(pattern==="18,12"?1:2):undefined,widths,color,width:Number(width),marker:!!opacity,points:pairs})
  }
  lines.sort((a,b)=>order.get(a.id)-order.get(b.id))
  if (encode(lines)!==data) throw Error(t('文件格式已改变，停止写入'))
  return lines
}
// Apply only explicit changes. Preserve strokes added by other views or devices.
function apply(lines,change) {

  const removed = new Set(change.remove.map(l=>l.id))
  const result = lines.filter(l=>!removed.has(l.id))
  const ids = new Set(result.map(l=>l.id))
  return Object.assign(result.concat(change.add.filter(l=>!ids.has(l.id))),{height:lines.height||640})
}
const reverse = change => ({add:change.remove,remove:change.add})
class Board {
  constructor(plugin,id,legacy=false) {
    this.plugin=plugin
    this.vault=plugin.app.vault
    this.id=id
    this.legacy=legacy
    this.path=pathOf(id,legacy)
    this.recoveryKey='sketchleaf:unsaved:v1:'+this.path
    this.views=new Set()
    this.disk=[]
    this.outbox=[]
    this.applied=new Set()
    this.pending=[]
    this.undo=[]
    this.redo=[]
    this.status=t('正在读取')
    this.ready=false
  }
  get committedLines(){return this.shared??this.disk}
  get lines(){
    if(!this.localDraft)return this.committedLines
    if(this.draftBase!==this.committedLines){
      this.draftBase=this.committedLines
      this.draftLines=apply(this.draftBase,this.localDraft)
    }
    return this.draftLines
  }
  get draftKey(){return 'sketchleaf:local-draft:v1:'+this.path}
  restoreDraft(){
    if(this.diagnostic||this.draftLoaded)return
    const raw=this.plugin.app.loadLocalStorage?.(this.draftKey)
    if(raw)this.localDraft=validateEdit(JSON.parse(raw))
    this.draftLoaded=true
  }
  storeDraft(){
    try{
      this.plugin.app.saveLocalStorage(this.draftKey,this.localDraft?JSON.stringify(this.localDraft):null)
      this.draftError=false
    }catch{
      if(!this.draftError)new Notice(tr('草稿暂存失败，请在退出前点完成','Draft storage unavailable. Tap Done before leaving.'))
      this.draftError=true
    }
  }
  edit(delta,history=true,ink=false){
    if(this.diagnostic||!(this.localDraft||this.mirror||this.shared||this.plugin.options?.live&&this.plugin.device&&!this.plugin.offline))
      return this.change(delta,history,ink)
    if(history)this.record(delta)
    const draft=this.localDraft??={op:uid(),remove:[],add:[]}
    const removed=new Set(draft.remove.map(l=>l.id))
    for(const l of delta.remove)removed.add(l.id)
    draft.remove=Array.from(removed,id=>({id}))
    draft.add=apply(draft.add,delta)
    this.draftBase=null
    this.storeDraft()
    this.refreshViews()
  }
  submit(){
    const draft=this.localDraft
    if(!draft)return true
    if(this.waiting&&!this.canQueueInk){
      new Notice(tr('草稿已保留，请连接后再点完成','Draft retained. Reconnect and tap Done.'))
      return false
    }
    this.localDraft=this.draftBase=this.draftLines=null
    this.change(draft,false,false,true)
    this.storeDraft()
    return true
  }
  record(delta){
    this.undo.push(delta)
    if(this.undo.length>80)this.undo.shift()
    this.redo=[]
  }
  set lines(value){this.disk=value}
  get waiting(){return this.mirror?!this.mirror.sender&&!this.mirror.lines:!!this.shared}
  get canQueueInk(){
    const device=this.plugin.device
    return !!(this.ready&&this.shared&&device?.queueId&&!device.sender&&this.plugin.options.live&&
      !this.plugin.offline&&this.queueKey==='sketchleaf:pending:'+device.queueId+':'+this.path)
  }
  // A client never races the host to write the same SVG. Keep unacknowledged
  // operations local, scoped to the paired room and board, across reloads.
  join(session){
    const room=this.plugin.device?.queueId||session.link?.room
    const key=room?'sketchleaf:pending:'+room+':'+this.path:null
    if(key!==this.queueKey){
      this.queueKey=key
      this.outbox=[]
      if(key)try{
        const raw=this.plugin.app.loadLocalStorage(key)
        if(raw)this.outbox=JSON.parse(raw).map(validateEdit)
      }catch{new Notice(tr('未能恢复待同步改动','Cannot restore pending changes'))}
    }
    const index=this.outbox.findIndex(d=>d.op===session.ack)
    if(index>=0){
      for(const d of this.outbox.splice(0,index+1))session.sent?.delete(d.op)
      this.persist()
    }
    // Receipt allows optimistic display, but only a disk acknowledgement
    // above can remove an operation from the persistent replay queue.
    const seen=this.outbox.findIndex(d=>d.op===session.received)
    this.shared=this.outbox.slice(seen+1).reduce(apply,session.lines)
    session.sendNext(this)
  }
  persist(){
    if(!this.queueKey)return
    try{this.plugin.app.saveLocalStorage(this.queueKey,this.outbox.length?JSON.stringify(this.outbox):null)}
    catch{new Notice(tr('待同步改动只保留在内存，请勿退出','Pending edits are in memory only. Keep this app open.'))}
  }
  restorePending(){
    if(this.recoveryLoaded||this.diagnostic)return
    const raw=this.plugin.app.loadLocalStorage?.(this.recoveryKey)
    if(raw){
      try{
        const edits=JSON.parse(raw).map(({remove,add})=>{
          if(!Array.isArray(remove)||!remove.every(validId)||!Array.isArray(add)||!add.every(l=>validId(l?.id)))throw Error()
          return {remove:remove.map(id=>({id})),add:decode(encode(add))}
        })
        this.pending.unshift(...edits)
      }catch{throw Error(tr('本机恢复记录损坏，已停止写入','Invalid recovery data. Saving stopped'))}
    }
    this.recoveryLoaded=true
  }
  journal(){
    if(!this.recoveryLoaded||this.diagnostic)return
    try{
      const data=this.pending.map(({remove,add})=>({remove:remove.map(l=>l.id),add}))
      this.plugin.app.saveLocalStorage(this.recoveryKey,data.length?JSON.stringify(data):null)
      this.journalError=false
    }catch{
      if(!this.journalError)new Notice(tr('本机恢复记录更新失败，请确认画板已保存后再退出','Recovery storage unavailable. Verify the board is saved before closing.'))
      this.journalError=true
    }
  }
  leave(){
    if(this.shared&&!this.error&&!this.outbox.length&&!this.writing&&encode(this.disk)===encode(this.shared))this.shared=null
  }
  get mirror(){
    const session=this.plugin.session
    return session?.streams?.get(this.path)
  }
  render() { this.mirror?.publish(); this.refreshViews() }
  refreshViews(){
    for(const view of this.views)view.draw(true)
  }
  get inking(){
    for(const v of this.views)if(v.inkPause||v.active?.pen&&v.active.startedAsInk)return true
    return false
  }
  get writing(){
    for(const v of this.views)if(v.active?.pen&&v.active.startedAsInk)return true
    return false
  }
  // Keep the live channel moving. Only the expensive file write waits for
  // a pause between words. Bound the delay for uninterrupted handwriting.
  scheduleInk(){
    const now=Date.now()
    this.inkDeadline??=now+3000
    window.clearTimeout(this.inkTimer)
    const flush=()=>{
      if(this.writing&&Date.now()<this.inkDeadline){
        this.inkTimer=window.setTimeout(flush,80)
      }else this.sync()
    }
    this.inkTimer=window.setTimeout(flush,Math.min(600,Math.max(0,this.inkDeadline-now)))
  }
  change(delta,history=true,batchInk=false,submitted=false) {
    const queue=this.waiting&&this.canQueueInk&&(submitted||batchInk&&!delta.remove.length)
    if(this.waiting&&!queue)return
    const peer=this.mirror
    if(peer&&!peer.sender&&!this.shared)this.join(peer)
    if(history)this.record(delta)
    if(queue||peer&&!peer.sender){
      this.outbox.push({remove:delta.remove.map(({id})=>({id})),add:delta.add,op:uid()})
      this.persist()
      this.shared=apply(this.shared,delta)
      if(peer?.lines)peer.sendNext(this)
      this.render()
      return
    }
    if(peer){
      // Retain touched IDs during a live session if file sync replays an older SVG.
      peer.touched??=new Map()
      for(const l of delta.remove)peer.touched.set(l.id,null)
      for(const l of delta.add)peer.touched.set(l.id,l)
    }
    this.lines=apply(this.committedLines,delta)
    this.pending.push(delta)
    this.journal()
    this.status=t('保存中')
    this.render()
    // Journal each stroke immediately. Share one SVG write across rapid pen
    // lifts, without postponing the first stroke indefinitely.
    if(batchInk&&this.recoveryLoaded&&!this.journalError&&!this.error){
      if(peer)this.scheduleInk()
      else if(!this.busy){
        this.inkDeadline??=Date.now()+1500
        if(!this.inkTimer){
          const flush=()=>{
            if(this.writing&&Date.now()<this.inkDeadline)this.inkTimer=window.setTimeout(flush,80)
            else this.sync()
          }
          this.inkTimer=window.setTimeout(flush,240)
        }
      }else this.sync()
    }else this.sync()
  }
  mergeTouched(lines){
    const touched=this.mirror?.touched
    if(!touched?.size)return lines
    const ids=new Set(lines.map(l=>l.id))
    const remove=lines.filter(l=>touched.get(l.id)===null)
    const add=Array.from(touched.values()).filter(l=>l&&!ids.has(l.id))
    return remove.length||add.length?apply(lines,{remove,add}):lines
  }
  async sync() {
    window.clearTimeout(this.inkTimer)
    this.inkTimer=null
    this.inkDeadline=null
    if(this.busy) { this.again=true; return }
    this.busy=true
    do {
      this.again=false
      try {
        this.restoreDraft()
        this.restorePending()
        const batch=this.pending.slice()
        const file=this.vault.getAbstractFileByPath(this.path)
        if(!(file instanceof TFile)) throw Error(t('等待画板文件同步'))
        let data,saved
        if(!batch.length){
          data=await this.vault.read(file)
          // A local write also triggers a vault modify event.
          if(data===this.savedData&&this.savedLines)saved=this.savedLines
          else {
            const original=decode(data)
            const merged=this.mergeTouched(original)
            if(merged===original)saved=original
          }
        }
        if(!saved){
          let candidate,encoded
          data=await this.vault.process(file,old=>{
            const base=old===this.savedData&&this.savedLines?this.savedLines:decode(old)
            candidate=batch.reduce(apply,this.mergeTouched(base))
            encoded=encode(candidate)
            return encoded
          })
          // Preserve stable stroke references only for exactly our own bytes.
          saved=data===encoded&&candidate?candidate:decode(data)
        }
        this.savedData=data
        this.savedLines=saved
        if(batch.length){
          this.pending.splice(0,batch.length)
          this.mirror?.committed?.(batch)
          this.journal()
        }
        this.lines=this.pending.reduce(apply,saved)
        this.error=false
        if(this.mirror&&!this.mirror.sender&&this.mirror.lines)this.join(this.mirror)
        else this.leave()
        this.ready=true
        this.status=this.pending.length?t('保存中'):t('已存本地')
      } catch(e) {
        this.status=(this.pending.length?t('未保存 · '):'')+e.message+t(' · 重试')
        this.error=true
        this.again=false
        console.warn('Sketchleaf',e)
      }
      this.render()
    } while(!this.inkTimer&&(this.again || (!this.error && this.pending.length)))
    this.busy=false
    this.release()
  }
  release() {
    if(this.views.size||this.busy||this.pending.length||this.outbox.length||this.draftError)return
    if(this.mirror?.sender||this.mirror?.remoteOpen)return
    if(this.mirror)this.plugin.session.unwatch(this)
    if(this.plugin.boards.get(this.path)===this)this.plugin.boards.delete(this.path)
  }
}
function near([x,y],line,radius) {
  if(line.text)return inside(bounds([line]),[x,y],radius)
  return line.points.some(([a,b],i,p)=>{
    const [c,d]=p[i+1]||p[i]
    const dx=c-a, dy=d-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
    return Math.hypot(x-a-t*dx,y-b-t*dy)<=radius+line.width/2
  })
}
const paths=['line','arrow','curve']
const shapes=[...paths,'rect','oval']
// Store free routes as ordinary polylines so existing SVG readers can open them.
function routed(start,end,route,heads,bend){
  const [x,y]=start,[u,v]=end,dx=u-x,dy=v-y
  const point=(a,b)=>[a,b].map(n=>clamp(Math.round(n),-LIMIT,LIMIT))
  let body=[start,end]
  if(route==='arc'||route==='reverse'){
    const direction=route==='arc'?1:-1
    body=Array.from({length:49},(_,i)=>{
      // Keep numerators integral so translating by a whole unit cannot flip a half-pixel tie.
      const k=i*(48-i)
      const bx=bend?4*bend[0]:direction*dy,by=bend?4*bend[1]:-direction*dx
      return point(x+Math.round((dx*i*48+bx*k)/2304),y+Math.round((dy*i*48+by*k)/2304))
    })
  }else if(route==='horizontal')body=[start,[u,y],end]
  else if(route==='vertical')body=[start,[x,v],end]
  else if(route==='step'){
    const mid=Math.round((x+u)/2)
    body=[start,[mid,y],[mid,v],end]
  }
  // Use the tangent at each tip, including when an elbow segment collapses.
  function tip(points){
    const [a,b]=points[0]
    const near=points.find(([i,j])=>i!==a||j!==b)
    if(!near)return []
    const angle=Math.atan2(near[1]-b,near[0]-a)
    const length=Math.min(26,Math.hypot(dx,dy)*.28,body.length===49?Infinity:Math.hypot(near[0]-a,near[1]-b)*.7)
    return [point(a+length*Math.cos(angle-.48),b+length*Math.sin(angle-.48)),points[0],point(a+length*Math.cos(angle+.48),b+length*Math.sin(angle+.48))]
  }
  const first=heads==='both'||heads==='start'?tip(body):[]
  const last=heads==='both'||heads==='end'?tip(body.slice().reverse()):[]
  return [...first,...body,...last]
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
function geometry(mode,start,end,height=640) {
  const [x,y]=start,[u,v]=end
  if(mode==='rect')return [start,[u,y],end,[x,v],start]
  if(mode==='oval')return Array.from({length:81},(_,i)=>{
    const angle=i*Math.PI/40
    return [Math.round((x+u+(u-x)*Math.cos(angle))/2),Math.round((y+v+(v-y)*Math.sin(angle))/2)]
  })
  if(mode==='arrow'){
    const theta=Math.atan2(v-y,u-x),len=Math.min(26,Math.hypot(v-y,u-x)*0.35)
    const wing=d=>[clamp(Math.round(u-len*Math.cos(theta+d)),-LIMIT,LIMIT),clamp(Math.round(v-len*Math.sin(theta+d)),-LIMIT,LIMIT)]
    return [start,end,wing(.48),end,wing(-.48)]
  }
  return [start,end]
}
function bounds(lines) {
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for(const l of lines)for(const [x,y] of l.points){
    left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)
  }
  return {left,top,right,bottom}
}
// Committed strokes are replaced on edit. Never cache a mutable draft.
const strokeBoxes=new WeakMap()
function strokeBounds(line){
  let box=strokeBoxes.get(line.points)
  if(!box){
    box=bounds([line])
    strokeBoxes.set(line.points,box)
  }
  return box
}
function overlaps(a,b,pad){
  return a.right+pad>=b.left&&a.left-pad<=b.right&&a.bottom+pad>=b.top&&a.top-pad<=b.bottom
}
function inside({left,top,right,bottom},[x,y],pad=0){
  return x>=left-pad&&x<=right+pad&&y>=top-pad&&y<=bottom+pad
}
function offset(lines,dx,dy,height=640){
  const {left,top,right,bottom}=bounds(lines)
  return [clamp(dx,-LIMIT-left,LIMIT-right),clamp(dy,-LIMIT-top,LIMIT-bottom)]
}
const penNames=['墨黑','蓝色','红色','绿色']
const pens=penNames.map(t)
const markers=['#ffd426','#51cefc','#ff7aaf','#58de93']
const paperNames=['点阵','方格','横线','白纸']
const papers=paperNames.map(t)
function recognizeArrow(points,height){
  if(points.length<5)return null
  const start=points[0]
  let tipIdx=0,maxDist=0
  for(let i=1;i<points.length;i++){
    const d=Math.hypot(points[i][0]-start[0],points[i][1]-start[1])
    if(d>maxDist){maxDist=d;tipIdx=i}
  }
  if(maxDist<50||tipIdx<2||tipIdx>=points.length-1)return null
  const tip=points[tipIdx],end=points.at(-1)
  const flick=Math.hypot(end[0]-tip[0],end[1]-tip[1])
  if(flick<12||flick<maxDist*.1||flick>maxDist*.48)return null
  const shaft=points.slice(0,tipIdx+1)
  if(shaft.some(p=>!near(p,{points:[start,tip],width:0},Math.max(11,maxDist*.11))))return null
  const vx=tip[0]-start[0],vy=tip[1]-start[1]
  const fx=end[0]-tip[0],fy=end[1]-tip[1]
  const cos=(vx*fx+vy*fy)/(maxDist*flick)
  if(cos>-0.35||cos<-0.985)return null
  return geometry('arrow',start.map(Math.round),tip.map(Math.round),height)
}
function recognize(points,height){
  const {left,top,right,bottom}=bounds([{points}])
  const w=right-left,h=bottom-top
  const start=points[0],end=points.at(-1)
  if(Math.min(w,h)>=24&&points.length>=5&&Math.hypot(start[0]-end[0],start[1]-end[1])<Math.min(w,h)*.42){
    const norm=points.map(([x,y])=>[2*(x-left)/w-1,2*(y-top)/h-1])
    const corners=norm.filter(([x,y])=>Math.min(Math.abs(x),Math.abs(y))>.77)
    const hits=new Set(corners.map(([x,y])=>Math.sign(x)+','+Math.sign(y)))
    const mode=hits.size>=3?'rect':norm.every(p=>Math.abs(Math.hypot(...p)-1)<.34)?'oval':null
    if(mode)return geometry(mode,[Math.round(left),Math.round(top)],[Math.round(right),Math.round(bottom)],height)
  }
  const arrow=recognizeArrow(points,height)
  if(arrow)return arrow
  if(Math.hypot(start[0]-end[0],start[1]-end[1])>25&&points.every(p=>near(p,{points:[start,end],width:0},Math.max(10,Math.max(w,h)*.1)))){
    const [x,y]=start.map(Math.round),[u,v]=end.map(Math.round)
    return [[x,y],[w<h*.12?x:u,h<w*.12?y:v]]
  }
  return points
}
// Recover handles from the same polyline samples used in existing SVG files.
// Only accept a complete geometric match, including the arrowhead wings.
function routeInfo(line){
  if(!line||line.text||line.widths||line.marker)return
  const pts=line.points
  if(![2,3,4,5,6,7,8,9,10,49,52,55].includes(pts.length))return
  const equal=(other,tolerance=0)=>other.length===pts.length&&other.every(([x,y],i)=>
    Math.abs(x-pts[i][0])<=tolerance&&Math.abs(y-pts[i][1])<=tolerance)
  for(const heads of ['none','end','start','both']){
    const i=heads==='both'||heads==='start'?3:0
    const j=pts.length-1-(heads==='both'||heads==='end'?3:0)
    const routes=({1:['direct'],2:['horizontal','vertical'],3:['step'],48:['arc','reverse']})[j-i]
    if(!routes)continue
    const start=pts[i],end=pts[j]
    if(start[0]===end[0]&&start[1]===end[1])continue
    for(const route of routes){
      if(equal(routed(start,end,route,heads)))return {line,start,end,route,heads,mid:j-i===48?pts[i+24]:null}
    }
    if(j-i===48){
      const mid=pts[i+24],bend=mid.map((n,k)=>n-(start[k]+end[k])/2)
      const route=(end[1]-start[1])*bend[0]-(end[0]-start[0])*bend[1]>=0?'arc':'reverse'
      if(equal(routed(start,end,route,heads,bend)))return {line,start,end,route,heads,mid,bend}
      // Older builds rounded absolute floating-point samples on either side of ties.
      if(equal(routed(start,end,route,heads),1))return {line,start,end,route,heads,mid}
    }
  }
  if(pts.length===5&&equal(geometry('arrow',pts[0],pts[1])))return {line,start:pts[0],end:pts[1],route:'direct',heads:'end'}
}
function reroute(info,start,end){
  // Keep a custom arc's midpoint on integer coordinates after moving either end.
  const bend=info.bend?.map((v,k)=>Math.round(v+(start[k]+end[k])/2)-(start[k]+end[k])/2)
  return routed(start,end,info.route,info.heads,bend)
}
function ports(line){
  const pts=line.points
  if(![5,81].includes(pts.length)||pts[0].join()!==pts.at(-1).join())return []
  const {left,top,right,bottom}=bounds([line])
  const x=Math.round((left+right)/2),y=Math.round((top+bottom)/2)
  return [[x,top],[right,y],[x,bottom],[left,y]]
}
function snap(lines,point,dist=34){
  let best={point,key:'_'}
  for(const line of lines)ports(line).forEach((pt,i)=>{
    const d=Math.hypot(point[0]-pt[0],point[1]-pt[1])
    if(d<dist){best={point:pt,key:line.id+i};dist=d}
  })
  return best
}
// Keep the existing 24-hex SVG and wire IDs. Group members share a tagged
// random prefix. Each replacement gets a fresh suffix for the edit log.
const groupKey=l=>l.id.startsWith('f1e')?l.id.slice(0,14):null
const newGroup=()=>'f1e'+uid().slice(0,11)
const memberId=key=>key?key+uid().slice(0,10):uid()
function duplicateId(l,groups){
  const key=groupKey(l)
  if(key&&!groups.has(key))groups.set(key,newGroup())
  return memberId(groups.get(key))
}
function units(lines){
  const map=new Map()
  for(const l of lines){
    const key=groupKey(l)||l.id
    if(!map.has(key))map.set(key,[])
    map.get(key).push(l)
  }
  return [...map.values()]
}
function follow(lines,remove,add,copy,height,retain=false){
  const moved=new Map(remove.map((l,i)=>[l.id,add[i]]))
  const retired=[]
  for(const l of lines){
    if(!l.link)continue
    const refs=l.link.split(':')
    const nodes=refs.map(key=>moved.get(key.slice(0,-1)))
    const own=moved.get(l.id)
    if(!own&&(copy||!nodes.some(Boolean)))continue
    const keys=refs.map((key,i)=>nodes[i]?nodes[i].id+key.slice(-1):own&&!retain?'_':key)
    const info=routeInfo(own||l)
    if(!info)continue
    const endpoints=refs.map((key,i)=>nodes[i]?ports(nodes[i])[+key.slice(-1)]:i?info.end:info.start)
    if(!endpoints.every(Boolean))continue
    const next=own||{...l,id:memberId(groupKey(l))}
    next.points=reroute(info,...endpoints)
    next.link=keys.join(':')
    if(!own){retired.push(l);add.push(next)}
  }
  return retired
}
function polygonContains(path,[x,y]){
  let inPoly=false
  for(let i=0,j=path.length-1;i<path.length;j=i++){
    const [a,b]=path[i],[c,d]=path[j]
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inPoly=!inPoly
  }
  return inPoly
}
// The SVG page includes empty space for compatibility. Fit only the visible marks.
function contentView(lines,viewW=1200,viewH=640){
  if(!lines.length)return {x:0,y:0,zoom:1}
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for(const line of lines){
    const box=bounds([line])
    const pad=line.text?0:(line.widths?.reduce((a,b)=>Math.max(a,b),line.width)||line.width)/2
    left=Math.min(left,box.left-pad);right=Math.max(right,box.right+pad)
    top=Math.min(top,box.top-pad);bottom=Math.max(bottom,box.bottom+pad)
  }
  const padX=Math.min(96,viewW*.2),padY=Math.min(96,viewH*.2)
  const zoom=Math.min(6,(viewW-padX)/(right-left),(viewH-padY)/(bottom-top))
  return {zoom,x:(left+right)/2-viewW/2/zoom,y:(top+bottom)/2-viewH/2/zoom}
}

// Draw the pattern in viewport coordinates so its weight survives zoom and paper changes.
function paintPaper(c,paper,x,y,zoom,viewW=1200,viewH=640,dark=false){
  if(paper===3)return
  const grid=(paper===0?32:40)*zoom
  const step=grid*Math.ceil(16/grid)
  const origin=v=>((-v*zoom%step)+step)%step
  const start=origin(x)
  c.save()
  c.beginPath()
  for(let j=origin(y);j<viewH;j+=step){
    if(paper===0){
      for(let i=start;i<viewW;i+=step){
        c.moveTo(i+1.6,j);c.arc(i,j,1.6,0,2*Math.PI)
      }
    }else{c.moveTo(0,j);c.lineTo(viewW,j)}
  }
  if(paper===1)for(let i=start;i<viewW;i+=step){c.moveTo(i,0);c.lineTo(i,viewH)}
  if(paper===0){c.fillStyle=dark?'#435169':'#b9cadc';c.fill()}
  else{c.lineWidth=1.25;c.strokeStyle=dark?'#2e394b':'#d1ddec';c.stroke()}
  c.restore()
}
const profileKey='sketchleaf:input'
const palmKey='sketchleaf:pen-only-ink'
const canvasThemeKey='sketchleaf:canvas-theme'
const dockPosKey='sketchleaf:pad-dock'
const darkPalette={'#233048':'#e6edf7','#2563eb':'#60a5fa','#dc4545':'#f87171','#05856c':'#34d399'}
const inkTool=mode=>mode==='pen'||mode==='marker'
function localInput(plugin,key){
  try{return plugin.app.loadLocalStorage(key)}catch{return null}
}
function padDockPos(plugin){
  const pos=localInput(plugin,dockPosKey)
  return ['left','right','bottom'].includes(pos)?pos:'left'
}
function canvasThemeName(plugin){
  const name=localInput(plugin,canvasThemeKey)
  return ['light','dark'].includes(name)?name:'auto'
}
function isDarkCanvas(panel){
  if(panel.board.diagnostic)return false
  const mode=canvasThemeName(panel.board.plugin)
  return mode==='dark'||(mode==='auto'&&!!panel.root?.ownerDocument?.body?.classList.contains('theme-dark'))
}
function displayColor(color,dark){
  return dark&&Object.hasOwn(darkPalette,color)?darkPalette[color]:color
}
function displayFill(fill,dark){
  return dark&&Object.hasOwn(darkFills,fill)?darkFills[fill]:fill
}
function profileName(plugin){
  const name=localInput(plugin,profileKey)
  return ['desktop','tablet'].includes(name)?name:'auto'
}
function tabletMode(plugin){
  const name=profileName(plugin)
  return name==='tablet'||name==='auto'&&!!require('obsidian').Platform?.isMobile
}
function setInput(plugin,key,value){
  try{plugin.app.saveLocalStorage(key,value)}
  catch{return new Notice(tr('本机偏好保存失败','Unable to save local preference'))}
  plugin.inputTablet=tabletMode(plugin)
  for(const board of plugin.boards.values())for(const v of board.views){
    v.inkLayer=null
    v.releaseSpace()
    v.draw()
  }
}
const keyTools={p:'pen',h:'marker',v:'select',l:'lasso',e:'erase',x:'cut',t:'text',r:'rect',o:'oval',a:'arrow',i:'line',c:'curve'}
function constrain(mode,[x,y],point){
  const dx=point[0]-x,dy=point[1]-y
  let u=dx,v=dy
  if(mode==='rect'||mode==='oval'){
    const side=Math.max(Math.abs(dx),Math.abs(dy))
    u=dx<0?-side:side
    v=dy<0?-side:side
  }else if(mode==='move'){
    if(Math.abs(dx)>Math.abs(dy))v=0
    else u=0
  }else{
    const angle=Math.round(Math.atan2(dy,dx)*4/Math.PI)*Math.PI/4
    const length=Math.hypot(dx,dy)
    u=Math.round(length*Math.cos(angle))
    v=Math.round(length*Math.sin(angle))
  }
  return [clamp(x+u,-LIMIT,LIMIT),clamp(y+v,-LIMIT,LIMIT)]
}
const nudges={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}
function desktopInput(panel){
  const {root,canvas}=panel
  const release=panel.releaseSpace=()=>{
    panel.space=false
    root.classList.remove('ii-grab')
  }
  root.addEventListener('focusout',release)
  const win=root.ownerDocument.defaultView
  win.addEventListener('blur',release)
  // Handle the canvas only. Text fields and the note keep their native clipboard.
  const clipboard=e=>{
    if(e.target!==canvas||!panel.editing||panel.active||panel.textDialog?.open||e.isComposing||e.altKey||e.shiftKey)return
    const key=e.type==='keydown'?(e.ctrlKey||e.metaKey?e.key.toLowerCase():''):({copy:'c',cut:'x',paste:'v'})[e.type]
    if(!['c','x','v'].includes(key)||!panel.board.ready)return
    const plugin=panel.board.plugin
    if(key==='v'?!plugin.objectClip:!panel.selection().length)return
    e.stopImmediatePropagation();e.preventDefault()
    if(e.repeat||panel.board.waiting&&key!=='c')return
    if(key==='v')panel.pasteObjects()
    else{
      plugin.objectClip={lines:structuredClone(panel.selection()),path:panel.board.path,index:0}
      if(key==='x')panel.transform(0,0,false,true)
      else{
        panel.hint.textContent=tr('已复制 ','Copied ')+plugin.objectClip.lines.length
        win.clearTimeout(panel.copyTimer)
        panel.copyTimer=win.setTimeout(()=>panel.draw(),1100)
      }
    }
  }
  const events=['keydown','copy','cut','paste']
  for(const name of events)win.addEventListener(name,clipboard,true)
  panel.removeKeys=()=>{
    win.clearTimeout(panel.copyTimer)
    for(const name of events)win.removeEventListener(name,clipboard,true)
    win.removeEventListener('blur',release)
  }
  root.addEventListener('keyup',e=>{if(e.code==='Space')release()})
  root.addEventListener('keydown',e=>{
    if(panel.tablet||!panel.editing||panel.active||panel.textDialog?.open||e.isComposing||e.altKey)return
    if(e.target!==canvas&&!e.target.closest('button'))return
    const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
    let action
    if(!mod&&Object.hasOwn(nudges,key)&&panel.selection().length&&!panel.board.waiting){
      e.preventDefault();e.stopPropagation()
      const [x,y]=nudges[key],step=e.shiftKey?10:1
      panel.transform(x*step,y*step)
      return
    }
    if(key==='escape'&&panel.selected.size){
      e.preventDefault();e.stopPropagation()
      panel.selected.clear();panel.draw()
      return
    }
    if(!mod&&key==='enter'&&e.target===canvas&&panel.selected.size&&!panel.board.waiting){
      const items=panel.selection()
      const hosts=items.filter(l=>ports(l).length===4)
      const texts=items.filter(l=>l.text)
      if(hosts.length===1&&(items.length===1||(items.length===2&&texts.length===1))){
        e.preventDefault();e.stopPropagation()
        const b=bounds([hosts[0]])
        panel.editText([Math.round((b.left+b.right)/2),Math.round((b.top+b.bottom)/2)],hosts[0])
        return
      }
      if(items.length===1&&texts.length===1){
        e.preventDefault();e.stopPropagation()
        panel.editText(texts[0].points[0])
        return
      }
    }
    if(mod){
      if(key==='g'&&panel.selection().length){
        e.preventDefault();e.stopPropagation()
        if(!e.repeat)panel.arrange(e.shiftKey?'ungroup':'group')
        return
      }
      if(key==='a'&&e.target===canvas){
        e.preventDefault();e.stopPropagation()
        panel.tools.get('select').click()
        panel.selected=new Set(panel.board.lines.map(l=>l.id))
        panel.draw()
        return
      }
      if(key==='z')action=e.shiftKey?panel.forward:panel.back
      else if(key==='y')action=panel.forward
      else if(key==='d'&&panel.selection().length)action=panel.copy
    }else if(e.code==='Space'&&e.target===canvas){
      e.preventDefault();e.stopPropagation()
      panel.space=true
      root.classList.add('ii-grab')
      return
    }else if(key==='delete'||key==='backspace'){
      if(panel.selection().length)action=panel.remove
      else if(e.target===canvas){e.preventDefault();e.stopPropagation()}
    }else if(key==='f')action=panel.fitBtn
    else if((key===']'||key==='}')&&panel.selection().length&&!panel.board.waiting){
      e.preventDefault();e.stopPropagation()
      if(!e.repeat)panel.arrange(e.shiftKey||key==='}'?'front':'up')
      return
    }else if((key==='['||key==='{')&&panel.selection().length&&!panel.board.waiting){
      e.preventDefault();e.stopPropagation()
      if(!e.repeat)panel.arrange(e.shiftKey||key==='{'?'back':'down')
      return
    }else if(key==='?')action=panel.helpBtn
    else if(Object.hasOwn(keyTools,key)){
      const mode=keyTools[key]
      action=panel.tools.get(mode)
    }
    if(!action)return
    e.stopPropagation();e.preventDefault()
    if(!e.repeat&&!action.disabled)action.click()
    if(panel.editing&&!panel.helpDialog)canvas.focus({preventScroll:true})
  },true)
  for(const [key,mode] of Object.entries(keyTools)){
    const btn=panel.tools.get(mode)
    btn.dataset.hotkey=key.toUpperCase()
  }
  panel.fitBtn.dataset.hotkey='F'
}
function showKeys(panel){
  const d=panel.helpDialog=panel.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog ii-pair ii-keys'})
  d.createEl('h3').textContent=tr('电脑操作','Desktop controls')
  for(const [keys,cn,en] of [
    ['P · H · T','画笔 · 荧光笔 · 文字','Pen · Marker · Text'],
    ['E · X','整笔擦除 · 局部擦除','Erase · Cut'],
    ['V · L','框选 · 套索','Select · Lasso'],
    ['R · O · I · A','矩形 · 椭圆 · 直线 · 箭头','Rectangle · Oval · Line · Arrow'],
    ['F · Esc','适应全部 · 取消选择或完成','Fit all · Deselect or finish'],
    ['Enter','编辑选中图形或文字标签','Edit label of selected shape/text'],
    [tr('Shift + 点击 / 拖动','Shift + click / drag'),'多选 · 约束方向或比例','Toggle selection · Constrain drag'],
    [tr('⌘/Ctrl + 拖动','Cmd/Ctrl + drag'),'临时关闭智能吸附','Temporarily disable snapping'],
    [tr('⌥/Alt + 拖动','Alt + drag'),'拖动复制选区','Drag a duplicate'],
    ['← ↑ ↓ →','微调选区，加 Shift 移动 10 格','Nudge · Shift for 10 units'],
    ['⌘/Ctrl + A','全选画板内容','Select all on board'],
    ['⌘/Ctrl + Z','撤销，加 Shift 重做','Undo, add Shift to redo'],
    ['⌘/Ctrl + C / X / V','复制、剪切、粘贴画板对象','Copy, cut, paste board objects'],
    ['C','曲线','Curve'],
    ['⌘/Ctrl + D · Delete','复制选区 · 删除选区','Duplicate · Delete selection'],
    ['[ / ] · Shift + [ / ]','图层下移/上移 · 置底/置顶','Layer down/up · Back/front'],
    [tr('右键 / 中键 / 空格','Right / Middle / Space'), '平移画布','Pan'],
    [tr('滚轮 / 捏合','Wheel / Pinch'),'以指针为中心缩放','Zoom at pointer']
  ]){
    const row=d.createDiv()
    row.createEl('span').textContent=tr(cn,en)
    row.createEl('kbd').textContent=keys
  }
  const done=d.createEl('button',{cls:'mod-cta'})
  done.textContent=tr('关闭','Close')
  done.onclick=()=>d.close()
  d.onclose=()=>{d.remove();panel.helpDialog=null;if(panel.editing&&panel.root.isConnected)panel.canvas.focus({preventScroll:true})}
  d.showModal()
}
function installZoom(panel){
  const {canvas,root}=panel
  const fingers=new Map()
  let last,drag,owner
  panel.zoom=1
  panel.x=panel.y=0
  panel.world=(x,y)=>[panel.x+x/panel.zoom,panel.y+y/panel.zoom]
  panel.zoomTo=(z,from,to)=>{
    const [x,y]=panel.world(from.x,from.y)
    panel.zoom=clamp(z,Math.min(.05,panel.zoom),6)
    panel.x=clamp(x-to.x/panel.zoom,-LIMIT,LIMIT)
    panel.y=clamp(y-to.y/panel.zoom,-LIMIT,LIMIT)
    panel.paint()
  }
  panel.fit=()=>{
    const items=panel.board.lines
    Object.assign(panel,contentView(items,panel.viewW,panel.viewH))
    panel.paint()
  }
  function local(e){
    const r=canvas.getBoundingClientRect()
    return {x:(e.clientX-r.left)*panel.viewW/r.width,y:(e.clientY-r.top)*panel.viewH/r.height}
  }
  function metrics(){
    const [a,b]=fingers.values()
    return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
  }
  // A toolbar press owns its entire gesture. Never turn its second contact into a click.
  const rejected=new Set()
  const stop=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
  const isViewButton=btn=>panel.tablet&&btn&&(btn===panel.edit||btn===panel.expandBtn||btn===panel.done)
  const capture=(el,id)=>{
    try{el.setPointerCapture?.(id)}catch(err){
      if(err.name!=='NotFoundError')throw err
    }
  }
  let handledTap
  const shieldGhostClick=(x,y,pid)=>{
    const win=root.ownerDocument.defaultView
    if(!win)return
    panel.clearShield?.()
    const until=Date.now()+500
    const clear=panel.clearShield=()=>{
      panel.clearShield=null
      win.clearTimeout(timer)
      for(const name of ['touchend','mousedown','mouseup','click'])win.removeEventListener(name,block,true)
      win.removeEventListener('pointerdown',next,true)
    }
    const next=ev=>{if(ev.pointerId!==pid)clear()}
    const block=ev=>{
      if(Date.now()>until){clear();return}
      if(ev.type==='click'&&!ev.detail&&!ev.isTrusted)return
      const pt=ev.changedTouches?.[0]||ev
      if(pt.clientX!==undefined&&Math.hypot(pt.clientX-x,pt.clientY-y)>48)return
      ev.stopImmediatePropagation()
      if(ev.cancelable)ev.preventDefault()
      if(ev.type==='click')clear()
    }
    for(const name of ['mousedown','mouseup','click'])win.addEventListener(name,block,true)
    win.addEventListener('touchend',block,{capture:true,passive:false})
    win.addEventListener('pointerdown',next,true)
    const timer=win.setTimeout(clear,500)
  }
  root.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('button')
    const tabletPen=panel.tablet&&e.pointerType==='pen'
    handledTap=null
    // A resting palm on a toolbar button or a stale prior button press must not block a pen stroke.
    if(owner?.id===e.pointerId||tabletPen&&owner&&(!btn||owner.touch||!owner.btn?.isConnected)){
      if(owner&&owner.id!==e.pointerId)rejected.add(owner.id)
      owner=undefined
    }
    if(isViewButton(btn)&&panel.active?.touch)panel.abort()
    if(isViewButton(btn)&&panel.active?.pen&&panel.active.startedAsInk)panel.interruptPen()
    const palm=panel.tablet&&panel.editing&&e.pointerType==='touch'&&Math.max(e.width||0,e.height||0)>95
    if(isViewButton(btn)&&!panel.active&&(!drag||drag.touch||tabletPen)){
      fingers.clear()
      last=drag=null
    }
    if(palm&&!isViewButton(btn)||owner!==undefined||btn&&(panel.active||fingers.size||drag)){
      rejected.add(e.pointerId)
      stop(e)
      return
    }
    rejected.delete(e.pointerId)
    if(btn){
      owner={id:e.pointerId,touch:e.pointerType==='touch',btn,direct:isViewButton(btn)&&(tabletPen||e.pointerType==='touch')}
      capture(btn,owner.id)
    }
  },true)
  root.addEventListener('click',e=>{
    if(handledTap&&e.detail&&handledTap===e.target.closest('button')){stop(e);return}
    if(rejected.has(e.pointerId)||panel.active||drag||fingers.size||owner!==undefined)stop(e)
  },true)
  const tap={max:0,start:0,moved:false,starts:new Map()}
  const resetTap=()=>{tap.starts.clear();tap.max=0;tap.moved=true}
  function end(e){
    if(owner?.id===e.pointerId){
      const {btn,direct}=owner
      owner=undefined
      // A touch or Pencil release need not be followed by a click. Activate
      // once on release inside the button, retaining native keyboard clicks.
      if(direct&&e.type==='pointerup'){
        const r=btn.getBoundingClientRect()
        if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
          stop(e)
          handledTap=btn
          shieldGhostClick(e.clientX,e.clientY,e.pointerId)
          btn.click()
        }
      }
    }
    if(e.type==='lostpointercapture')return
    const wasTap=tap.starts.delete(e.pointerId)
    if(wasTap&&e.type!=='pointerup')tap.moved=true
    if(drag?.id===e.pointerId){
      if(tap.max<2&&drag.pick&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
        const hit=panel.hit(drag.pick,12)
        const now=Date.now()
        const isDbl=hit&&panel.lastTap?.id===hit.id&&now-panel.lastTap.at<380&&(hit.text||ports(hit).length===4)
        panel.lastTap=hit?{id:hit.id,at:now}:null
        if(isDbl){
          panel.lastTap=null
          panel.selected.clear()
          panel.editText(drag.pick.map(Math.round),hit.text?null:hit)
        }else{
          panel.selected.clear()
          if(hit){
            panel.prefs.mode='select'
            panel.shapePage=panel.prefs.shapePage=false
            panel.selected.add(hit.id)
          }
          panel.draw()
        }
      }
      drag=null
    }
    if(fingers.delete(e.pointerId))last=null
    if(wasTap&&!tap.starts.size){
      const count=tap.max,dt=Date.now()-tap.start
      const ok=!tap.moved&&dt<=340&&panel.tablet&&panel.editing&&!panel.active&&!panel.board.waiting
      tap.max=0;tap.moved=false
      if(ok&&count===2&&panel.board.undo.length){
        panel.history(false)
        panel.showToast?.(tr('已撤销','Undo'))
      }else if(ok&&count===3&&panel.board.redo.length){
        panel.history(true)
        panel.showToast?.(tr('已重做','Redo'))
      }
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,end,true)
  const win=root.ownerDocument.defaultView
  const endWindow=e=>{
    if(owner?.id===e.pointerId||drag?.id===e.pointerId||fingers.has(e.pointerId)||tap.starts.has(e.pointerId))end(e)
    if(panel.active?.pid===e.pointerId&&!root.contains(e.target)){
      if(e.type==='pointerup')panel.finish()
      else panel.interruptPen()
    }
  }
  for(const name of ['pointerup','pointercancel'])win.addEventListener(name,endWindow)
  panel.removeZoom=()=>{
    // The 500 ms shield must outlive Done to intercept WebKit’s trailing click.
    for(const name of ['pointerup','pointercancel'])win.removeEventListener(name,endWindow)
  }
  panel.clearTouchGesture=()=>{
    fingers.clear()
    tFingers.clear();tLast=null
    last=null
    resetTap()
    if(drag?.touch)drag=null
    if(owner?.touch){rejected.add(owner.id);owner=undefined}
  }
  panel.clearGesture=()=>{fingers.clear();tFingers.clear();tLast=null;last=drag=null;owner=undefined;rejected.clear();resetTap()}
  canvas.addEventListener('pointerdown',e=>{
    if(!panel.editing)return
    const touch=e.pointerType==='touch'
    // A palm can produce two small contacts and look like an active pinch.
    // Retire those contacts before applying the gesture lock to a new pen.
    if(e.pointerType==='pen'&&(panel.tablet||!last)){
      panel.lastPenAt=Date.now()
      resetTap()
      if(panel.active?.touch)panel.abort()
      if(panel.tablet&&panel.active?.pen&&!panel.active.fromTouch)panel.interruptPen()
      fingers.clear()
      last=null
      if(drag&&(drag.touch||panel.tablet&&drag.id!==e.pointerId))drag=null
    }
    if(panel.active&&!panel.active.touch&&!panel.active.fromTouch||drag&&!drag.touch||!touch&&last){stop(e);return}
    if(touch){
      if(panel.tablet&&inkTool(panel.prefs.mode)&&localInput(panel.board.plugin,palmKey)==='yes'){stop(e);return}
      if(panel.tablet&&!panel.active){
        if(!tap.starts.size){tap.max=0;tap.start=Date.now();tap.moved=false}
        tap.starts.set(e.pointerId,{x:e.clientX,y:e.clientY})
        tap.max=Math.max(tap.max,tap.starts.size)
        if(tap.starts.size>3||Math.max(e.width||0,e.height||0)>95)tap.moved=true
      }
      if(fingers.size>=2){
        if(tap.starts.size===3)capture(canvas,e.pointerId)
        stop(e)
        return
      }
      fingers.set(e.pointerId,local(e))
      if(fingers.size===2){
        panel.abort()
        drag=null
        last=metrics()
        capture(canvas,e.pointerId)
        stop(e)
        return
      }
    }
    const mousePan=!panel.tablet&&e.pointerType==='mouse'&&(e.button===1||e.button===2||panel.space&&e.button===0)
    const fingerPan=panel.tablet&&touch&&panel.prefs.mode!=='text'
    const recentPen=panel.tablet&&inkTool(panel.prefs.mode)&&(Date.now()-(panel.lastPenAt||0)<2000||Math.max(e.width||0,e.height||0)>60)
    const canPick=fingerPan&&!recentPen&&panel.prefs.mode!=='pan'&&panel.board.ready&&!panel.board.waiting
    const at=local(e)
    const pick=canPick?panel.world(at.x,at.y):null
    if(pick&&panel.prefs.mode==='select'&&(panel.handleAt(pick)||panel.resizeHandleAt(pick)||panel.inSelection(pick))){
      capture(canvas,e.pointerId)
      return
    }
    if(panel.prefs.mode==='pan'||mousePan||fingerPan){
      if(panel.tablet&&(panel.drawerMode||panel.moreOpen)){panel.drawerMode=null;panel.moreOpen=false;panel.draw()}
      if(!touch)canvas.focus({preventScroll:true})
      drag={id:e.pointerId,touch,at,pick,x:e.clientX,y:e.clientY}
      capture(canvas,e.pointerId)
      stop(e)
    }else if(touch){
      capture(canvas,e.pointerId)
    }
  },true)
  // Direct TouchEvent fallback for iPadOS WKWebView when pointermove is suppressed for fingers.
  const tFingers=new Map()
  let tLast=null
  const touchLocal=t=>{
    const r=canvas.getBoundingClientRect()
    return {x:(t.clientX-r.left)*panel.viewW/r.width,y:(t.clientY-r.top)*panel.viewH/r.height,cx:t.clientX,cy:t.clientY,moved:false}
  }
  const tMetrics=()=>{
    const [a,b]=tFingers.values()
    return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
  }
  const fingerAllowed=()=>panel.tablet&&panel.editing&&!panel.active&&panel.prefs.mode!=='text'&&
    !(inkTool(panel.prefs.mode)&&localInput(panel.board.plugin,palmKey)==='yes')
  canvas.addEventListener('touchstart',e=>{
    if(!fingerAllowed())return
    for(const t of e.changedTouches){
      if(t.touchType==='stylus')continue
      if(Math.max(t.radiusX||0,t.radiusY||0)*2>95)continue
      if(tFingers.size<2)tFingers.set(t.identifier,touchLocal(t))
    }
    if(tFingers.size===2)tLast=tMetrics()
  },{passive:true})
  canvas.addEventListener('touchmove',e=>{
    if(!tFingers.size)return
    if(drag||last||panel.active){tFingers.clear();tLast=null;return}
    if(!fingerAllowed()){tFingers.clear();tLast=null;return}
    let updated=false
    for(const t of e.changedTouches){
      if(!tFingers.has(t.identifier))continue
      const prev=tFingers.get(t.identifier),next=touchLocal(t)
      next.moved=prev.moved||Math.hypot(next.cx-prev.cx,next.cy-prev.cy)>=5
      if(!next.moved){next.cx=prev.cx;next.cy=prev.cy;continue}
      tFingers.set(t.identifier,next)
      updated=true
      if(tFingers.size===1&&!tLast)panel.zoomTo(panel.zoom,prev,next)
    }
    if(updated&&tFingers.size===2&&tLast){
      const next=tMetrics()
      panel.zoomTo(panel.zoom*next.dist/tLast.dist,tLast,next)
      tLast=next
    }
  },{passive:true})
  const clearTouchPan=e=>{
    for(const t of e.changedTouches)tFingers.delete(t.identifier)
    if(tFingers.size<2)tLast=null
  }
  canvas.addEventListener('touchend',clearTouchPan,{passive:true})
  canvas.addEventListener('touchcancel',clearTouchPan,{passive:true})
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'&&tap.starts.has(e.pointerId)){
      const s=tap.starts.get(e.pointerId)
      if(Math.hypot(e.clientX-s.x,e.clientY-s.y)>14)tap.moved=true
    }
    if(panel.active&&!panel.active.touch)return
    if(e.pointerType==='touch'&&!fingers.has(e.pointerId))return
    if(fingers.has(e.pointerId))fingers.set(e.pointerId,local(e))
    if(last&&fingers.size===2){
      const next=metrics()
      if(Math.abs(next.dist-last.dist)>4||Math.hypot(next.x-last.x,next.y-last.y)>4)tap.moved=true
      panel.zoomTo(panel.zoom*next.dist/last.dist,last,next)
      last=next
      stop(e)
    }else if(drag?.id===e.pointerId){
      const next=local(e)
      if(drag.pick){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
        drag.pick=null
      }
      panel.zoomTo(panel.zoom,drag.at,next)
      drag.at=next
      stop(e)
    }
  },true)
  canvas.addEventListener('contextmenu',e=>{
    if(panel.editing&&!panel.tablet){e.preventDefault();e.stopPropagation()}
  })
  canvas.addEventListener('wheel',e=>{
    const focused=!panel.tablet&&canvas.ownerDocument.activeElement===canvas
    const zoom=e.ctrlKey||(!panel.tablet&&e.metaKey)||(focused&&!e.shiftKey&&panel.prefs.mode!=='pan'&&!e.deltaX)
    if(!panel.editing||panel.active||panel.prefs.mode!=='pan'&&!zoom)return
    e.preventDefault();e.stopPropagation()
    const pos=local(e)
    if(zoom){
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?120:1)
      panel.zoomTo(panel.zoom*Math.exp(-clamp(delta,-120,120)/(e.ctrlKey?200:480)),pos,pos)
    }
    else panel.zoomTo(panel.zoom,pos,{x:pos.x-e.deltaX,y:pos.y-e.deltaY})
  },{passive:false})
}
const penKey='sketchleaf:pen-presets:1',eraserKey='sketchleaf:eraser:1'
function loadPens(plugin){
  try{
    const list=JSON.parse(localInput(plugin,penKey))
    if(Array.isArray(list)&&list.length<=4&&list.every(p=>p&&['pen','marker'].includes(p.mode)&&
      [0,1,2,3].includes(p.color)&&[2,4,8].includes(p.width)))return list
  }catch{ /* Ignore unreadable presets and use the defaults below. */ }
  return [{mode:'pen',color:0,width:4},{mode:'pen',color:1,width:2},{mode:'marker',color:0,width:4}]
}
function penName(p){
  const palette=p.mode==='marker'?[t('柠檬黄'),t('天蓝'),t('粉色'),t('薄荷绿')]:pens
  return [p.mode==='marker'?t('荧光笔'):t('画笔'),palette[p.color],({2:t('细'),4:t('中'),8:t('粗')})[p.width]].join(' · ')
}
const libraryKey='sketchleaf:templates:1'
function diagram(type,ctx){
  const lines=[]
  const stroke=(points,group,color=colors[0])=>{
    const l={id:memberId(group),points,color,width:4}
    lines.push(l)
    return l
  }
  const node=(x,y,label,shape='rect',split=false)=>{
    const key=newGroup(),w=shape==='oval'?152:206,h=split?156:96
    const box=stroke(geometry(shape,[x-w/2,y-h/2],[x+w/2,y+h/2]),key)
    const write=(text,cy)=>{
      ctx.save();ctx.font='32px sans-serif'
      const half=Math.ceil(ctx.measureText(text).width/2)+2
      ctx.restore()
      const l=stroke([[x-half,cy-21],[x+half,cy+22]],key)
      Object.assign(l,{text,size:32,width:1})
    }
    if(split){
      stroke([[x-w/2,y],[x+w/2,y]],key)
      write(label,y-39);write('pointer',y+39)
    }else write(label,y)
    return box
  }
  const edge=(a,b,i=1,j=3)=>{
    const l=stroke(routed(ports(a)[i],ports(b)[j],'direct','end'),null,colors[1])
    l.link=a.id+i+':'+b.id+j
  }
  if(type==='tree'){
    const nodes=[[600,100],[354,320],[846,320],[180,540],[480,540],[720,540],[1020,540]]
      .map(([x,y],i)=>node(x,y,String([8,4,12,2,6,10,14][i]),'oval'))
    for(let i=1;i<nodes.length;i++)edge(nodes[(i-1)>>1],nodes[i],2,0)
  }else if(type==='list'){
    const nodes=[230,600,970].map(x=>node(x,320,'data','rect',true))
    edge(nodes[0],nodes[1]);edge(nodes[1],nodes[2])
  }else{
    const start=node(210,320,tr('开始','Start'),'oval')
    const action=node(600,320,tr('处理','Process'))
    const end=node(990,320,tr('结束','End'),'oval')
    edge(start,action);edge(action,end)
  }
  return lines
}
class Panel extends MarkdownRenderChild {
  constructor(el,board,parent=null) { super(el); this.board=board;this.parent=parent }
  onload() {
    const b=this.board
    b.views.add(this)
    const root=this.containerEl.createDiv({cls:'ii-board sketchleaf-board'})
    this.win=root.ownerDocument.defaultView
    this.root=root
    root.contentEditable='false'
    const hostBlock=this.hostBlock=this.containerEl.closest?.('.cm-preview-code-block.cm-lang-sketchleaf, .cm-preview-code-block.cm-lang-inline-ink')||null
    if(hostBlock){
      const observedActions=new WeakSet()
      const syncHost=()=>{
        const active=hostBlock.classList.contains('cm-lang-sketchleaf')||hostBlock.classList.contains('cm-lang-inline-ink')
        const hasBoard=active&&!!hostBlock.querySelector('.sketchleaf-board')
        if(hostBlock.classList.contains('ii-has-board')!==hasBoard)hostBlock.classList.toggle('ii-has-board',hasBoard)
        for(const el of hostBlock.children){
          if(!el.classList.contains('embed-actions'))continue
          if(this.hostObserver&&!observedActions.has(el)){
            observedActions.add(el)
            this.hostObserver.observe(el,{childList:true})
          }
          const onlyEdit=hasBoard&&el.children.length===1&&!!el.firstElementChild?.classList.contains('edit-block-button')
          if(el.classList.contains('ii-only-edit-action')!==onlyEdit)el.classList.toggle('ii-only-edit-action',onlyEdit)
        }
      }
      this.syncHostBlock=syncHost
      if(typeof MutationObserver!=='undefined'){
        this.hostObserver=new MutationObserver(syncHost)
        this.hostObserver.observe(hostBlock,{childList:true,attributes:true,attributeFilter:['class']})
        if(this.containerEl!==hostBlock)this.hostObserver.observe(this.containerEl,{childList:true})
      }
      syncHost()
    }
    const prefsDefault=b.plugin.options
    const tablet=b.plugin.inputTablet??tabletMode(b.plugin)
    this.prefs=this.parent?.prefs||{mode:'select',ink:prefsDefault.ink,marker:0,width:prefsDefault.width}
    this.selected=new Set()
    this.paperKey='sketchleaf:paper:'+b.path
    this.paper=prefsDefault.paper
    try{
      const saved=b.plugin.app.loadLocalStorage(this.paperKey)
      if(saved!=null&&[0,1,2,3].includes(Number(saved)))this.paper=Number(saved)
    }catch{ /* Use the board default if local preferences are unavailable. */ }
    const fresh=b.plugin.fresh===b.path
    this.editing=!!this.parent||(fresh&&!tablet&&!!b.diagnostic)
    if(fresh)b.plugin.fresh=null
    const bar=this.bar=root.createDiv({cls:'ii-tools'})
    const strip=this.toolStrip=bar.createDiv({cls:'ii-strip'})
    let group=this.tabs=strip.createDiv({cls:'ii-group ii-tabs'})
    const button=(label,icon,act)=>{
      const btn=group.createEl('button',{attr:{type:'button','aria-label':label,title:label}})
      if(icon) setIcon(btn,icon)
      btn.onclick=e=>{if(!this.active) {act(e); if(root.isConnected&&!this.dialog?.open)this.draw()}}
      return btn
    }
    this.shapePage=this.prefs.shapePage||false
    const tab=(title,icon,shape)=>{const btn=button(title,icon,()=>{
      const p=this.prefs
      const fullPad=this.tablet&&(!!this.parent||!!this.companion)
      const inShape=shapes.includes(p.mode)||p.mode==='connect'||p.mode==='auto'
      this.moreOpen=false
      this.selected.clear()
      if(fullPad&&shape){
        if(inShape){
          this.drawerMode=this.drawerMode==='shapes'?null:'shapes'
        }else{
          this.shapePage=p.shapePage=true
          p.mode=p.lastShape||'rect'
          this.drawerMode='shapes'
        }
        return
      }
      const page=shape&&!(this.tablet&&this.shapePage&&!this.moreOpen)
      this.shapePage=p.shapePage=page
      p.mode=page?p.lastShape||'line':p.lastInk||'pen'
    })
      btn.createEl('span').textContent=title
      return btn
    }
    this.inkTab=tab(t('书写'),'pencil',false)
    this.shapeTab=tab(t('图形'),'shapes',true)
    group=this.common=strip.createDiv({cls:'ii-group ii-common'})
    this.tools=new Map()
    const tool=(mode,label,icon,shortLabel='')=>{
      const btn=button(label,icon,()=>{
        const p=this.prefs
        const fullPad=this.tablet&&(!!this.parent||!!this.companion)
        const wasMore=this.drawerMode==='more'||this.moreOpen
        this.moreOpen=false
        this.selected.clear()
        if(paths.includes(mode)){
          p.route=mode==='curve'?'arc':'direct'
          p.heads=mode==='arrow'?'end':'none'
        }
        const isShapeTool=this.shapeGroup.contains(this.tools.get(mode))
        const common=['erase','cut','pan','text'].includes(mode)
        if(!common){
          this.shapePage=p.shapePage=isShapeTool
          p[isShapeTool?'lastShape':'lastInk']=mode
        }
        if(fullPad){
          if(mode==='erase'){
            const already=p.mode==='erase'||p.mode==='cut'
            if(already&&!wasMore){this.drawerMode=this.drawerMode==='eraser'?null:'eraser'}
            else{p.mode=p.lastEraser||'erase';this.drawerMode=null}
            return
          }
          if(mode==='pen'||mode==='marker'){
            if(p.mode===mode&&!wasMore){this.drawerMode=this.drawerMode==='style'?null:'style'}
            else{p.mode=mode;this.drawerMode=null}
            return
          }
          if(isShapeTool){
            p.mode=mode
            this.drawerMode=null
            return
          }
          p.mode=mode
          this.drawerMode=null
          return
        }
        if(this.tablet&&mode==='erase'){
          if(p.mode==='erase'||p.mode==='cut')p.mode=this.shapePage?p.lastShape||'line':p.lastInk||'pen'
          else p.mode=p.lastEraser||'erase'
          return
        }
        p.mode=common&&p.mode===mode?(this.shapePage?p.lastShape||'line':p.lastInk||'pen'):mode
      })
      if(shortLabel)btn.createEl('span',{cls:'ii-pop-lbl'}).textContent=shortLabel
      this.tools.set(mode,btn)
    }
    tool('erase',t('整笔擦除'),'eraser')
    tool('cut',t('局部擦除'),null)
    const partial=this.tools.get('cut')
    partial.className='ii-partial'
    const ns='http://www.w3.org/2000/svg'
    const icon=root.ownerDocument.createElementNS(ns,'svg')
    icon.setAttribute('viewBox','0 0 24 24')
    icon.setAttribute('aria-hidden','true')
    const outline=root.ownerDocument.createElementNS(ns,'path')
    // A circular eraser cursor interrupting just the middle of a pen stroke.
    outline.setAttribute('d','M2 17Q4 9 7 11M17 13Q20 15 22 7')
    outline.setAttribute('stroke-width','2.6')
    const cursor=root.ownerDocument.createElementNS(ns,'circle')
    for(const [k,v] of Object.entries({cx:12,cy:12,r:5.5,fill:'none',stroke:'currentColor','stroke-dasharray':'2.2 2.12','stroke-width':1.7}))cursor.setAttribute(k,v)
    icon.appendChild(cursor)
    outline.setAttribute('fill','none')
    outline.setAttribute('stroke','currentColor')
    outline.setAttribute('stroke-linecap','round')
    outline.setAttribute('stroke-linejoin','round')
    icon.appendChild(outline)
    partial.appendChild(icon)
    partial.createEl('span').textContent=tr('局部','Partial')
    tool('text',t('文本框'),'type')
    group=this.inkGroup=strip.createDiv({cls:'ii-group'})
    tool('pen',t('画笔'),'pen-tool')
    tool('marker',t('荧光笔'),'highlighter')
    tool('select',tr('点选或框选','Select or marquee'),'mouse-pointer-2')
    tool('lasso',t('套索选择'),'lasso')
    group=this.shapeGroup=strip.createDiv({cls:'ii-group'})
    tool('auto',t('手绘识别'),'wand-2',tr('识别','Auto'))
    tool('connect',t('吸附连接箭头'),'workflow',tr('连线','Link'))
    tool('line',t('直线'),'minus',tr('直线','Line'))
    tool('arrow',t('箭头'),'move-up-right',tr('箭头','Arrow'))
    tool('curve',tr('曲线','Curve'),'spline',tr('曲线','Curve'))
    tool('rect',t('矩形'),'square',tr('矩形','Rect'))
    tool('oval',t('椭圆'),'circle',tr('椭圆','Oval'))
    group=this.historyGroup=strip.createDiv({cls:'ii-group ii-history'})
    this.back=button(t('撤销'),'undo-2',()=>this.history(false))
    this.forward=button(t('重做'),'redo-2',()=>this.history(true))
    group=this.finishGroup=bar.createDiv({cls:'ii-group ii-end'})

    this.helpBtn=button(tr('电脑快捷键','Desktop shortcuts'),'circle-help',()=>showKeys(this))
    this.dockPosBtn=button(tr('切换工具栏位置（左/右/底）','Switch dock position (left/right/bottom)'),'panel-left',()=>{
      const cur=padDockPos(b.plugin)
      const next=cur==='bottom'?'left':cur==='left'?'right':'bottom'
      setInput(b.plugin,dockPosKey,next)
      this.showToast(next==='left'?tr('工具栏已移至左侧（右手持笔）','Dock moved to left'):next==='right'?tr('工具栏已移至右侧（左手持笔）','Dock moved to right'):tr('工具栏已移至底部','Dock moved to bottom'))
    })
    this.palmBtn=button(tr('防误触锁（仅触控笔）','Palm lock (stylus only)'),'hand',()=>{
      const on=localInput(b.plugin,palmKey)!=='yes'
      setInput(b.plugin,palmKey,on?'yes':'no')
      this.showToast(on?tr('防误触已开启 · 仅响应触控笔','Palm lock on · Stylus only'):tr('防误触已关闭 · 可单指拖动画布','Palm lock off · Finger pan enabled'))
    })
    this.zenBtn=button(tr('收起或展开笔具栏','Hide or show toolbar'),'panel-bottom-close',()=>{
      this.zenMode=!this.zenMode
      if(this.zenMode)this.showToast(tr('已收起工具栏','Toolbar hidden'))
    })
    this.zenBtn.className='ii-zen-btn'
    if(!this.parent&&!this.companion)this.expandBtn=button(t('放大书写'),'maximize-2',()=>this.expand())
    const leave=this.leaveEdit=()=>{
      this.moreOpen=false
      this.drawerMode=null
      this.zenMode=false
      this.penHover=null
      this.clearGesture()
      if(!b.submit())return
      if(b.inkTimer)b.sync()
      if(this.companion){b.plugin.companion?.close();return}
      if(this.parent){this.parent.collapse();return}
      this.editing=false
      this.selected.clear()
      this.exitFullscreen()
    }
    this.done=button(this.parent&&!tablet?t('退出大画板'):t('完成编辑'),'check',leave)
    this.done.className='ii-done'
    this.done.createEl('span').textContent=t('完成')
    const row=this.row=root.createDiv({cls:'ii-tools ii-options'})
    const options=this.optionStrip=row.createDiv({cls:'ii-strip'})
    group=this.navigation=options.createDiv({cls:'ii-group'})
    tool('pan',t('平移画布'),'hand',tr('抓手','Pan'))
    group=this.palette=options.createDiv({cls:'ii-group ii-palette'})
    this.swatches=colors.map((color,i)=>{
      const btn=button(pens[i],null,()=>{
        const p=this.prefs
        const isShape=shapes.includes(p.mode)||p.mode==='connect'||p.mode==='auto'
        if(p.mode==='marker')p.marker=i
        else if(this.tablet&&isShape)p.shapeInk=i
        else {p.ink=i;if(p.mode==='cut'||p.mode==='erase'||p.mode==='pan')p.mode=this.shapePage?p.lastShape||'line':p.lastInk||'pen'}
      })
      btn.classList.add('ii-swatch')
      btn.createEl('span')
      return btn
    })
    this.size=button(t('切换笔粗'),null,()=>{this.prefs.width=({2:4,4:8,8:2})[this.prefs.width]})
    group=this.widths=options.createDiv({cls:'ii-group ii-widths'})
    this.widthButtons=[2,4,8].map((width,i)=>{
      const btn=button([tr('细笔','Thin stroke'),tr('中笔','Medium stroke'),tr('粗笔','Thick stroke')][i],null,()=>{
        const p=this.prefs
        const isShape=shapes.includes(p.mode)||p.mode==='connect'||p.mode==='auto'
        if(p.mode==='marker')p.markerWidth=width
        else if(this.tablet&&isShape)p.shapeWidth=width
        else p.width=width
      })
      const sample=btn.createEl('i')
      sample.style.height=width+'px'
      return btn
    })
    const choice=(parent,title,items,change)=>{
      const select=parent.createEl('select',{cls:'ii-choice',attr:{'aria-label':title,title}})
      for(const [value,cn,en] of items){
        const opt=select.createEl('option')
        opt.value=value
        opt.textContent=tr(cn,en)
      }
      select.onchange=()=>{
        if(!this.active)change(select.value)
        this.draw()
        if(!this.tablet)canvas.focus({preventScroll:true})
      }
      return select
    }
    this.favorites=choice(this.palette,tr('常用笔','Favorite pens'),[],action=>this.choosePen(action))
    this.favorites.classList.add('ii-favorites')
    group=this.radii=options.createDiv({cls:'ii-group ii-radii'})
    this.radiiLabel=this.radii.createEl('small')
    this.radiiLabel.textContent=tr('局部擦除','Partial erase')
    this.eraserSwitch=this.radii.createDiv({cls:'ii-group ii-eraser-switch'})
    const switchBtn=(mode,cn,en)=>{
      const btn=this.eraserSwitch.createEl('button',{attr:{type:'button','aria-label':tr(cn,en)}})
      btn.textContent=tr(cn,en)
      btn.onclick=()=>{if(!this.active){this.prefs.lastEraser=mode;this.prefs.mode=mode;this.draw()}}
      return btn
    }
    this.strokeEraserOpt=switchBtn('erase','整笔','Stroke')
    this.partialEraserOpt=switchBtn('cut','局部','Partial')
    this.autoResumeBtn=this.radii.createEl('button',{cls:'ii-resume-opt',attr:{type:'button','aria-label':tr('擦完自动返回','Auto-return after erase'),title:tr('擦完自动返回','Auto-return after erase')}})
    this.autoResumeBtn.textContent=tr('擦完返回','Auto-return')
    this.autoResumeBtn.onclick=()=>{if(!this.active)b.plugin.update({autoResume:!b.plugin.options.autoResume})}
    const stored=Number(localInput(b.plugin,eraserKey))
    b.plugin.eraserRadius??=[7,14,24].includes(stored)?stored:14
    this.radiusButtons=[7,14,24].map((radius,i)=>{
      const btn=button([tr('小橡皮','Small eraser'),tr('中橡皮','Medium eraser'),tr('大橡皮','Large eraser')][i],null,()=>{
        b.plugin.eraserRadius=radius
        if(!b.diagnostic)setInput(b.plugin,eraserKey,String(radius))
      })
      const dot=btn.createEl('i')
      dot.style.width=dot.style.height=(radius+2)+'px'
      return btn
    })
    const pathsBar=this.pathsBar=root.createDiv({cls:'ii-tools ii-paths'})
    bar.after(pathsBar)
    this.routeSelect=choice(pathsBar,tr('线路径','Path'),[
      ['direct','╱ 直线','╱ Straight'],['arc','⌒ 上弯曲线','⌒ Arc'],['reverse','⌣ 下弯曲线','⌣ Reverse arc'],
      ['horizontal','┐ 横后竖','┐ Horizontal first'],['vertical','└ 竖后横','└ Vertical first'],['step','阶梯折线','Step']
    ],value=>this.lineOption('route',value))
    this.headSelect=choice(pathsBar,tr('箭头方向','Arrowheads'),[
      ['none','─ 无箭头','─ None'],['end','→ 终点','→ End'],['start','← 起点','← Start'],['both','↔ 双向','↔ Both']
    ],value=>this.lineOption('heads',value))
    this.dashBtn=choice(this.palette,tr('线型','Line style'),[
      ['0','━ 实线','━ Solid'],['1','┅ 虚线','┅ Dash'],['2','┈ 点线','┈ Dot']
    ],value=>this.lineOption('dash',Number(value)))
    const fillChoices=[
      ['','无填充','No fill'],['#e2e8f0','浅灰填充','Slate fill'],['#dbeafe','浅蓝填充','Blue fill'],
      ['#fee2e2','浅红填充','Red fill'],['#d1fae5','浅绿填充','Green fill'],['#fef3c7','浅黄填充','Amber fill'],['#ede9fe','浅紫填充','Purple fill']
    ]
    const rxChoices=[['0','直角','Sharp'],['12','圆角','Rounded'],['24','胶囊','Pill']]
    this.fillBtn=choice(this.palette,tr('填充颜色','Fill color'),fillChoices,value=>{this.prefs.fill=value||''})
    this.rxBtn=choice(this.palette,tr('圆角','Corner radius'),rxChoices,value=>{this.prefs.rx=Number(value)||0})
    group=this.actions=options.createDiv({cls:'ii-group ii-actions'})
    this.hint=group.createEl('small')
    this.copy=button(t('复制选中笔迹'),'copy',()=>this.transform(24,24,true))
    this.remove=button(t('删除选中笔迹'),'trash-2',()=>this.transform(0,0,false,true))
    this.arranger=choice(this.actions,tr('选区操作','Selection actions'),[
      ['','选区','Selection'],['save','保存为模板','Save template'],['ink0','改为墨黑','Black ink'],['ink1','改为蓝色','Blue ink'],
      ['ink2','改为红色','Red ink'],['ink3','改为绿色','Green ink'],['group','组合','Group'],['ungroup','取消组合','Ungroup'],
      ['front','置于顶层','Bring to front'],['up','上移一层','Bring forward'],['down','下移一层','Send backward'],['back','置于底层','Send to back'],
      ['left','左对齐','Align left'],['cx','左右居中','Center horizontally'],['right','右对齐','Align right'],
      ['top','顶端对齐','Align top'],['cy','上下居中','Center vertically'],['bottom','底端对齐','Align bottom'],
      ['spaceX','水平等间距','Space horizontally'],['spaceY','垂直等间距','Space vertically'],
      ['grow','等比放大 125%','Scale to 125%'],['shrink','等比缩小 80%','Scale to 80%']
    ],action=>this.arrange(action))
    group=this.viewGroup=options.createDiv({cls:'ii-group ii-end'})
    this.paperBtn=button(t('切换纸张'),null,()=>{
      this.paper=(this.paper+1)%papers.length
      if(!b.diagnostic)try{b.plugin.app.saveLocalStorage?.(this.paperKey,String(this.paper))}catch{new Notice(tr('纸张偏好未保存','Paper preference was not saved'))}
      for(const v of b.views){v.paper=this.paper;if(v!==this)v.draw()}
    })
    this.zoomOutBtn=button(tr('缩小画布','Zoom out'),'minus',()=>{
      const center={x:this.viewW/2,y:this.viewH/2}
      this.zoomTo(this.zoom/1.25,center,center)
    })
    this.zoomBtn=button(t('缩放画布'),null,()=>{
      const center={x:this.viewW/2,y:this.viewH/2}
      this.zoomTo(this.zoom>=3?1:Math.floor(this.zoom)+1,center,center)
    })
    this.zoomBtn.textContent='100%'
    this.zoomInBtn=button(tr('放大画布','Zoom in'),'plus',()=>{
      const center={x:this.viewW/2,y:this.viewH/2}
      this.zoomTo(this.zoom*1.25,center,center)
    })
    this.fitBtn=button(t('适应全部'),'scan',()=>this.fit())
    this.minimapEnabled=true
    this.minimapBtn=button(tr('迷你地图','Minimap'),'map',()=>{this.minimapEnabled=!this.minimapEnabled})
    this.themeBtn=button(tr('切换深浅画布','Toggle dark/light canvas'),'moon',()=>{
      const next=this.dark?'light':'dark'
      setInput(b.plugin,canvasThemeKey,next)
      this.showToast(next==='dark'?tr('已切换深色画布','Dark canvas'):tr('已切换浅色纸张','Light paper'))
    })
    this.themeBtn.createEl('span',{cls:'ii-pop-lbl'}).textContent=tr('深浅主题','Theme')
    this.exportBtn=button(tr('导出或复制图片','Export or copy image'),'download',()=>{this.drawerMode=null;this.moreOpen=false;this.exportBoard()})
    this.exportBtn.createEl('span',{cls:'ii-pop-lbl'}).textContent=tr('导出图片','Export')
    this.tabletBtn=button(tr('在 iPad 书写','Write on iPad'),null,()=>{this.drawerMode=null;this.moreOpen=false;b.plugin.session?.request(b)})
    this.tabletBtn.textContent=tr('在 iPad 书写','Write on iPad')
    this.templates=button(tr('图形模板','Diagram templates'),'layout-template',()=>{this.drawerMode=null;this.moreOpen=false;this.library()})
    this.templates.createEl('span',{cls:'ii-pop-lbl'}).textContent=tr('图形模板','Templates')
    this.padPopover=options.createDiv({cls:'ii-pad-popover'})
    const popHead=this.popHead=this.padPopover.createDiv({cls:'ii-pop-head'})
    this.popTitle=popHead.createEl('span')
    this.popClose=popHead.createEl('button',{cls:'ii-pop-close',attr:{type:'button','aria-label':tr('关闭面板','Close panel'),title:tr('关闭面板','Close panel')}})
    setIcon(this.popClose,'x')
    this.popClose.onclick=()=>{this.drawerMode=null;this.moreOpen=false;this.draw()}
    this.popBody=this.padPopover.createDiv({cls:'ii-pop-body'})
    group=this.quick=options.createDiv({cls:'ii-group ii-quick'})
    this.styleBtn=button(tr('颜色与粗细','Color & stroke'),null,()=>{
      const p=this.prefs
      this.moreOpen=false
      const target=(p.mode==='erase'||p.mode==='cut')?'eraser':'style'
      this.drawerMode=this.drawerMode===target?null:target
    })
    this.styleBtn.className='ii-style-dot'
    this.styleBtn.createEl('span')
    this.moreBtn=button(tr('更多工具','More tools'),'ellipsis',()=>{
      const fullPad=this.tablet&&(!!this.parent||!!this.companion)
      if(fullPad){
        this.drawerMode=this.drawerMode==='more'?null:'more'
        this.moreOpen=this.drawerMode==='more'
      }else{
        this.moreOpen=!this.moreOpen
      }
    })
    this.extra=options.createDiv({cls:'ii-group ii-extra'})
    this.shapeGroup.classList.add('ii-shape-tools')
    group=this.statusBox=root.createDiv({cls:'ii-status'})
    this.info=button(t('重新读取或重试保存'),null,e=>{
      if(!b.error&&!b.waiting&&b.plugin.session?.paired&&!this.editing){
        b.plugin.showConnectionMenu?.(e)
        return
      }
      b.sync()
    })
    this.info.className='ii-info'
    const exportLabel=tr('另存恢复副本','Save recovery copy')
    this.recover=button(exportLabel,null,async()=>{
      if(!b.ready||!b.error||!b.pending.length)return
      this.recover.disabled=true
      const path='Sketchleaf-'+b.id+'-'+uid().slice(0,8)+'.svg'
      try{
        await b.vault.create(path,encode(b.disk))
        new Notice(tr('恢复副本已保存到仓库根目录 · ','Recovery copy saved at vault root · ')+path,10000)
      }catch(e){
        new Notice(tr('副本保存失败 · ','Recovery copy failed · ')+e.message)
      }finally{this.recover.disabled=false}
    })
    this.recover.className='ii-info'
    this.recover.textContent=exportLabel
    group=this.launcher=root.createDiv({cls:'ii-launcher'})
    this.followBtn=button(tr('在 iPad 书写','Write on iPad'),null,()=>b.plugin.session?.request(b))
    this.followBtn.textContent=tr('在 iPad 书写','Write on iPad')
    this.followBtn.className='ii-edit'
    this.edit=button(t('编辑画板'),'pencil',()=>{
      this.prefs.mode='select'
      this.shapePage=this.prefs.shapePage=false
      if(this.tablet&&!this.parent&&!b.diagnostic){
        this.expand()
        return
      }
      if(!this.tablet&&!this.parent&&!this.companion&&!b.diagnostic)this.enterFullscreen()
      this.editing=true
      this.draw()
      if(!this.tablet)this.canvas.focus({preventScroll:true})
    })
    this.edit.createEl('span').textContent=t('编辑')
    this.edit.className='ii-edit'
    root.addEventListener('keydown',e=>{
      if(e.target.tagName!=='SELECT'&&e.key==='Escape'&&this.editing&&!this.active){
        e.stopPropagation();e.preventDefault()
        if(this.parent)this.parent.collapse()
        else if(this.companion)b.plugin.companion?.close()
        else {this.leaveEdit();if(root.isConnected)this.draw()}
      }
    })
    this.viewport=root.createDiv({cls:'ii-viewport'})
    this.viewport.after(this.row)
    this.viewport.appendChild(this.statusBox)
    this.viewW=1200;this.viewH=640;this.scaleX=2;this.scaleY=2
    const canvas=this.viewport.createEl('canvas',{attr:{width:'2400',height:'1280','aria-label':t('手写画板')}})
    this.canvas=canvas
    canvas.tabIndex=-1
    this.ctx=canvas.getContext('2d')
    const live=this.viewport.createEl('canvas',{cls:'ii-live',attr:{width:'2400',height:'1280','aria-hidden':'true'}})
    this.liveCanvas=live
    this.liveCtx=live.getContext('2d')
    this.hud=this.viewport.createDiv({cls:'ii-hud'})
    this.minimap=this.hud.createEl('canvas',{cls:'ii-minimap',attr:{width:'320',height:'192','aria-label':tr('迷你地图','Minimap'),hidden:''}})
    this.minimapCtx=this.minimap.getContext('2d')
    let mapDrag=false
    const jumpMap=e=>{
      const g=this.minimapGeom
      if(!g)return
      const r=this.minimap.getBoundingClientRect()
      if(!r.width||!r.height)return
      const mx=(e.clientX-r.left)*g.mw/r.width,my=(e.clientY-r.top)*g.mh/r.height
      const wx=g.left+(mx-g.ox)/g.scale,wy=g.top+(my-g.oy)/g.scale
      this.x=clamp(wx-this.viewW/2/this.zoom,-LIMIT,LIMIT)
      this.y=clamp(wy-this.viewH/2/this.zoom,-LIMIT,LIMIT)
      this.paint()
    }
    this.minimap.onpointerdown=e=>{
      e.stopPropagation();if(e.cancelable)e.preventDefault()
      mapDrag=true;try{this.minimap.setPointerCapture(e.pointerId)}catch{ /* The pointer may already have been released. */ }
      jumpMap(e)
    }
    this.minimap.onpointermove=e=>{if(mapDrag){e.stopPropagation();jumpMap(e)}}
    this.minimap.onpointerup=this.minimap.onpointercancel=e=>{
      if(!mapDrag)return
      mapDrag=false;e.stopPropagation()
      try{if(this.minimap.hasPointerCapture?.(e.pointerId))this.minimap.releasePointerCapture(e.pointerId)}catch{ /* The pointer may already have been released. */ }
    }
    this.toastEl=this.hud.createDiv({cls:'ii-toast',attr:{'aria-live':'polite',hidden:''}})
    this.selBar=this.hud.createDiv({cls:'ii-selbar',attr:{hidden:''}})
    const selAct=(label,icon,act,cls='')=>{
      const btn=this.selBar.createEl('button',{cls,attr:{type:'button','aria-label':label,title:label}})
      if(icon)setIcon(btn,icon)
      btn.onclick=()=>{if(!this.active){act();this.draw()}}
      return btn
    }
    this.selSwatches=colors.map((color,i)=>{
      const btn=selAct(pens[i],null,()=>this.arrange('ink'+i),'ii-sel-swatch')
      const dot=btn.createEl('span')
      dot.style.backgroundColor=color
      return btn
    })
    this.selFill=this.selBar.createEl('select',{cls:'ii-choice ii-sel-size',attr:{'aria-label':tr('填充颜色','Fill color'),title:tr('填充颜色','Fill color')}})
    for(const [val,cn,en] of fillChoices)this.selFill.createEl('option',{attr:{value:val}}).textContent=tr(cn,en)
    this.selFill.onchange=()=>{if(!this.active){this.arrange('fill:'+this.selFill.value);this.draw()}}
    this.selRx=this.selBar.createEl('select',{cls:'ii-choice ii-sel-size',attr:{'aria-label':tr('圆角','Corner radius'),title:tr('圆角','Corner radius')}})
    for(const [val,cn,en] of rxChoices)this.selRx.createEl('option',{attr:{value:val}}).textContent=tr(cn,en)
    this.selRx.onchange=()=>{if(!this.active){this.arrange('rx:'+this.selRx.value);this.draw()}}
    this.selWidth=this.selBar.createEl('select',{cls:'ii-choice ii-sel-size',attr:{'aria-label':tr('边框粗细','Stroke width'),title:tr('边框粗细','Stroke width')}})
    for(const [val,label] of [['2',t('细')],['4',t('中')],['8',t('粗')]])this.selWidth.createEl('option',{attr:{value:val}}).textContent=label
    this.selWidth.onchange=()=>{if(!this.active){this.arrange('width:'+this.selWidth.value);this.draw()}}
    this.selFontSize=this.selBar.createEl('select',{cls:'ii-choice ii-sel-size',attr:{'aria-label':t('字号'),title:t('字号')}})
    for(const sz of [18,24,32,40,56,72])this.selFontSize.createEl('option',{attr:{value:String(sz)}}).textContent=sz+' px'
    this.selFontSize.onchange=()=>{
      const items=this.selection()
      const texts=items.filter(l=>l.text)
      if(texts.length!==1||this.board.waiting)return
      const old=texts[0],size=Number(this.selFontSize.value)
      if(old.size===size)return
      const host=items.length===2?items.find(l=>ports(l).length===4):null
      const rows=old.text.split('\n'),c=this.ctx
      c.save();c.font=size+'px sans-serif'
      const w=Math.ceil(Math.max(...rows.map(s=>c.measureText(s).width)))+4
      c.restore()
      const h=Math.round(size*1.35)*rows.length
      const box=host?bounds([host]):null
      const lx=box?Math.round((box.left+box.right-w)/2):old.points[0][0]
      const ly=box?Math.round((box.top+box.bottom-h)/2):old.points[0][1]
      const next={...old,id:memberId(groupKey(old)),size,points:[[lx,ly],[lx+w,ly+h]]}
      this.selected=new Set(host?[host.id,next.id]:[next.id])
      this.board.edit({remove:[old],add:[next]})
    }
    this.selAlignLeft=selAct(tr('左对齐','Align left'),'align-start-vertical',()=>this.arrange('left'))
    this.selAlignCenter=selAct(tr('左右居中','Center horizontally'),'align-center-vertical',()=>this.arrange('cx'))
    this.selAlignTop=selAct(tr('顶端对齐','Align top'),'align-start-horizontal',()=>this.arrange('top'))
    this.selSpaceX=selAct(tr('水平等间距','Space horizontally'),'align-horizontal-space-around',()=>this.arrange('spaceX'))
    this.selCopy=selAct(t('复制选中笔迹'),'copy',()=>this.transform(24,24,true))
    this.selFront=selAct(tr('置于顶层','Bring to front'),'bring-to-front',()=>this.arrange('front'))
    this.selBack=selAct(tr('置于底层','Send to back'),'send-to-back',()=>this.arrange('back'))
    this.selGroup=selAct(tr('组合','Group'),'group',()=>this.arrange('group'))
    this.selUngroup=selAct(tr('取消组合','Ungroup'),'ungroup',()=>this.arrange('ungroup'))
    this.selSave=selAct(tr('保存为模板','Save template'),'bookmark-plus',()=>this.library())
    this.selDelete=selAct(t('删除选中笔迹'),'trash-2',()=>this.transform(0,0,false,true),'ii-danger')
    for(const name of ['pointerdown','touchstart'])this.selBar.addEventListener(name,e=>e.stopPropagation())
    if(typeof ResizeObserver!=='undefined'){
      this.resizer=new ResizeObserver(()=>{if(this.resizeCanvas())this.paint()})
      this.resizer.observe(this.viewport)
    }
    installZoom(this)
    desktopInput(this)
    root.addEventListener('click',e=>{
      if(!this.tablet&&this.editing&&e.target.closest('button')&&!this.dialog&&!this.helpDialog&&!this.textDialog&&root.isConnected)canvas.focus({preventScroll:true})
    })
    if(fresh&&!tablet&&!this.parent&&root.isConnected)canvas.focus({preventScroll:true})
    if(this.parent){this.x=this.parent.x;this.y=this.parent.y;this.zoom=this.parent.zoom}
    for(const name of ['mousedown','click','dblclick','pointerdown','touchstart']) root.addEventListener(name,e=>e.stopPropagation())
    canvas.ondblclick=e=>{
      if(!this.editing||b.waiting||this.active||!b.ready||this.prefs.mode!=='select')return
      const rect=canvas.getBoundingClientRect()
      const at=this.world((e.clientX-rect.left)*this.viewW/rect.width,(e.clientY-rect.top)*this.viewH/rect.height).map(Math.round)
      const hit=this.hit(at,7)
      if(hit?.text)this.editText(at)
      else if(hit&&ports(hit).length)this.editText(at,hit)
    }
    const expectLost=this.expectLost=new Map()
    const captureCanvas=id=>{
      try{canvas.setPointerCapture(id)}catch(err){
        if(err.name!=='NotFoundError')throw err
      }
    }
    this.releaseActive=a=>{
      if(!a||a.fromTouch)return
      if(a.captured){
        expectLost.set(a.pid,(expectLost.get(a.pid)||0)+1)
        a.captured=false
      }
      try{if(canvas.hasPointerCapture?.(a.pid))canvas.releasePointerCapture(a.pid)}catch{ /* The pointer may already have been released. */ }
    }
    const begin=(e,button,fromTouch=false)=>{
      const p=this.prefs
      const barrelErase=e.pointerType==='pen'&&(button===5||!!(e.buttons&32))
      const resume=this.tablet&&e.pointerType==='pen'&&button===0&&inkTool(p.mode)&&b.canQueueInk
      if(!this.editing||b.waiting&&!resume||!b.ready || this.active || p.mode==='pan' || (e.pointerType==='touch'&&p.mode!=='text'&&!(this.tablet&&p.mode==='select')) || (button!==0&&button!==5&&!barrelErase)) return
      if(e.cancelable)e.preventDefault()
      this.penHover=null
      if(this.tablet&&(this.parent||this.companion)&&(this.drawerMode||this.moreOpen)){
        this.drawerMode=null;this.moreOpen=false
        this.draw()
      }
      if(!this.tablet&&canvas.ownerDocument.activeElement!==canvas)canvas.focus({preventScroll:true})
      if(!fromTouch)captureCanvas(e.pointerId)
      const mode=barrelErase?'erase':p.mode
      const marker=mode==='marker'
      const isShape=shapes.includes(mode)||mode==='connect'||mode==='auto'
      const width=this.tablet&&marker?(p.markerWidth??b.plugin.options.width):this.tablet&&isShape?(p.shapeWidth??p.width):p.width
      const inkIdx=this.tablet&&isShape?(p.shapeInk??p.ink):p.ink
      this.active={startedAsInk:inkTool(mode),pen:e.pointerType==='pen',fromTouch,duplicate:!this.tablet&&e.altKey&&['select','lasso'].includes(mode),touch:e.pointerType==='touch',pid:e.pointerId,mode,hidden:new Set(),line:{id:uid(),color:marker?markers[p.marker]:colors[inkIdx],width:marker?width*7:width,marker,points:[]}}
      if(p.dash&&(shapes.includes(mode)||mode==='connect'||mode==='auto'))this.active.line.dash=p.dash
      if(p.fill&&(mode==='rect'||mode==='oval'))this.active.line.fill=p.fill
      if(p.rx&&mode==='rect')this.active.line.rx=p.rx
    }
    const adoptTouch=e=>{
      this.active.fromTouch=false
      this.active.touchId=null
      this.active.pid=e.pointerId
      captureCanvas(e.pointerId)
    }
    canvas.ongotpointercapture=e=>{
      expectLost.delete(e.pointerId)
      if(this.active?.pid===e.pointerId)this.active.captured=true
    }
    canvas.onpointerdown=e=>{
      if(this.tablet&&e.pointerType==='pen')this.lastPenAt=Date.now()
      if(this.active?.fromTouch&&e.pointerType==='pen'){
        adoptTouch(e)
        this.sample(e)
        return
      }
      if(this.active)return
      begin(e,e.button)
      if(this.active)this.sample(e)
    }
    const sampleInput=e=>{
      const events=e.getCoalescedEvents?.()
      if(events?.length&&['pen','marker','erase'].includes(this.active.mode)){
        for(const event of events)this.sample(event)
      }
      // Some batches omit the current position. sample skips duplicate points.
      this.sample(e)
    }
    canvas.onpointermove=e=>{
      if(!this.active&&this.editing&&e.pointerType==='mouse'&&this.prefs.mode==='select'){
        const rect=canvas.getBoundingClientRect()
        const at=this.world((e.clientX-rect.left)*this.viewW/rect.width,(e.clientY-rect.top)*this.viewH/rect.height)
        const rh=this.resizeHandleAt(at)
        const hovered=this.hoverShape(at)
        const port=!rh&&this.portAt(at,hovered)
        if(this.hoverNode!==hovered||this.hoverPort?.key!==port?.key){
          this.hoverNode=hovered
          this.hoverPort=port
          this.paintLive()
        }
        const cursors={nw:'nwse-resize',se:'nwse-resize',ne:'nesw-resize',sw:'nesw-resize',n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize'}
        canvas.style.setProperty('--ii-cursor',rh?cursors[rh.handle]:port?'crosshair':this.handleAt(at)?'grab':'default')
      }
      const penContact=e.pointerType==='pen'&&((e.buttons&1)||e.pressure>0||!!(e.buttons&32))
      if(!this.active&&this.editing&&e.pointerType==='pen'&&!penContact){
        const rect=canvas.getBoundingClientRect()
        if(rect.width&&rect.height){
          const at=this.world((e.clientX-rect.left)*this.viewW/rect.width,(e.clientY-rect.top)*this.viewH/rect.height)
          this.penHover={x:at[0],y:at[1]}
          this.paintLive()
        }
      }
      if(this.tablet&&penContact){
        this.lastPenAt=Date.now()
        if(this.active?.fromTouch){
          adoptTouch(e)
        }else if(inkTool(this.prefs.mode)){
          if(this.active&&this.active.pid!==e.pointerId&&(this.active.pen||this.active.touch)){
            if(this.active.touch)this.abort()
            else this.interruptPen()
          }
          if(!this.active){
            this.clearTouchGesture?.()
            begin(e,0)
          }
        }
      }
      if(this.active?.pid===e.pointerId)sampleInput(e)
    }
    canvas.onpointerup=e=>{
      if(this.active?.pid===e.pointerId){
        if(this.tablet&&e.pointerType==='pen')this.lastPenAt=Date.now()
        sampleInput(e)
        this.finish()
      }
    }
    canvas.onpointercancel=e=>{
      if(this.active?.pid===e.pointerId)this.interruptPen()
    }
    canvas.onpointerleave=()=>{
      if(this.hoverNode||this.hoverPort||this.penHover){this.hoverNode=this.hoverPort=this.penHover=null;this.paintLive()}
    }
    canvas.onlostpointercapture=e=>{
      const pending=expectLost.get(e.pointerId)||0
      if(pending){
        if(pending===1)expectLost.delete(e.pointerId)
        else expectLost.set(e.pointerId,pending-1)
        if(!this.active?.captured)return
      }
      if(this.active?.pid===e.pointerId){
        this.active.captured=false
        this.interruptPen()
      }
    }
    // iPadOS WebKit can drop pointerdown/pointerup or trigger Scribble/selection
    // during rapid letter-by-letter Apple Pencil strokes. Prevent default touch
    // handling on the canvas and fall back to stylus TouchEvents when needed.
    const findStylus=list=>Array.from(list||[]).find(t=>t.touchType==='stylus')
    const touchEvent=touch=>({
      clientX:touch.clientX,clientY:touch.clientY,
      pressure:touch.force>0?clamp(touch.force,0,1):0,
      pointerId:'touch:'+touch.identifier,pointerType:'pen',
      button:0,buttons:1,shiftKey:false,altKey:false,
      cancelable:false,preventDefault(){}
    })
    const startStylusTouch=touch=>{
      this.lastPenAt=Date.now()
      if(this.active?.touch)this.abort()
      if(this.active?.pen&&this.active.fromTouch&&this.active.touchId!==touch.identifier)this.interruptPen()
      if(this.active)return
      this.clearTouchGesture?.()
      const synth=touchEvent(touch)
      begin(synth,0,true)
      if(this.active){
        this.active.touchId=touch.identifier
        this.sample(synth)
      }
    }
    canvas.addEventListener('touchstart',e=>{
      if(!this.editing)return
      const stylus=findStylus(e.changedTouches)||findStylus(e.touches)
      if((stylus||this.tablet)&&e.cancelable)e.preventDefault()
      if(stylus&&this.tablet&&inkTool(this.prefs.mode))startStylusTouch(stylus)
    },{passive:false})
    canvas.addEventListener('touchmove',e=>{
      if(!this.editing)return
      const stylus=this.active?.fromTouch
        ?Array.from(e.changedTouches).find(t=>t.identifier===this.active.touchId)
        :findStylus(e.changedTouches)
      if((stylus||findStylus(e.touches)||this.tablet)&&e.cancelable)e.preventDefault()
      if(this.active?.fromTouch){
        if(stylus)this.sample(touchEvent(stylus))
      }else if(stylus&&this.tablet&&inkTool(this.prefs.mode)&&!this.active){
        startStylusTouch(stylus)
      }
    },{passive:false})
    const endStylusTouch=e=>{
      if(!this.editing)return
      if(this.active?.fromTouch){
        const stylus=Array.from(e.changedTouches).find(t=>t.identifier===this.active.touchId)
        if(!stylus)return
        if(e.cancelable)e.preventDefault()
        this.lastPenAt=Date.now()
        if(e.type==='touchend'){this.sample(touchEvent(stylus));this.finish()}
        else this.interruptPen()
        return
      }
      const stylus=findStylus(e.changedTouches)
      if(stylus&&!findStylus(e.touches)&&this.active?.pen&&this.active.startedAsInk){
        this.lastPenAt=Date.now()
        if(e.type==='touchend'){this.sample(touchEvent(stylus));this.finish()}
        else this.interruptPen()
      }
    }
    canvas.addEventListener('touchend',endStylusTouch,{passive:false})
    canvas.addEventListener('touchcancel',endStylusTouch,{passive:false})
    this.draw()
    if(!this.parent){
      if(!b.diagnostic)b.plugin.session?.watch(b)
      b.sync()
      if(fresh&&!b.diagnostic)this.win.requestAnimationFrame(()=>{if(root.isConnected&&!this.dialog&&!this.fullscreenDialog)this.edit.click()})
    }
  }
  interruptPen(){
    const a=this.active
    // A single pressure-confirmed contact can be a handwritten dot.
    // Never append the cancellation coordinate or commit a partial erase.
    if(this.tablet&&a?.pen&&a.startedAsInk&&(a.line.points.length>1||a.contact))this.finish()
    else this.abort()
  }
  abort(){
    const a=this.active
    this.win.clearTimeout(a?.timer)
    this.active=null
    this.releaseActive?.(a)
    if(this.prefs.mode==='text')this.selected.clear()
    this.paint()
  }
  findText(at){
    return this.board.lines.slice().reverse().find(l=>l.text&&inside(bounds([l]),at,6/this.zoom))
  }
  currentPen(){
    const p=this.prefs
    return p.mode==='marker'?{mode:p.mode,color:p.marker,width:p.markerWidth??this.board.plugin.options.width}:
      {mode:'pen',color:p.ink,width:p.width}
  }
  choosePen(action){
    const b=this.board,plugin=b.plugin
    const list=plugin.favoritePens
    if(action==='save'||action==='forget'){
      const pen=this.currentPen()
      const rest=list.filter(v=>penName(v)!==penName(pen))
      plugin.favoritePens=action==='save'?[pen,...rest].slice(0,4):rest
      if(!b.diagnostic)setInput(plugin,penKey,JSON.stringify(plugin.favoritePens))
    }else if(action.startsWith('use')){
      const item=list[Number(action.slice(3))]
      if(!item)return
      this.tools.get(item.mode).click()
      if(item.mode==='marker'){
        this.prefs.marker=item.color
        this.prefs.markerWidth=item.width
      }else{this.prefs.ink=item.color;this.prefs.width=item.width}
    }
  }
  showPens(){
    const plugin=this.board.plugin
    const list=plugin.favoritePens??=loadPens(plugin)
    const active=penName(this.currentPen())
    if(this.lastPens!==list||this.lastName!==active){
      this.lastPens=list
      this.lastName=active
      this.favorites.replaceChildren()
      const option=(value,name)=>{
        const opt=this.favorites.createEl('option')
        opt.value=value
        opt.textContent=name
      }
      option('',tr('常用笔','Pens'))
      list.forEach((p,i)=>option('use'+i,(penName(p)===active?'✓ ':'')+penName(p)))
      if(list.some(p=>penName(p)===active))option('forget',tr('移除当前笔','Remove current pen'))
      else option('save',list.length===4?tr('收藏并替换末项','Save and replace last'):tr('收藏当前笔','Save current pen'))
    }
    this.favorites.value=''
  }
  library(){
    if(this.libraryDialog||!this.board.ready||this.board.waiting)return
    const app=this.board.plugin.app
    const d=this.libraryDialog=this.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog ii-library'})
    d.onclose=()=>{this.libraryDialog=null;d.remove()}
    d.createEl('h3').textContent=tr('图形模板','Diagram templates')
    const grid=d.createDiv({cls:'ii-cards'})
    const insert=lines=>{
      d.close()
      if(!this.board.waiting)this.pasteObjects({lines,index:0})
      if(!this.tablet)this.canvas.focus({preventScroll:true})
    }
    for(const [id,name] of [['list',tr('链表','Linked list')],['tree',tr('二叉树','Binary tree')],['flow',tr('流程图','Flowchart')]]){
      const lines=diagram(id,this.ctx)
      const card=grid.createEl('button')
      const img=card.createEl('img')
      img.alt=''
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(encode(lines))
      card.createEl('span').textContent=name
      card.onclick=()=>insert(lines)
    }
    d.createEl('h4').textContent=tr('我的模板 · 本机','My templates · This device')
    let entries=[]
    try{
      const stored=app.loadLocalStorage?.(libraryKey)
      if(stored)entries=JSON.parse(stored).map(({name,svg})=>({name,svg,lines:decode(svg)}))
    }catch{d.createEl('p').textContent=tr('无法载入模板','Cannot load templates');entries=null}
    if(entries){
      const list=d.createDiv({cls:'ii-saved'})
      const row=d.createDiv({cls:'ii-text-row'})
      const input=row.createEl('input',{attr:{placeholder:tr('模板名称','Template name'),maxlength:48}})
      const save=row.createEl('button',{cls:'mod-cta'})
      save.textContent=tr('保存选区','Save selection')
      const message=d.createEl('small')
      const persist=next=>{
        try{
          app.saveLocalStorage(libraryKey,JSON.stringify(next.map(({name,svg})=>({name,svg}))))
          entries=next
          render()
        }catch{message.textContent=tr('保存失败，请检查设备空间','Save failed. Check device storage.')}
      }
      const render=()=>{
        list.replaceChildren()
        for(const item of entries){
          const entry=list.createDiv({cls:'ii-text-row'})
          const use=entry.createEl('button')
          use.textContent=item.name
          use.onclick=()=>insert(item.lines)
          const remove=entry.createEl('button')
          remove.textContent=tr('移除','Remove')
          remove.onclick=()=>{
            remove.textContent=tr('确认移除','Confirm')
            remove.onclick=()=>persist(entries.filter(e=>e!==item))
          }
        }
      }
      render()
      save.disabled=!this.selection().length
      if(save.disabled)message.textContent=tr('先选中图形即可保存自定义模板。','Select objects to save your own template.')
      save.onclick=()=>{
        const name=input.value.trim(),lines=this.selection()
        if(!name||entries.some(e=>e.name===name)||!lines.length){
          message.textContent=tr('请选中对象并输入新名称','Select objects and enter a new name')
          return
        }
        message.textContent=''
        persist([...entries,{name,lines,svg:encode(lines)}])
        input.value=''
      }
    }
    const close=d.createEl('button',{cls:'ii-library-close'})
    close.textContent=tr('关闭','Close')
    close.onclick=()=>d.close()
    d.showModal()
  }
  editText(at,node){
    if(this.textDialog)return
    const b=this.board
    const labels=node&&groupKey(node)?b.lines.filter(l=>l.text&&groupKey(l)===groupKey(node)):[]
    const old=this.findText(at)||(labels.length===1?labels[0]:null)
    const key=node?groupKey(node)||newGroup():old&&groupKey(old)
    const [x,y]=old?.points[0]||at
    const inline=!this.tablet&&!!this.hud&&!b.diagnostic
    const d=this.textDialog=(inline?this.hud:this.root.ownerDocument.body).createEl('dialog',{cls:inline?'ii-inline-text ii-text':'ii-dialog ii-text'})
    d.setAttribute('aria-label',t('文本框'))
    if(inline&&old){this.editingTextId=old.id;this.paintStatic()}
    let outsideHandler
    const cleanup=()=>{
      if(outsideHandler){this.root.ownerDocument.removeEventListener('pointerdown',outsideHandler,true);outsideHandler=null}
      if(this.textDialog===d)this.textDialog=null
      d.remove()
      if(this.editingTextId){this.editingTextId=null;this.paintStatic()}
    }
    const dismiss=()=>{if(d.open)d.close();cleanup()}
    d.onclose=cleanup
    const input=d.createEl('textarea',{attr:{'aria-label':t('文本框'),placeholder:t('输入文字'),rows:inline?1:4,maxlength:2000}})
    input.value=old?.text||''
    const row=d.createDiv({cls:'ii-text-row'})
    const sizes=row.createEl('select',{attr:{'aria-label':t('字号')}})
    for(const size of [18,24,32,40,56,72]){
      sizes.createEl('option',{attr:{value:String(size)}}).textContent=size+' px'
    }
    sizes.value=String(old?.size||this.textSize||32)
    const palette=row.createEl('select',{attr:{'aria-label':t('文字颜色')}})
    colors.forEach((c,i)=>{palette.createEl('option',{attr:{value:c}}).textContent=pens[i]})
    palette.value=old?.color||colors[this.prefs.ink]
    const actions=d.createDiv({cls:'ii-text-row'})
    const button=(title,action)=>{
      const btn=actions.createEl('button',{attr:{type:'button'}})
      btn.textContent=title
      btn.onclick=action
      return btn
    }
    const commit=add=>{
      if(!d.open)return
      if(b.waiting||[old,node].some(item=>item&&!b.lines.some(l=>l.id===item.id))){
        new Notice(t('画板已变化，请重新打开文本框'))
        return
      }
      const remove=old?[old]:[]
      if(node&&!groupKey(node)&&add.length){
        remove.unshift(node)
        add.unshift({...node,id:memberId(key)})
        remove.push(...follow(b.lines,remove,add,false,this.height,true))
      }
      this.selected.clear()
      b.edit({remove,add})
      dismiss()
      if(!this.tablet)this.canvas.focus({preventScroll:true})
    }
    if(old)button(t('删除文字'),()=>commit([])).className='ii-delete'
    button(t('取消'),dismiss)
    const save=()=>{
      const text=input.value
      if(!text.trim()||!cleanText(text)){input.focus();return}
      const size=this.textSize=Number(sizes.value)
      const rows=text.split('\n')
      const c=this.ctx
      c.save();c.font=size+'px sans-serif'
      const w=Math.ceil(Math.max(...rows.map(s=>c.measureText(s).width)))+4
      c.restore()
      const h=Math.round(size*1.35)*rows.length
      const box=node?bounds([node]):old&&key?bounds([old]):null
      const left=box?Math.round((box.left+box.right-w)/2):x,top=box?Math.round((box.top+box.bottom-h)/2):y
      const points=[[left,top],[left+w,top+h]]
      if(!points.every(validPoint)){new Notice(t('坐标超出画板'));return}
      commit([{id:memberId(key),text,size,width:1,color:palette.value,points}])
    }
    button(t('保存文字'),save).className='mod-cta'
    d.onkeydown=e=>{
      e.stopPropagation()
      if(!e.isComposing&&e.key==='Escape'){e.preventDefault();dismiss();if(!this.tablet)this.canvas.focus({preventScroll:true})}
      else if(!e.isComposing&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();save()}
    }
    if(inline){
      const controls=d.createDiv({cls:'ii-inline-bar'})
      controls.append(row,actions)
      d.prepend(controls)
      const syncStyle=()=>{
        const rect=this.viewport.getBoundingClientRect()
        const scale=this.zoom*(rect.width||this.viewW)/this.viewW
        const px=Math.max(13,Math.round(Number(sizes.value)*scale))
        input.style.fontSize=px+'px'
        input.style.color=displayColor(palette.value,this.dark)
        input.style.removeProperty('height')
        input.style.height=Math.max(px*1.45,input.scrollHeight)+'px'
        const box=node?bounds([node]):old?bounds([old]):null
        const ax=box?(box.left+box.right)/2:x,ay=box?box.top:y
        const sx=(ax-this.x)*scale,sy=(ay-this.y)*scale
        const dw=Math.min(340,Math.max(210,rect.width-80))
        const left=clamp(Math.round(box?sx-dw/2:sx),58,Math.max(58,rect.width-dw-12))
        const top=clamp(Math.round(sy-42),54,Math.max(54,rect.height-120))
        d.style.left=left+'px'
        d.style.top=top+'px'
      }
      input.oninput=sizes.onchange=palette.onchange=syncStyle
      for(const name of ['pointerdown','mousedown','click','dblclick'])d.addEventListener(name,e=>e.stopPropagation())
      d.show()
      syncStyle()
      outsideHandler=e=>{
        if(d.open&&!d.contains(e.target)){
          if(e.target===this.canvas){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
          if(input.value.trim()&&cleanText(input.value))save()
          else dismiss()
        }
      }
      this.root.ownerDocument.addEventListener('pointerdown',outsideHandler,true)
    }else d.showModal()
    input.focus()
  }
  enterFullscreen(){
    if(this.fullscreenDialog||this.tablet||this.parent||this.companion||this.board.diagnostic)return
    const doc=this.root.ownerDocument
    const h=Math.round(this.root.getBoundingClientRect().height)
    const ph=this.placeholder=doc.createElement('div')
    ph.className='ii-placeholder'
    if(h>0)ph.style.height=h+'px'
    if(this.root.parentElement)this.root.before(ph)
    const dialog=this.fullscreenDialog=doc.body.createEl('dialog',{cls:'ii-dialog ii-desktop-dialog'})
    dialog.classList.toggle('ii-dark-dialog',!!this.dark)
    dialog.setAttribute('aria-label',t('编辑画板'))
    dialog.appendChild(this.root)
    dialog.oncancel=e=>{
      e.preventDefault()
      if(this.textDialog?.open||this.active)return
      if(this.selected.size){this.selected.clear();this.draw();return}
      this.leaveEdit()
      if(this.root.isConnected)this.draw()
    }
    dialog.showModal()
  }
  exitFullscreen(){
    const dialog=this.fullscreenDialog
    if(!dialog)return
    this.fullscreenDialog=null
    dialog.oncancel=null
    if(this.placeholder?.isConnected)this.placeholder.replaceWith(this.root)
    else if(this.containerEl?.isConnected)this.containerEl.appendChild(this.root)
    this.placeholder=null
    if(dialog.open)dialog.close()
    dialog.remove()
  }
  expand(){
    if(this.dialog||!this.editing&&!this.tablet)return
    this.clearGesture()
    if(this.tablet)this.editing=false
    const dialog=this.dialog=this.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog'})
    dialog.setAttribute('aria-label',t('放大书写'))
    const child=this.child=new Panel(dialog,this.board,this)
    if(this.tablet)dialog.classList.add('ii-tablet-dialog')
    dialog.onclose=()=>this.collapse()
    dialog.showModal()
    child.load()
  }
  collapse(){
    if(!this.dialog)return
    this.dialog.onclose=null
    if(this.dialog.open)this.dialog.close()
    this.x=this.child.x;this.y=this.child.y;this.zoom=this.child.zoom
    this.child.unload()
    this.dialog.remove()
    this.dialog=this.child=null
    this.shapePage=this.prefs.shapePage||false
    this.draw()
  }
  history(redo){
    const b=this.board,from=redo?b.redo:b.undo,to=redo?b.undo:b.redo
    const d=from.pop()
    if(d){this.selected.clear();to.push(d);b.edit(redo?d:reverse(d),false)}
  }
  pixelScale(){
    return this.viewW/(this.canvas.getBoundingClientRect().width||this.viewW)/this.zoom
  }
  resizeCanvas(){
    const rect=this.viewport.getBoundingClientRect()
    const cssW=rect.width,cssH=rect.height
    if(!cssW||!cssH)return false
    const aspect=cssW/cssH
    const nextViewW=1200
    const nextViewH=Math.abs(aspect-1200/640)<.02?640:Math.max(320,Math.round(1200/aspect))
    const dpr=clamp(this.root.ownerDocument.defaultView?.devicePixelRatio||2,1,3)
    let bw=Math.max(nextViewW*2,Math.round(cssW*dpr))
    let bh=Math.round(bw*nextViewH/nextViewW)
    const maxDim=3600,maxPixels=8000000
    if(Math.max(bw,bh)>maxDim){
      const k=maxDim/Math.max(bw,bh)
      bw=Math.round(bw*k);bh=Math.round(bh*k)
    }
    if(bw*bh>maxPixels){
      const k=Math.sqrt(maxPixels/(bw*bh))
      bw=Math.round(bw*k);bh=Math.round(bh*k)
    }
    if(this.viewW===nextViewW&&this.viewH===nextViewH&&this.canvas.width===bw&&this.canvas.height===bh)return false
    this.viewW=nextViewW
    this.viewH=nextViewH
    this.scaleX=bw/nextViewW
    this.scaleY=bh/nextViewH
    this.canvas.width=this.liveCanvas.width=bw
    this.canvas.height=this.liveCanvas.height=bh
    this.inkLayer=null
    return true
  }
  hit(point,pixels){
    const radius=pixels*this.pixelScale()
    let interior
    const lines=this.board.lines
    for(let i=lines.length-1;i>=0;i--){
      const line=lines[i]
      if(!inside(strokeBounds(line),point,radius+line.width/2))continue
      if(near(point,line,radius))return line
      if(!interior&&ports(line).length&&polygonContains(line.points,point))interior=line
    }
    return interior
  }
  selectedRoute(){
    if(!['select','lasso'].includes(this.prefs.mode)||this.selected.size!==1)return
    const lines=this.selection()
    return lines.length===1?routeInfo(lines[0]):undefined
  }
  handleAt(point){
    const info=this.selectedRoute()
    if(!info)return
    let dist=(this.tablet?19:10)*this.pixelScale(),handle
    for(const name of ['start','end','mid']){
      if(!info[name])continue
      const d=Math.hypot(point[0]-info[name][0],point[1]-info[name][1])
      if(d<dist){dist=d;handle=name}
    }
    return handle&&{info,handle}
  }
  replaceRoute(old,line){
    if(this.board.waiting||!this.board.lines.some(l=>l.id===old.id))return
    this.selected=new Set([line.id])
    this.board.edit({remove:[old],add:[line]})
  }
  lineOption(key,value){
    const info=this.selectedRoute()
    if(!info){this.prefs[key]=value;return}
    const old=info.line,line={...old,id:uid()}
    if(key==='dash')line.dash=value||undefined
    else{
      info[key]=value
      if(key==='route')delete info.bend
      line.points=reroute(info,info.start,info.end)
    }
    this.replaceRoute(old,line)
  }
  inSelection(point){
    const lines=this.selection()
    if(!lines.length)return false
    if(lines.length===1)return this.hit(point,8)===lines[0]
    return inside(bounds(lines),point,10/this.zoom)
  }
  selection(){
    const lines=this.board.lines
    if(!this.selected.size)return []
    const groups=new Set(lines.filter(l=>this.selected.has(l.id)).map(groupKey).filter(Boolean))
    if(groups.size)for(const l of lines)if(groups.has(groupKey(l)))this.selected.add(l.id)
    return lines.filter(l=>this.selected.has(l.id))
  }
  arrange(action){
    const lines=this.selection()
    if(!action||!lines.length||this.board.waiting||this.active)return
    // Bound connectors follow their nodes and do not occupy a layout slot.
    const layout=action.startsWith('space')||['left','right','top','bottom','cx','cy'].includes(action)
    const picked=new Set(lines.map(l=>l.id))
    const items=layout?lines.filter(l=>!l.link?.split(':').some(k=>picked.has(k.slice(0,-1)))):lines
    const parts=units(items)
    if(action==='save'){this.library();return}
    if(/^ink[0-3]$/.test(action)){
      const index=Number(action.at(-1))
      const add=lines.map(l=>({...l,id:memberId(groupKey(l)),color:(l.marker?markers:colors)[index]}))
      this.selected=new Set(add.map(l=>l.id))
      lines.push(...follow(this.board.lines,lines,add,false,this.height,true))
      this.board.edit({remove:lines,add})
      return
    }
    if(action.startsWith('fill:')){
      const fill=action.slice(5)||undefined
      const add=lines.map(l=>ports(l).length===4?{...l,id:memberId(groupKey(l)),fill}:{...l,id:memberId(groupKey(l))})
      this.selected=new Set(add.map(l=>l.id))
      lines.push(...follow(this.board.lines,lines,add,false,this.height,true))
      this.board.edit({remove:lines,add})
      return
    }
    if(action.startsWith('rx:')){
      const rx=Number(action.slice(3))||undefined
      const add=lines.map(l=>isRectShape(l)?{...l,id:memberId(groupKey(l)),rx}:{...l,id:memberId(groupKey(l))})
      this.selected=new Set(add.map(l=>l.id))
      lines.push(...follow(this.board.lines,lines,add,false,this.height,true))
      this.board.edit({remove:lines,add})
      return
    }
    if(['front','back','up','down'].includes(action)){this.reorder(action);return}
    if(action.startsWith('width:')){
      const width=Number(action.slice(6))
      if(![2,4,8].includes(width))return
      const add=lines.map(l=>!l.text&&!l.marker?{...l,id:memberId(groupKey(l)),width,widths:undefined}:{...l,id:memberId(groupKey(l))})
      this.selected=new Set(add.map(l=>l.id))
      lines.push(...follow(this.board.lines,lines,add,false,this.height,true))
      this.board.edit({remove:lines,add})
      return
    }
    const box=bounds(items),factor=action==='grow'?1.25:action==='shrink'?0.8:1
    const center=[(box.left+box.right)/2,(box.top+box.bottom)/2]
    const moves=new Map()
    let group
    if(action==='group'||action==='ungroup'){
      if(action==='group'&&parts.length<2)return
      group=action==='group'?newGroup():null
    }else if(factor===1){
      const axis=['left','cx','right','spaceX'].includes(action)?0:1
      const lo=axis?'top':'left',hi=axis?'bottom':'right',space=action.startsWith('space')
      if(parts.length<(space?3:2))return
      const blocks=parts.map(items=>({items,...bounds(items)})).sort((a,b)=>a[lo]-b[lo])
      const gap=(box[hi]-box[lo]-blocks.reduce((n,b)=>n+b[hi]-b[lo],0))/(blocks.length-1)
      let pos=box[lo]
      for(const block of blocks){
        const shift=Math.round(space?pos-block[lo]:action==='cx'||action==='cy'?center[axis]-(block[lo]+block[hi])/2:box[action]-block[action])
        for(const l of block.items)moves.set(l,axis?[0,shift]:[shift,0])
        pos+=gap+block[hi]-block[lo]
      }
    }
    const add=lines.map(l=>{
      const next={...l,id:memberId(group===undefined?groupKey(l):group)}
      const move=moves.get(l)||[0,0]
      const project=p=>p.map((v,k)=>Math.round(center[k]+factor*(v-center[k])+move[k]))
      const route=factor!==1&&routeInfo(l)
      if(route){
        if(route.bend)route.bend=route.bend.map(v=>v*factor)
        next.points=reroute(route,project(route.start),project(route.end))
      }else next.points=l.points.map(project)
      if(l.text&&factor!==1){
        const target=l.size*factor
        next.size=[18,24,32,40,56,72].reduce((a,b)=>Math.abs(a-target)<Math.abs(b-target)?a:b)
        next.points[1]=next.points[0].map((v,k)=>v+Math.round((l.points[1][k]-l.points[0][k])*next.size/l.size))
      }
      return next
    })
    if(add.some(l=>!l.points.every(validPoint)))return new Notice(t('坐标超出画板'))
    this.selected=new Set(add.map(l=>l.id))
    lines.push(...follow(this.board.lines,lines,add,false,this.height,true))
    this.board.edit({remove:lines,add})
  }
  reorder(dir){
    const all=this.board.lines,selected=this.selection()
    if(!selected.length||selected.length===all.length||this.board.waiting||this.active)return
    const selSet=new Set(selected.map(l=>l.id))
    const picked=all.filter(l=>selSet.has(l.id))
    const rest=all.filter(l=>!selSet.has(l.id))
    let nextOrder
    if(dir==='front')nextOrder=[...rest,...picked]
    else if(dir==='back')nextOrder=[...picked,...rest]
    else if(dir==='up'){
      let maxIdx=-1
      all.forEach((l,i)=>{if(selSet.has(l.id))maxIdx=i})
      if(maxIdx>=all.length-1)return
      const above=all[maxIdx+1],g=groupKey(above)
      const skip=new Set(g?all.filter(l=>groupKey(l)===g).map(l=>l.id):[above.id])
      let insertAfter=-1
      rest.forEach((l,i)=>{if(skip.has(l.id))insertAfter=i})
      nextOrder=[...rest.slice(0,insertAfter+1),...picked,...rest.slice(insertAfter+1)]
    }else if(dir==='down'){
      const minIdx=all.findIndex(l=>selSet.has(l.id))
      if(minIdx<=0)return
      const below=all[minIdx-1],g=groupKey(below)
      const skip=new Set(g?all.filter(l=>groupKey(l)===g).map(l=>l.id):[below.id])
      const insertBefore=rest.findIndex(l=>skip.has(l.id))
      nextOrder=[...rest.slice(0,insertBefore),...picked,...rest.slice(insertBefore)]
    }
    if(!nextOrder)return
    let firstDiff=nextOrder.findIndex((l,i)=>l!==all[i])
    if(firstDiff<0)return
    // Ensure any earlier connector referencing a re-ID'd tail node stays linked cleanly.
    const tailSet=new Set(all.slice(firstDiff).map(l=>l.id))
    for(let i=0;i<firstDiff;i++){
      if(all[i].link?.split(':').some(k=>tailSet.has(k.slice(0,-1)))){firstDiff=0;break}
    }
    const tailOld=all.slice(firstDiff),tailNew=nextOrder.slice(firstDiff)
    const idMap=new Map(tailNew.map(l=>[l.id,memberId(groupKey(l))]))
    const remap=link=>link.split(':').map(k=>{const n=idMap.get(k.slice(0,-1));return n?n+k.slice(-1):k}).join(':')
    const add=tailNew.map(l=>({...l,id:idMap.get(l.id),link:l.link?remap(l.link):undefined}))
    this.selected=new Set(picked.map(l=>idMap.get(l.id)))
    this.board.edit({remove:tailOld,add})
  }
  resizeHandles(box){
    const pad=10,l=box.left-pad,t=box.top-pad,r=box.right+pad,b=box.bottom+pad
    const mx=(l+r)/2,my=(t+b)/2
    return [['nw',l,t],['n',mx,t],['ne',r,t],['e',r,my],['se',r,b],['s',mx,b],['sw',l,b],['w',l,my]]
  }
  resizeHandleAt(point){
    if(!this.editing||!['select','lasso'].includes(this.prefs.mode)||!this.selected.size||this.selectedRoute())return null
    const lines=this.selection()
    if(!lines.length)return null
    const box=bounds(lines)
    let best=(this.tablet?20:10)*this.pixelScale(),hit=null
    for(const [handle,hx,hy] of this.resizeHandles(box)){
      const d=Math.hypot(point[0]-hx,point[1]-hy)
      if(d<best){best=d;hit={handle,box,lines}}
    }
    return hit
  }
  hoverShape(point){
    if(this.tablet||!this.editing||this.prefs.mode!=='select'||this.board.waiting)return null
    const pad=18*this.pixelScale()
    const lines=this.board.lines
    for(let i=lines.length-1;i>=0;i--){
      const l=lines[i]
      if(ports(l).length===4&&inside(strokeBounds(l),point,pad))return l
    }
    return null
  }
  portAt(point,shape=this.hoverNode){
    if(this.tablet||!this.editing||this.prefs.mode!=='select'||this.board.waiting)return null
    const target=shape||this.hoverShape(point)
    if(!target)return null
    const pts=ports(target)
    let best=11*this.pixelScale(),hit=null
    pts.forEach((pt,index)=>{
      const d=Math.hypot(point[0]-pt[0],point[1]-pt[1])
      if(d<best){best=d;hit={line:target,index,point:pt,key:target.id+index}}
    })
    return hit
  }
  computeResize(a,p,keepRatio,fromCenter){
    const ob=a.origBox,h=a.resizeHandle
    let {left,top,right,bottom}=ob
    const ow=Math.max(1,right-left),oh=Math.max(1,bottom-top)
    const minSize=12
    const cx=(left+right)/2,cy=(top+bottom)/2
    const hasL=h.includes('w'),hasR=h.includes('e'),hasT=h.includes('n'),hasB=h.includes('s')
    if(hasL)left=Math.min(p[0],right-minSize)
    if(hasR)right=Math.max(p[0],left+minSize)
    if(hasT)top=Math.min(p[1],bottom-minSize)
    if(hasB)bottom=Math.max(p[1],top+minSize)
    if(fromCenter){
      if(hasL||hasR){const hw=Math.max(minSize/2,Math.abs(p[0]-cx));left=cx-hw;right=cx+hw}
      if(hasT||hasB){const hh=Math.max(minSize/2,Math.abs(p[1]-cy));top=cy-hh;bottom=cy+hh}
    }
    if(keepRatio&&(hasL||hasR)&&(hasT||hasB)){
      const sx=(right-left)/ow,sy=(bottom-top)/oh,s=Math.max(sx,sy)
      const nw=ow*s,nh=oh*s
      if(fromCenter){left=cx-nw/2;right=cx+nw/2;top=cy-nh/2;bottom=cy+nh/2}
      else{
        if(hasL)left=right-nw;else right=left+nw
        if(hasT)top=bottom-nh;else bottom=top+nh
      }
    }
    a.guides=[];a.sizeGuides=[]
    const others=this.snapNodes(this.selected)
    const edges=(b,k)=>k?[b.top,b.bottom,b.cy]:[b.left,b.right,b.cx]
    const tol=7*this.pixelScale()
    if(!keepRatio&&!fromCenter&&!a.noSnap){
      if(hasL||hasR){
        let best=tol,snapV
        const cur=hasL?left:right
        for(const b of others)for(const v of edges(b,0)){
          const d=Math.abs(v-cur)
          if(d<best){best=d;snapV=v}
        }
        if(snapV!==undefined){
          if(hasL&&snapV<=right-minSize){left=snapV;a.guides[0]=snapV}
          else if(hasR&&snapV>=left+minSize){right=snapV;a.guides[0]=snapV}
        }else{
          let bestW=tol,match
          const curW=right-left
          for(const b of others){
            const d=Math.abs(b.w-curW)
            if(b.w>=minSize&&d<bestW){bestW=d;match=b}
          }
          if(match){
            if(hasL)left=right-match.w;else right=left+match.w
            a.sizeGuides.push({axis:0,size:Math.round(match.w),ref:match,cur:{left,top,right,bottom}})
          }
        }
      }
      if(hasT||hasB){
        let best=tol,snapV
        const cur=hasT?top:bottom
        for(const b of others)for(const v of edges(b,1)){
          const d=Math.abs(v-cur)
          if(d<best){best=d;snapV=v}
        }
        if(snapV!==undefined){
          if(hasT&&snapV<=bottom-minSize){top=snapV;a.guides[1]=snapV}
          else if(hasB&&snapV>=top+minSize){bottom=snapV;a.guides[1]=snapV}
        }else{
          let bestH=tol,match
          const curH=bottom-top
          for(const b of others){
            const d=Math.abs(b.h-curH)
            if(b.h>=minSize&&d<bestH){bestH=d;match=b}
          }
          if(match){
            if(hasT)top=bottom-match.h;else bottom=top+match.h
            a.sizeGuides.push({axis:1,size:Math.round(match.h),ref:match,cur:{left,top,right,bottom}})
          }
        }
      }
      for(const sg of a.sizeGuides)sg.cur={left,top,right,bottom}
    }
    const nw=right-left,nh=bottom-top,sx=nw/ow,sy=nh/oh
    const project=pt=>[clamp(Math.round(left+(ob.right>ob.left?(pt[0]-ob.left)*sx:0)),-LIMIT,LIMIT),clamp(Math.round(top+(ob.bottom>ob.top?(pt[1]-ob.top)*sy:0)),-LIMIT,LIMIT)]
    const hostShapes=a.origLines.filter(l=>ports(l).length===4)
    const embedded=hostShapes.length===1&&a.origLines.length===2&&a.origLines.some(l=>l.text&&groupKey(l)&&groupKey(l)===groupKey(hostShapes[0]))
    const add=a.origLines.map(l=>{
      const next={...l,id:memberId(groupKey(l))}
      const route=routeInfo(l)
      if(route){
        if(route.bend)route.bend=[route.bend[0]*sx,route.bend[1]*sy]
        next.points=reroute(route,project(route.start),project(route.end))
      }else next.points=l.points.map(project)
      if(l.text){
        if(embedded){
          const tw=l.points[1][0]-l.points[0][0],th=l.points[1][1]-l.points[0][1]
          const tx=Math.round((left+right-tw)/2),ty=Math.round((top+bottom-th)/2)
          next.size=l.size
          next.points=[[tx,ty],[tx+tw,ty+th]]
        }else{
          const target=l.size*Math.min(sx,sy)
          next.size=[18,24,32,40,56,72].reduce((u,v)=>Math.abs(u-target)<Math.abs(v-target)?u:v)
          next.points[1]=[next.points[0][0]+Math.round((l.points[1][0]-l.points[0][0])*next.size/l.size),next.points[0][1]+Math.round((l.points[1][1]-l.points[0][1])*next.size/l.size)]
        }
      }
      return next
    })
    a.newBox={left,top,right,bottom}
    a.previewLines=add
  }
  snapNodes(exclude=null){
    const list=[]
    for(const l of this.board.lines){
      if(exclude?.has(l.id)||l.link)continue
      if(!l.text&&!ports(l).length)continue
      const b=bounds([l])
      const w=b.right-b.left,h=b.bottom-b.top
      if(w<4&&h<4)continue
      list.push({...b,w,h,cx:(b.left+b.right)/2,cy:(b.top+b.bottom)/2})
    }
    return list
  }
  snapShapeCreate(a,p,keepRatio,noSnap){
    a.guides=[];a.sizeGuides=[]
    if(noSnap)return p
    const others=this.snapNodes()
    if(!others.length)return p
    const tol=7*this.pixelScale()
    let [x,y]=p
    const [sx,sy]=a.start
    const edges=(b,k)=>k?[b.top,b.bottom,b.cy]:[b.left,b.right,b.cx]
    const dirX=x>=sx?1:-1,dirY=y>=sy?1:-1
    let snappedX=false,snappedY=false
    // 1. Edge & center alignment on moving corner
    let bestX=tol,gx
    for(const b of others)for(const v of edges(b,0)){
      const d=Math.abs(v-x)
      if(d<bestX){bestX=d;gx=v}
    }
    if(gx!==undefined){x=Math.round(gx);a.guides[0]=gx;snappedX=true}
    let bestY=tol,gy
    for(const b of others)for(const v of edges(b,1)){
      const d=Math.abs(v-y)
      if(d<bestY){bestY=d;gy=v}
    }
    if(gy!==undefined){y=Math.round(gy);a.guides[1]=gy;snappedY=true}
    // 2. Equal-width / equal-height snapping to existing CS nodes (when not ratio-locked)
    if(!keepRatio){
      const curW=Math.abs(x-sx),curH=Math.abs(y-sy)
      if(!snappedX&&curW>=16){
        let bestW=tol,match
        for(const b of others){
          const d=Math.abs(b.w-curW)
          if(b.w>=16&&d<bestW){bestW=d;match=b}
        }
        if(match){
          x=clamp(Math.round(sx+dirX*match.w),-LIMIT,LIMIT)
          a.sizeGuides.push({axis:0,size:Math.round(match.w),ref:match,cur:{left:Math.min(sx,x),right:Math.max(sx,x),top:Math.min(sy,y),bottom:Math.max(sy,y)}})
        }
      }
      if(!snappedY&&curH>=16){
        let bestH=tol,match
        for(const b of others){
          const d=Math.abs(b.h-curH)
          if(b.h>=16&&d<bestH){bestH=d;match=b}
        }
        if(match){
          y=clamp(Math.round(sy+dirY*match.h),-LIMIT,LIMIT)
          a.sizeGuides.push({axis:1,size:Math.round(match.h),ref:match,cur:{left:Math.min(sx,x),right:Math.max(sx,x),top:Math.min(sy,y),bottom:Math.max(sy,y)}})
        }
      }
      const box={left:Math.min(sx,x),right:Math.max(sx,x),top:Math.min(sy,y),bottom:Math.max(sy,y)}
      for(const sg of a.sizeGuides)sg.cur=box
    }
    return [x,y]
  }
  guides(a){
    const items=this.selection()
    a.guides=[];a.gapGuides=[];a.snap=[0,0]
    if(!items.length||a.duplicate||a.noSnap)return
    const box=bounds(items),delta=a.end.map((v,i)=>v-a.start[i])
    if(Math.hypot(...delta)<1)return
    const edges=(b,k)=>k?[b.top,b.bottom,b.cy]:[b.left,b.right,b.cx]
    const others=this.snapNodes(this.selected)
    const tol=7*this.pixelScale()
    for(const k of [0,1]){
      let best=tol,shift=0
      for(const b of others)for(const v of edges(b,k))for(const u of edges(box,k)){
        const d=v-u-delta[k]
        if(Math.abs(d)<best){a.guides[k]=v;best=Math.abs(d);shift=d}
      }
      if(a.guides[k]!==undefined)a.snap[k]=Math.round(shift)
    }
    // Equal-spacing (smart distribution) snap along any axis not already locked by an edge guide.
    const moved={
      left:box.left+delta[0]+a.snap[0],right:box.right+delta[0]+a.snap[0],
      top:box.top+delta[1]+a.snap[1],bottom:box.bottom+delta[1]+a.snap[1]
    }
    moved.w=moved.right-moved.left;moved.h=moved.bottom-moved.top
    moved.cx=(moved.left+moved.right)/2;moved.cy=(moved.top+moved.bottom)/2
    for(const k of [0,1]){
      if(a.guides[k]!==undefined)continue
      const lo=k?'top':'left',hi=k?'bottom':'right',sz=k?'h':'w',cLo=k?'left':'top',cHi=k?'right':'bottom'
      const peers=others.filter(b=>b[cHi]>=moved[cLo]-24&&b[cLo]<=moved[cHi]+24).sort((u,v)=>u[lo]-v[lo])
      if(peers.length<2)continue
      let best=tol,snapShift,spans
      const leftPeers=peers.filter(b=>b[hi]<=moved[lo]+tol)
      const rightPeers=peers.filter(b=>b[lo]>=moved[hi]-tol)
      // Case 1: Between two neighbors A [gap] M [gap] B
      if(leftPeers.length&&rightPeers.length){
        const L=leftPeers.at(-1),R=rightPeers[0]
        const total=R[lo]-L[hi]-moved[sz]
        if(total>8){
          const target=L[hi]+total/2
          const d=target-moved[lo]
          if(Math.abs(d)<best){
            best=Math.abs(d);snapShift=d
            const mLo=moved[lo]+d,mHi=mLo+moved[sz]
            const mid=(Math.max(L[cLo],moved[cLo],R[cLo])+Math.min(L[cHi],moved[cHi],R[cHi]))/2
            spans=[[L[hi],mLo,mid],[mHi,R[lo],mid]]
          }
        }
      }
      // Case 2: Trailing neighbor pair A [g] B [g] M
      if(leftPeers.length>=2){
        const A=leftPeers.at(-2),B=leftPeers.at(-1)
        const g=B[lo]-A[hi]
        if(g>4){
          const d=(B[hi]+g)-moved[lo]
          if(Math.abs(d)<best){
            best=Math.abs(d);snapShift=d
            const midA=(Math.max(A[cLo],B[cLo])+Math.min(A[cHi],B[cHi]))/2
            const midB=(Math.max(B[cLo],moved[cLo])+Math.min(B[cHi],moved[cHi]))/2
            spans=[[A[hi],B[lo],midA],[B[hi],moved[lo]+d,midB]]
          }
        }
      }
      // Case 3: Leading neighbor pair M [g] A [g] B
      if(rightPeers.length>=2){
        const A=rightPeers[0],B=rightPeers[1]
        const g=B[lo]-A[hi]
        if(g>4){
          const d=(A[lo]-g-moved[sz])-moved[lo]
          if(Math.abs(d)<best){
            best=Math.abs(d);snapShift=d
            const midA=(Math.max(moved[cLo],A[cLo])+Math.min(moved[cHi],A[cHi]))/2
            const midB=(Math.max(A[cLo],B[cLo])+Math.min(A[cHi],B[cHi]))/2
            spans=[[moved[hi]+d,A[lo],midA],[A[hi],B[lo],midB]]
          }
        }
      }
      if(snapShift!==undefined){
        a.snap[k]=Math.round(snapShift)
        for(const [s0,s1,cross] of spans)a.gapGuides.push({axis:k,from:s0,to:s1,cross,gap:Math.round(s1-s0)})
      }
    }
  }
  pasteObjects(clip=this.board.plugin.objectClip){
    const {lines}=clip
    const {left,right,top,bottom}=bounds(lines)
    const [cx,cy]=this.world(this.viewW/2,this.viewH/2)
    const x=(left+right)/2,y=(top+bottom)/2
    const same=clip.path===this.board.path
    const step=Math.round(28/this.zoom)*(clip.index%8+(same?1:0))
    const center=!same||Math.abs(x+step-cx)>(this.viewW*.45)/this.zoom||Math.abs(y+step-cy)>(this.viewH*.44)/this.zoom
    const [dx,dy]=offset(lines,center?Math.round(cx-x)+(same?0:step):step,center?Math.round(cy-y)+(same?0:step):step)
    const groups=new Map()
    const ids=new Map(lines.map(l=>[l.id,duplicateId(l,groups)]))
    const add=lines.map(l=>{
      const copy={...l,id:ids.get(l.id),points:l.points.map(([u,v])=>[round1(u+dx),round1(v+dy)])}
      if(copy.link)copy.link=copy.link.split(':').map(key=>{
        const id=ids.get(key.slice(0,-1))
        return id?id+key.slice(-1):'_'
      }).join(':')
      return copy
    })
    clip.index++
    this.tools.get('select').click()
    this.selected=new Set(ids.values())
    this.board.edit({remove:[],add})
  }
  transform(dx,dy,copy=false,remove=false){
    const lines=this.selection()
    if(!lines.length)return
    const [tx,ty]=offset(lines,dx,dy,this.height)
    if(!remove&&!tx&&!ty)return
    const groups=new Map()
    const add=remove?[]:lines.map(l=>({...l,id:copy?duplicateId(l,groups):memberId(groupKey(l)),points:l.points.map(([x,y])=>[round1(x+tx),round1(y+ty)])}))
    const selected=add.map(l=>l.id)
    if(!remove)lines.push(...follow(this.board.lines,lines,add,copy,this.height))
    this.selected=new Set(selected)
    this.board.edit({remove:copy?[]:lines,add})
  }
  preview(){
    if(this.frame)return
    this.frame=this.win.requestAnimationFrame(()=>{
      this.frame=null
      const a=this.active
      const hiddenCount=a?.hidden?.size||0
      const moving=a?.mode==='move'&&!a.duplicate
      if(hiddenCount!==this.staticHiddenCount||moving!==this.staticMoving)this.paintStatic()
      this.paintLive()
    })
  }
  sample(e) {
    const rect=this.canvas.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const a=this.active
    const freeInk=a.mode==='pen'||a.mode==='marker'
    let p=this.world(clamp((e.clientX-rect.left)*this.viewW/rect.width,0,this.viewW),clamp((e.clientY-rect.top)*this.viewH/rect.height,0,this.viewH)).map(n=>clamp(freeInk?round1(n):Math.round(n),-LIMIT,LIMIT))
    const pxScale=this.viewW/rect.width/this.zoom
    if(!a.start){
      a.start=p
      if(!this.tablet&&!e.ctrlKey&&!e.metaKey&&(a.mode==='rect'||a.mode==='oval')){
        const others=this.snapNodes()
        const tol=6*pxScale
        let bestX=tol,sx,bestY=tol,sy
        for(const b of others){
          for(const v of [b.left,b.right,b.cx]){const d=Math.abs(v-p[0]);if(d<bestX){bestX=d;sx=v}}
          for(const v of [b.top,b.bottom,b.cy]){const d=Math.abs(v-p[1]);if(d<bestY){bestY=d;sy=v}}
        }
        if(sx!==undefined||sy!==undefined)a.start=[sx!==undefined?Math.round(sx):p[0],sy!==undefined?Math.round(sy):p[1]]
      }
      if(a.mode==='select'||a.mode==='lasso'){
        const grab=!e.shiftKey&&!a.duplicate&&this.handleAt(p)
        const resize=!grab&&!e.shiftKey&&!a.duplicate&&this.resizeHandleAt(p)
        const port=!grab&&!resize&&!e.shiftKey&&!a.duplicate&&a.mode==='select'&&this.portAt(p)
        if(grab){
          Object.assign(a,grab,{mode:'handle',line:{...grab.info.line,id:uid()}})
          a.hidden.add(grab.info.line.id)
        }else if(resize){
          Object.assign(a,{mode:'resize',resizeHandle:resize.handle,origBox:resize.box,origLines:resize.lines})
          for(const l of resize.lines)a.hidden.add(l.id)
        }else if(port){
          Object.assign(a,{mode:'arrow',quickPort:port,start:port.point})
          a.line={id:uid(),color:colors[this.prefs.ink],width:this.prefs.width,marker:false,points:[]}
        }else if(!this.tablet&&e.shiftKey&&a.mode==='select'){
          const hit=this.hit(p,7)
          if(hit){
            if(this.selected.has(hit.id)){for(const l of this.selection())if(l===hit||groupKey(hit)&&groupKey(hit)===groupKey(l))this.selected.delete(l.id)}
            else this.selected.add(hit.id)
            a.mode='toggle'
          }
        }else if(this.inSelection(p))a.mode='move'
        else {
          this.selected.clear()
          const hit=a.mode==='select'&&this.hit(p,7)
          if(hit){
            this.selected.add(hit.id)
            a.mode='move'
          }
        }
      }
    }
    if(a.mode==='toggle'||a.mode==='snapped')return
    if(!this.tablet&&e.shiftKey&&(shapes.includes(a.mode)||a.mode==='move'))p=constrain(a.mode,a.start,p)
    if(a.mode==='move'&&a.end&&Math.hypot(p[0]-a.start[0],p[1]-a.start[1])/pxScale<(a.touch?6:3))p=a.start
    if(a.pen&&e.pressure>0)a.contact=true
    if(a.end&&a.end[0]===p[0]&&a.end[1]===p[1])return
    a.end=p
    a.noSnap=!this.tablet&&(!!e.ctrlKey||!!e.metaKey)
    if(a.mode==='resize'){
      this.computeResize(a,p,!!e.shiftKey,!!e.altKey)
      this.preview()
      return
    }
    if(a.mode==='handle'){
      const {info,handle}=a
      let {start,end}=info
      a.changed=Math.hypot(p[0]-a.start[0],p[1]-a.start[1])/pxScale>(a.touch?5:2)
      if(a.changed&&handle==='mid'){
        const bend=p.map((n,k)=>n-(start[k]+end[k])/2)
        a.line.points=routed(start,end,info.route,info.heads,bend)
      }else if(a.changed){
        const target=snap(this.board.lines,p,(this.tablet?20:13)*pxScale)
        const keys=(info.line.link||'_:_').split(':')
        if(handle==='start'){start=target.point;keys[0]=target.key}
        else {end=target.point;keys[1]=target.key}
        a.changed=start[0]!==end[0]||start[1]!==end[1]
        a.line.link=keys.join(':')==='_:_'?undefined:keys.join(':')
        a.line.points=reroute(info,start,end)
      }
      if(!a.changed){a.line.points=info.line.points;a.line.link=info.line.link}
      this.preview()
      return
    }
    if(a.mode==='text'){
      a.label??=this.findText(a.start)
      if(a.label&&Math.hypot(p[0]-a.start[0],p[1]-a.start[1])/pxScale>6){
        this.selected=new Set([a.label.id])
        a.mode='move'
        this.preview()
      }
      return
    }
    if(a.mode==='lasso'){
      a.loop??=[]
      a.loop.push(p)
      this.preview()
      return
    }
    if(a.mode==='move'&&!this.tablet)this.guides(a)
    if(a.mode==='select'||a.mode==='move'){this.preview();return}
    if(a.mode==='cut'){
      a.path??=[]
      a.path.push(p)
      a.radius=this.board.plugin.eraserRadius*pxScale
      this.preview()
      return
    }
    if(a.mode==='erase'){
      const count=a.hidden.size
      const r=12*pxScale
      const [x,y]=a.previous||p
      const n=clamp(Math.ceil(Math.hypot(p[0]-x,p[1]-y)/r),1,160)
      for(let i=1;i<=n;i++){
        const at=[x+(p[0]-x)*i/n,y+(p[1]-y)*i/n]
        for(const l of this.board.lines)if(!a.hidden.has(l.id)&&inside(strokeBounds(l),at,r+l.width/2)&&near(at,l,r))a.hidden.add(l.id)
      }
      a.previous=p
      if(count!==a.hidden.size)this.preview()
      return
    }
    if(a.mode==='connect'||paths.includes(a.mode)){
      const radius=(this.tablet?20:13)*pxScale
      const from=a.quickPort?{point:a.quickPort.point,key:a.quickPort.key}:a.noSnap?{point:a.start,key:'_'}:snap(this.board.lines,a.start,radius)
      let targetP=p
      a.guides=[];a.snapPorts=[]
      const to=a.noSnap?{point:targetP,key:'_'}:snap(this.board.lines,targetP,radius)
      if(to.key==='_'&&!a.noSnap&&!e.shiftKey&&(a.mode==='connect'||(this.prefs.route||'direct')==='direct')){
        const dx=targetP[0]-from.point[0],dy=targetP[1]-from.point[1]
        if(Math.hypot(dx,dy)>24){
          if(Math.abs(dy)<=Math.abs(dx)*0.07){to.point=[targetP[0],from.point[1]];a.guides[1]=from.point[1]}
          else if(Math.abs(dx)<=Math.abs(dy)*0.07){to.point=[from.point[0],targetP[1]];a.guides[0]=from.point[0]}
        }
      }
      if(from.key!=='_')a.snapPorts.push(from.point)
      if(to.key!=='_')a.snapPorts.push(to.point)
      a.line.link=from.key+':'+to.key
      if(a.line.link==='_:_'&&a.mode!=='connect')delete a.line.link
      a.line.points=a.mode==='connect'?geometry('arrow',from.point,to.point,this.height):
        routed(from.point,to.point,this.prefs.route||'direct',a.quickPort?'end':this.prefs.heads??(a.mode==='arrow'?'end':'none'))
      this.preview()
      return
    }
    if(shapes.includes(a.mode)){
      const endP=this.tablet?p:this.snapShapeCreate(a,p,!!e.shiftKey,a.noSnap)
      a.line.points=geometry(a.mode,a.start,endP,this.height)
      this.preview()
      return
    }
    const points=a.line.points
    points.push(p)
    if(this.board.plugin.options.pressure&&a.mode==='pen'&&a.pen){
      a.line.widths??=[]
      if(e.pressure>0){
        const pressure=clamp(e.pressure,0,1)
        // Smooth pressure, not the pointer location, to avoid pen-tip lag.
        a.pressure=this.tablet&&a.pressure!=null ? .55*pressure+.45*a.pressure:pressure
      }
      a.line.widths.push(a.pressure?Math.max(1,Math.round(a.line.width*(.3+1.5*a.pressure))):a.line.widths.at(-1)||a.line.width)
    }
    if(points.length>200)this.preview()
    else this.paintLive()
    // Hold-to-shape: snap a mostly straight line, arrow, rectangle or oval after holding still.
    if(a.anchor&&Math.hypot(p[0]-a.anchor[0],p[1]-a.anchor[1])<5)return
    a.anchor=p
    this.win.clearTimeout(a.timer)
    const box=bounds([{points}])
    const span=Math.max(box.right-box.left,box.bottom-box.top)
    if(this.board.plugin.options.straighten&&span>35)a.timer=this.win.setTimeout(()=>{
      if(this.active!==a)return
      const shaped=recognize(points,this.height)
      if(shaped===points)return
      delete a.line.widths; a.mode='snapped'
      a.line.points=shaped
      this.paintLive()
      if(this.tablet)this.showToast(tr('已转为标准图形','Snapped to shape'))
    },460)
  }
  finish() {
    const a=this.active
    if(!a)return
    this.win.clearTimeout(a.timer)
    this.active=null
    this.releaseActive?.(a)
    if(a.mode==='resize'){
      if(a.previewLines?.length&&!this.board.waiting){
        if(a.previewLines.some(l=>!l.points.every(validPoint)))new Notice(t('坐标超出画板'))
        else{
          const remove=[...a.origLines,...follow(this.board.lines,a.origLines,a.previewLines,false,this.height,true)]
          this.selected=new Set(a.previewLines.map(l=>l.id))
          this.board.edit({remove,add:a.previewLines})
          return
        }
      }
      this.draw()
      return
    }
    if(a.mode==='handle'){
      if(a.changed)this.replaceRoute(a.info.line,a.line)
      this.draw()
      return
    }
    if(a.mode==='toggle'){this.draw();return}
    if(a.mode==='text'){this.editText(a.start);return}
    if(a.mode==='lasso'){
      if(a.loop?.length>2)for(const l of this.board.lines)if(l.points.every(pt=>polygonContains(a.loop,pt)))this.selected.add(l.id)
      this.draw()
      return
    }
    if(a.mode==='select'){
      const box=bounds([{points:[a.start,a.end]}])
      for(const l of this.board.lines)if(l.points.every(pt=>inside(box,pt,2)))this.selected.add(l.id)
      this.draw()
      return
    }
    if(a.mode==='move'){
      if(!a.label&&a.end[0]===a.start[0]&&a.end[1]===a.start[1]){
        const hit=this.hit(a.start,a.touch?12:7)
        const now=Date.now()
        if(this.tablet&&a.pen&&hit&&this.lastTap?.id===hit.id&&now-this.lastTap.at<380&&(hit.text||ports(hit).length===4)){
          this.lastTap=null
          this.selected.clear()
          this.editText(a.start.map(Math.round),hit.text?null:hit)
          return
        }
        if(this.tablet&&a.pen)this.lastTap=hit?{id:hit.id,at:now}:null
        if(units(this.selection()).length>1)this.selected=new Set(hit?[hit.id]:[])
      }else {
        this.lastTap=null
        this.transform(a.end[0]-a.start[0]+(a.snap?.[0]||0),a.end[1]-a.start[1]+(a.snap?.[1]||0),a.duplicate)
      }
      if(a.label)this.selected.clear()
      this.draw()
      return
    }
    const resumeInk=()=>{
      const p=this.prefs
      if(this.tablet&&a.pen&&p.mode===a.mode&&this.board.plugin.options.autoResume===true){
        p.mode=this.shapePage?p.lastShape||'line':p.lastInk||'pen'
      }
    }
    if(a.mode==='cut'){
      const remove=[],add=[]
      const box=bounds([{points:a.path}])
      for(const line of this.board.lines){
        if(line.text)continue
        const pieces=cut(line,a.path,a.radius,box)
        if(pieces){remove.push(line);add.push(...pieces)}
      }
      if(remove.length){resumeInk();this.board.edit({remove,add})}
      else this.draw()
      return
    }
    if((shapes.includes(a.mode)||a.mode==='connect')&&
      (a.start[0]===a.end[0]&&a.start[1]===a.end[1]||
       a.line.link&&a.line.link!=='_:_'&&new Set(a.line.link.split(':')).size===1)){
      if(a.quickPort){this.selected=new Set([a.quickPort.line.id])}
      this.draw()
      return
    }
    if(a.mode==='auto')a.line.points=recognize(a.line.points,this.height)
    if(a.mode==='pen')smooth(a.line)
    if(a.line.points.length===1&&a.line.widths)a.line.widths.push(a.line.widths[0])
    const remove=this.board.lines.filter(l=>a.hidden.has(l.id))
    if(a.line.points.length===1)a.line.points.push(a.line.points[0])
    const add=a.line.points.length?[a.line]:[]
    if(a.mode==='erase'&&remove.length)resumeInk()
    const penInk=this.tablet&&a.pen&&a.startedAsInk
    if(penInk&&this.board.mirror&&add.length){
      this.win.clearTimeout(this.inkPause)
      this.inkPause=this.win.setTimeout(()=>{
        this.inkPause=null
        if(!this.active)this.board.refreshViews()
      },350)
    }
    if(remove.length||add.length){
      this.board.edit({add,remove},true,penInk)
      if(this.inkPause&&add.length&&!remove.length)this.commitLiveStroke(add)
    }else this.draw()
  }
  commitLiveStroke(lines){
    const viewport={left:this.x,top:this.y,right:this.x+this.viewW/this.zoom,bottom:this.y+this.viewH/this.zoom}
    const c=this.ctx
    c.setTransform(this.scaleX,0,0,this.scaleY,0,0)
    c.scale(this.zoom,this.zoom)
    c.translate(-this.x,-this.y)
    for(const line of lines)if(this.visibleStroke(line,viewport))this.stroke(line,line.points,c)
    if(this.inkLayer&&this.inkLayer.x===this.x&&this.inkLayer.y===this.y&&this.inkLayer.zoom===this.zoom){
      for(const line of lines)if(this.visibleStroke(line,viewport))this.stroke(line,line.points,this.inkLayer.ctx)
      this.inkLayer.lines=this.board.lines
    }
    this.paintLive()
  }
  stroke(line,points=line.points,c=this.ctx) {
    const color=line.marker?line.color:displayColor(line.color,this.dark)
    if(line.text){
      const [x,y]=line.points[0]
      c.save()
      c.font=line.size+'px sans-serif'
      c.fillStyle=color
      c.textBaseline='alphabetic'
      line.text.split('\n').forEach((text,i)=>c.fillText(text,x,y+line.size+i*Math.round(line.size*1.35)))
      c.restore()
      return
    }
    c.strokeStyle=color
    c.globalAlpha=line.marker ? .42 : 1
    c.lineWidth=line.width
    c.lineCap=c.lineJoin='round'
    if(points.length===1||points.length===2&&points[0][0]===points[1][0]&&points[0][1]===points[1][1]){
      const width=line.widths?.at(-1)??line.width
      c.save()
      c.fillStyle=color
      c.beginPath()
      c.arc(...points[0],width/2,0,2*Math.PI)
      c.fill()
      c.restore()
      c.globalAlpha=1
      return
    }
    if(line.widths){
      const n=points.length,w=line.widths
      const seg=(p0,p1,p2,w0,w1)=>{
        const steps=Math.min(8,Math.max(1,Math.ceil(Math.abs(w1-w0)*2)))
        if(steps===1){
          c.lineWidth=(w0+w1)/2
          c.beginPath();c.moveTo(p0[0],p0[1]);c.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);c.stroke()
          return
        }
        let px=p0[0],py=p0[1]
        for(let s=1;s<=steps;s++){
          const t=s/steps,mt=1-t
          const nx=mt*mt*p0[0]+2*mt*t*p1[0]+t*t*p2[0]
          const ny=mt*mt*p0[1]+2*mt*t*p1[1]+t*t*p2[1]
          c.lineWidth=w0+(w1-w0)*((s-.5)/steps)
          c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke()
          px=nx;py=ny
        }
      }
      if(n===2){
        seg(points[0],midPoint(points[0],points[1]),points[1],w[0]??line.width,w[1]??w[0]??line.width)
      }else{
        let start=points[0],sw=w[0]??line.width
        for(let i=1;i<n-1;i++){
          const end=midPoint(points[i],points[i+1])
          const ew=((w[i]??line.width)+(w[i+1]??w[i]??line.width))/2
          seg(start,points[i],end,sw,ew)
          start=end;sw=ew
        }
        seg(start,points[n-1],points[n-1],sw,w[n-1]??sw)
      }
      c.globalAlpha=1
      return
    }
    if(line.dash)c.setLineDash(dashPatterns[line.dash])
    c.beginPath()
    const rounded=line.rx&&isRectShape(line)
    const curved=!rounded&&points.length>=3&&!line.dash&&!line.link&&!ports(line).length&&!routeInfo(line)
    if(rounded){
      const b=bounds([line]),rw=b.right-b.left,rh=b.bottom-b.top,r=Math.min(line.rx,rw/2,rh/2)
      if(c.roundRect)c.roundRect(b.left,b.top,rw,rh,r)
      else{
        c.moveTo(b.left+r,b.top);c.arcTo(b.right,b.top,b.right,b.bottom,r)
        c.arcTo(b.right,b.bottom,b.left,b.bottom,r);c.arcTo(b.left,b.bottom,b.left,b.top,r);c.arcTo(b.left,b.top,b.right,b.top,r);c.closePath()
      }
    }else if(curved){
      c.moveTo(points[0][0],points[0][1])
      for(let i=1;i<points.length-1;i++){
        const m=midPoint(points[i],points[i+1])
        c.quadraticCurveTo(points[i][0],points[i][1],m[0],m[1])
      }
      const last=points[points.length-1]
      c.lineTo(last[0],last[1])
    }else{
      for(const [x,y] of points)c.lineTo(x,y)
    }
    if(line.fill){
      c.save()
      c.fillStyle=displayFill(line.fill,this.dark)
      c.globalAlpha=.85
      c.fill()
      c.restore()
    }
    c.stroke()
    if(line.dash)c.setLineDash([])
    c.globalAlpha=1
  }
  // Keep one viewport-sized layer while writing. Committed objects are
  // immutable, so an unchanged prefix can stay rasterized across pen lifts.
  cachedInk(content,viewport){
    if(!this.inkLayer||this.inkLayer.ctx.canvas.width!==this.canvas.width||this.inkLayer.ctx.canvas.height!==this.canvas.height){
      const layer=this.canvas.ownerDocument.createElement('canvas')
      layer.width=this.canvas.width
      layer.height=this.canvas.height
      const ctx=layer.getContext('2d')
      if(!ctx)return false
      this.inkLayer={ctx}
    }
    const cache=this.inkLayer,{ctx,lines}=cache
    let start=0
    if(cache.x===this.x&&cache.y===this.y&&cache.zoom===this.zoom&&cache.viewW===this.viewW&&cache.viewH===this.viewH&&cache.dark===this.dark&&
      lines&&lines.length<=content.length&&lines.every((line,i)=>line===content[i])){
      start=lines.length
    }
    if(!start){
      ctx.setTransform(this.scaleX,0,0,this.scaleY,0,0)
      ctx.clearRect(0,0,this.viewW,this.viewH)
      ctx.scale(this.zoom,this.zoom)
      ctx.translate(-this.x,-this.y)
    }
    for(let i=start;i<content.length;i++){
      const line=content[i]
      if(this.visibleStroke(line,viewport))this.stroke(line,line.points,ctx)
    }
    Object.assign(cache,{x:this.x,y:this.y,zoom:this.zoom,viewW:this.viewW,viewH:this.viewH,dark:this.dark,lines:content})
    this.ctx.drawImage(ctx.canvas,0,0,this.viewW,this.viewH)
    return true
  }
  visibleStroke(line,viewport){
    return line.text||overlaps(strokeBounds(line),viewport,(line.widths?16:line.width/2)+1/this.zoom)
  }
  paintStatic(){
    const c=this.ctx,a=this.active
    const content=this.board.lines
    this.height=640
    c.setTransform(this.scaleX,0,0,this.scaleY,0,0)
    c.clearRect(0,0,this.viewW,this.viewH)
    if(!this.editing){
      const {x,y,width,height}=extent(content)
      this.zoom=Math.min(this.viewW/width,this.viewH/height)
      this.x=x+(width-this.viewW/this.zoom)/2
      this.y=y+(height-this.viewH/this.zoom)/2
    }
    this.dark=isDarkCanvas(this)
    this.zoomBtn.textContent=this.zoom<.005?'<1%':Math.round(this.zoom*100)+'%'
    paintPaper(c,this.paper,this.x,this.y,this.zoom,this.viewW,this.viewH,this.dark)
    const viewport={left:this.x,top:this.y,right:this.x+this.viewW/this.zoom,bottom:this.y+this.viewH/this.zoom}
    const moving=a?.mode==='move'&&!a.duplicate
    this.staticHiddenCount=a?.hidden?.size||0
    this.staticMoving=moving
    const cached=this.editing&&inkTool(this.prefs.mode)&&!this.staticHiddenCount&&!moving&&!this.editingTextId&&content.length>=24&&this.cachedInk(content,viewport)
    if(!this.editing)this.inkLayer=null
    c.scale(this.zoom,this.zoom)
    c.translate(-this.x,-this.y)
    if(!cached)for(const line of content){
      if(a?.hidden.has(line.id)||line.id===this.editingTextId)continue
      if(moving&&this.selected.has(line.id))continue
      if(!this.editing||this.visibleStroke(line,viewport))this.stroke(line,line.points,c)
    }
  }
  paintLive(){
    const c=this.liveCtx,a=this.active
    if(!c)return
    const mirror=this.board.mirror
    c.setTransform(this.scaleX,0,0,this.scaleY,0,0)
    c.clearRect(0,0,this.viewW,this.viewH)
    if(!this.editing&&!mirror?.draft?.length)return
    c.scale(this.zoom,this.zoom)
    c.translate(-this.x,-this.y)
    const selecting=a?.mode==='move'||a?.mode==='resize'||['select','lasso'].includes(this.prefs.mode)
    const lines=selecting?this.selection():[]
    const [dx,dy]=a?.mode==='move'?offset(lines,a.end[0]-a.start[0]+(a.snap?.[0]||0),a.end[1]-a.start[1]+(a.snap?.[1]||0),this.height):[0,0]
    if(a?.mode==='move'){
      c.save();c.translate(dx,dy)
      for(const line of lines)this.stroke(line,line.points,c)
      c.restore()
    }
    if(a?.mode==='resize'&&a.previewLines){
      for(const line of a.previewLines)this.stroke(line,line.points,c)
    }
    const scale=this.pixelScale()
    if(a?.guides){
      c.save();c.lineWidth=1.5/this.zoom;c.strokeStyle='#d6439d';c.setLineDash([7/this.zoom,4/this.zoom])
      a.guides.forEach((v,k)=>{
        c.beginPath();c.moveTo(k?this.x:v,k?v:this.y)
        c.lineTo(k?this.x+this.viewW/this.zoom:v,k?v:this.y+this.viewH/this.zoom);c.stroke()
      })
      c.restore()
    }
    if(a?.gapGuides?.length){
      c.save()
      c.strokeStyle='#e11d74';c.fillStyle='#e11d74';c.lineWidth=1.4*scale
      c.font=(11*scale)+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
      const tick=5*scale
      for(const g of a.gapGuides){
        const mid=(g.from+g.to)/2
        c.beginPath()
        if(g.axis===0){
          c.moveTo(g.from,g.cross);c.lineTo(g.to,g.cross)
          c.moveTo(g.from,g.cross-tick);c.lineTo(g.from,g.cross+tick)
          c.moveTo(g.to,g.cross-tick);c.lineTo(g.to,g.cross+tick)
        }else{
          c.moveTo(g.cross,g.from);c.lineTo(g.cross,g.to)
          c.moveTo(g.cross-tick,g.from);c.lineTo(g.cross+tick,g.from)
          c.moveTo(g.cross-tick,g.to);c.lineTo(g.cross+tick,g.to)
        }
        c.stroke()
        const label=String(g.gap)
        const tw=c.measureText(label).width+8*scale,th=15*scale
        const lx=g.axis===0?mid:g.cross,ly=g.axis===0?g.cross-12*scale:mid
        c.fillStyle='#e11d74'
        c.beginPath();c.roundRect?.(lx-tw/2,ly-th/2,tw,th,4*scale)??c.rect(lx-tw/2,ly-th/2,tw,th);c.fill()
        c.fillStyle='white';c.fillText(label,lx,ly)
      }
      c.restore()
    }
    if(a?.sizeGuides?.length){
      c.save()
      c.strokeStyle='#0d9488';c.lineWidth=1.5*scale
      c.font=(11*scale)+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
      const tick=4*scale,off=10*scale
      for(const sg of a.sizeGuides){
        for(const b of [sg.ref,sg.cur]){
          c.beginPath()
          if(sg.axis===0){
            const y=b.bottom+off
            c.moveTo(b.left,y);c.lineTo(b.right,y)
            c.moveTo(b.left,y-tick);c.lineTo(b.left,y+tick)
            c.moveTo(b.right,y-tick);c.lineTo(b.right,y+tick)
          }else{
            const x=b.right+off
            c.moveTo(x,b.top);c.lineTo(x,b.bottom)
            c.moveTo(x-tick,b.top);c.lineTo(x+tick,b.top)
            c.moveTo(x-tick,b.bottom);c.lineTo(x+tick,b.bottom)
          }
          c.stroke()
        }
        const label='= '+sg.size
        const tw=c.measureText(label).width+8*scale,th=15*scale
        const b=sg.cur
        const lx=sg.axis===0?(b.left+b.right)/2:b.right+off+tw/2+4*scale
        const ly=sg.axis===0?b.bottom+off+11*scale:(b.top+b.bottom)/2
        c.fillStyle='#0d9488'
        c.beginPath();c.roundRect?.(lx-tw/2,ly-th/2,tw,th,4*scale)??c.rect(lx-tw/2,ly-th/2,tw,th);c.fill()
        c.fillStyle='white';c.fillText(label,lx,ly)
      }
      c.restore()
    }
    if(mirror?.draft)for(const line of mirror.draft)this.stroke(line,line.points,c)
    if(this.editing&&(this.prefs.mode==='connect'||paths.includes(this.prefs.mode)||a?.mode==='arrow'||a?.mode==='handle'&&a.handle!=='mid')){
      c.save()
      c.fillStyle='#3170df'
      for(const line of this.board.lines)for(const pt of ports(line)){
        c.beginPath();c.arc(...pt,6,0,2*Math.PI);c.fill()
      }
      if(a?.snapPorts?.length){
        for(const pt of a.snapPorts){
          c.beginPath();c.fillStyle='#2563eb33';c.arc(pt[0],pt[1],12*scale,0,2*Math.PI);c.fill()
          c.beginPath();c.fillStyle='#2563eb';c.strokeStyle='white';c.lineWidth=2*scale;c.arc(pt[0],pt[1],6.5*scale,0,2*Math.PI);c.fill();c.stroke()
        }
      }
      c.restore()
    }else if(!this.tablet&&this.editing&&this.prefs.mode==='select'&&!a&&this.hoverNode){
      c.save()
      ports(this.hoverNode).forEach((pt,idx)=>{
        const hot=this.hoverPort?.line===this.hoverNode&&this.hoverPort.index===idx
        c.beginPath()
        c.fillStyle=hot?'#2563eb':'#3b82f6cc'
        c.strokeStyle='white'
        c.lineWidth=1.8*scale
        c.arc(pt[0],pt[1],(hot?6.5:4.8)*scale,0,2*Math.PI)
        c.fill();c.stroke()
      })
      c.restore()
    }
    if(a?.loop){
      c.save();c.setLineDash([8,5])
      this.stroke({points:[...a.loop,a.loop[0]],width:2,color:'#336edf'},undefined,c)
      c.restore()
    }
    if(a?.path){
      c.save()
      this.stroke({points:[a.path[0],...a.path],color:this.dark?'#1e232cd8':'#ffffffd8',width:2*a.radius},undefined,c)
      c.lineWidth=1.5*this.pixelScale()
      c.strokeStyle='#3976d4'
      c.fillStyle='#3976d418'
      c.beginPath();c.arc(...a.end,a.radius,0,Math.PI*2);c.fill();c.stroke()
      c.restore()
    }
    if(a?.line.points.length)this.stroke(a.line,a.line.points,c)
    const selected=a?.mode==='handle'?routeInfo(a.line):this.selectedRoute()
    if(selected&&this.editing){
      const scale=this.pixelScale()
      c.save()
      c.translate(dx,dy)
      c.lineWidth=1.8*scale
      for(const name of ['start','end','mid']){
        const point=selected[name]
        if(!point)continue
        const mid=name==='mid',r=(this.tablet?7:5)*scale
        c.save()
        c.translate(...point)
        c.strokeStyle='#2466d8'
        c.fillStyle=mid?'#a9d3ff':'white'
        c.beginPath()
        if(mid){c.rotate(Math.PI/4);c.rect(-r*.8,-r*.8,r*1.6,r*1.6)}
        else c.arc(0,0,r,0,Math.PI*2)
        c.fill();c.stroke();c.restore()
      }
      c.restore()
    }else if(lines.length||a?.mode==='select'){
      const box=a?.mode==='resize'&&a.newBox?a.newBox:lines.length?bounds(lines):bounds([{points:[a.start,a.end]}])
      const pad=lines.length?10:0
      c.save()
      c.translate(dx,dy)
      if(a?.mode==='select')c.setLineDash([8*scale,5*scale])
      c.lineWidth=1.6*scale
      c.strokeStyle='#336edf'
      c.fillStyle=a?.mode==='select'?'#336edf14':'#336edf08'
      const args=[box.left-pad,box.top-pad,box.right-box.left+2*pad,box.bottom-box.top+2*pad]
      c.fillRect(...args);c.strokeRect(...args)
      if(lines.length&&a?.mode!=='select'){
        c.setLineDash([])
        c.fillStyle='white'
        c.strokeStyle='#2563eb'
        c.lineWidth=(this.tablet?2:1.6)*scale
        const hs=(this.tablet?6.5:4.4)*scale
        for(const [,hx,hy] of this.resizeHandles(box)){
          c.beginPath()
          if(this.tablet)c.arc(hx,hy,hs,0,2*Math.PI)
          else c.rect(hx-hs,hy-hs,hs*2,hs*2)
          c.fill();c.stroke()
        }
      }
      c.restore()
    }
    if(this.penHover&&this.editing&&!a){
      const p=this.prefs,hx=this.penHover.x,hy=this.penHover.y
      c.save()
      if(p.mode==='cut'||p.mode==='erase'){
        const r=(p.mode==='cut'?this.board.plugin.eraserRadius:12)*scale
        c.strokeStyle='#3976d4';c.fillStyle='#3976d414';c.lineWidth=1.4*scale
        c.setLineDash([4*scale,3*scale])
        c.beginPath();c.arc(hx,hy,r,0,2*Math.PI);c.fill();c.stroke()
      }else if(p.mode==='pen'||p.mode==='marker'){
        const isMarker=p.mode==='marker'
        const w=this.tablet&&isMarker?(p.markerWidth??this.board.plugin.options.width):p.width
        const r=Math.max(2.5*scale,(isMarker?w*3.5:w/2))
        c.fillStyle=isMarker?markers[p.marker]:displayColor(colors[p.ink],this.dark)
        c.globalAlpha=isMarker?.35:.65
        c.beginPath();c.arc(hx,hy,r,0,2*Math.PI);c.fill()
        c.globalAlpha=.85;c.strokeStyle=this.dark?'#ffffffaa':'#0f172a55';c.lineWidth=1.2*scale
        c.stroke()
      }else{
        c.strokeStyle='#2563eb';c.lineWidth=1.4*scale
        c.beginPath();c.arc(hx,hy,4*scale,0,2*Math.PI);c.stroke()
      }
      c.restore()
    }
  }
  showToast(text){
    if(!this.toastEl)return
    this.win.clearTimeout(this.toastTimer)
    this.toastEl.textContent=text
    this.toastEl.hidden=false
    this.toastTimer=this.win.setTimeout(()=>{if(this.toastEl)this.toastEl.hidden=true},1100)
  }
  paintMinimap(){
    if(!this.minimap||!this.minimapCtx)return
    const content=this.board.lines
    const rect=this.viewport.getBoundingClientRect()
    const show=this.editing&&!this.tablet&&!this.board.diagnostic&&this.minimapEnabled&&content.length>0&&(rect.width||0)>=640
    this.minimap.hidden=!show
    if(!show){this.minimapGeom=null;return}
    const c=this.minimapCtx,mw=160,mh=96,dpr=2
    c.setTransform(dpr,0,0,dpr,0,0)
    c.clearRect(0,0,mw,mh)
    const ext=extent(content)
    const vpL=this.x,vpT=this.y,vpW=this.viewW/this.zoom,vpH=this.viewH/this.zoom
    const pad=48
    const left=Math.min(ext.x,vpL)-pad,top=Math.min(ext.y,vpT)-pad
    const right=Math.max(ext.x+ext.width,vpL+vpW)+pad,bottom=Math.max(ext.y+ext.height,vpT+vpH)+pad
    const ww=Math.max(1,right-left),wh=Math.max(1,bottom-top)
    const scale=Math.min((mw-12)/ww,(mh-12)/wh)
    const ox=(mw-ww*scale)/2,oy=(mh-wh*scale)/2
    this.minimapGeom={left,top,scale,ox,oy,mw,mh}
    const tx=x=>ox+(x-left)*scale,ty=y=>oy+(y-top)*scale
    c.lineCap=c.lineJoin='round'
    for(const l of content){
      if(l.text){
        const b=bounds([l])
        c.fillStyle=displayColor(l.color,this.dark)
        c.globalAlpha=.75
        c.fillRect(tx(b.left),ty(b.top),Math.max(3,(b.right-b.left)*scale),Math.max(2,(b.bottom-b.top)*scale))
        c.globalAlpha=1
        continue
      }
      c.beginPath()
      for(let i=0;i<l.points.length;i++){
        const [x,y]=l.points[i]
        if(i===0)c.moveTo(tx(x),ty(y));else c.lineTo(tx(x),ty(y))
      }
      if(l.fill){
        c.fillStyle=displayFill(l.fill,this.dark)
        c.globalAlpha=.85;c.fill();c.globalAlpha=1
      }
      c.strokeStyle=l.marker?l.color:displayColor(l.color,this.dark)
      c.globalAlpha=l.marker?.42:.9
      c.lineWidth=Math.max(1,Math.min(3,l.width*scale*1.5))
      c.stroke()
      c.globalAlpha=1
    }
    const vx=tx(vpL),vy=ty(vpT),vw=Math.max(6,vpW*scale),vh=Math.max(6,vpH*scale)
    c.fillStyle=this.dark?'#60a5fa28':'#2563eb20'
    c.strokeStyle=this.dark?'#60a5fa':'#2563eb'
    c.lineWidth=1.4
    c.fillRect(vx,vy,vw,vh);c.strokeRect(vx,vy,vw,vh)
  }
  renderExportCanvas({bg='light',scale=2,paper=false}={}){
    const lines=this.board.lines
    const b=lines.length?bounds(lines):{left:0,top:0,right:1200,bottom:640}
    const pad=32
    const x=lines.length?Math.floor(b.left-pad):0,y=lines.length?Math.floor(b.top-pad):0
    const w=Math.max(320,(lines.length?Math.ceil(b.right+pad):1200)-x)
    const h=Math.max(200,(lines.length?Math.ceil(b.bottom+pad):640)-y)
    const maxDim=4800
    const effScale=Math.min(scale,maxDim/Math.max(w,h))
    const cw=Math.max(1,Math.round(w*effScale)),ch=Math.max(1,Math.round(h*effScale))
    const out=this.root.ownerDocument.createElement('canvas')
    out.width=cw;out.height=ch
    const ctx=out.getContext('2d')
    const isDark=bg==='dark'
    if(bg==='light'||bg==='dark'){
      ctx.fillStyle=isDark?'#1e232c':'#ffffff'
      ctx.fillRect(0,0,cw,ch)
    }
    ctx.save()
    ctx.scale(cw/w,ch/h)
    if(paper&&bg!=='transparent')paintPaper(ctx,this.paper,x,y,1,w,h,isDark)
    ctx.translate(-x,-y)
    const prevDark=this.dark
    this.dark=isDark
    try{for(const line of lines)this.stroke(line,line.points,ctx)}
    finally{this.dark=prevDark}
    ctx.restore()
    return {canvas:out,width:cw,height:ch}
  }
  exportBoard(){
    if(this.exportDialog||!this.board.ready)return
    const doc=this.root.ownerDocument
    const d=this.exportDialog=doc.body.createEl('dialog',{cls:'ii-dialog ii-export'})
    d.onclose=()=>{this.exportDialog=null;d.remove();if(this.editing&&!this.tablet&&this.root.isConnected)this.canvas.focus({preventScroll:true})}
    d.createEl('h3').textContent=tr('导出或复制画板','Export or copy board')
    const previewWrap=d.createDiv({cls:'ii-export-preview'})
    const preview=previewWrap.createEl('canvas')
    const meta=d.createEl('small',{cls:'ii-export-meta'})
    const opts=d.createDiv({cls:'ii-export-opts'})
    const bgSelect=opts.createEl('select',{cls:'ii-choice',attr:{'aria-label':tr('导出背景','Export background')}})
    for(const [val,cn,en] of [['light','浅色背景','Light background'],['dark','深色背景','Dark background'],['transparent','透明背景','Transparent']])bgSelect.createEl('option',{attr:{value:val}}).textContent=tr(cn,en)
    bgSelect.value=this.dark?'dark':'light'
    const scaleSelect=opts.createEl('select',{cls:'ii-choice',attr:{'aria-label':tr('导出倍率','Export scale')}})
    for(const [val,cn,en] of [['2','2× 高清','2× HD'],['3','3× 超清','3× Ultra'],['1','1× 标准','1× Standard']])scaleSelect.createEl('option',{attr:{value:val}}).textContent=tr(cn,en)
    scaleSelect.value='2'
    const paperLabel=opts.createEl('label',{cls:'ii-export-check'})
    const paperBox=paperLabel.createEl('input',{attr:{type:'checkbox'}})
    paperLabel.createEl('span').textContent=tr('包含纸张网格','Include paper grid')
    const state=()=>({bg:bgSelect.value,scale:Number(scaleSelect.value),paper:paperBox.checked})
    const refresh=()=>{
      const {canvas:rendered,width,height}=this.renderExportCanvas(state())
      preview.width=rendered.width;preview.height=rendered.height
      preview.getContext('2d').drawImage(rendered,0,0)
      previewWrap.classList.toggle('ii-checker',bgSelect.value==='transparent')
      paperBox.disabled=bgSelect.value==='transparent'
      meta.textContent=width+' × '+height+' px · '+this.board.lines.length+tr(' 个对象',' objects')
    }
    bgSelect.onchange=scaleSelect.onchange=paperBox.onchange=refresh
    const triggerDownload=(blob,ext)=>{
      const url=URL.createObjectURL(blob)
      const a=doc.createElement('a')
      a.href=url;a.download='sketchleaf-'+this.board.id.slice(0,8)+'.'+ext
      doc.body.appendChild(a);a.click();a.remove()
      this.win.setTimeout(()=>URL.revokeObjectURL(url),1500)
    }
    const row=d.createDiv({cls:'ii-export-actions'})
    const act=(cn,en,fn,primary=false)=>{
      const btn=row.createEl('button',{cls:primary?'mod-cta':'',attr:{type:'button'}})
      btn.textContent=tr(cn,en)
      btn.onclick=fn
      return btn
    }
    act('复制 PNG','Copy PNG',async()=>{
      const {canvas:rendered}=this.renderExportCanvas(state())
      const blob=await new Promise(resolve=>rendered.toBlob(resolve,'image/png'))
      if(!blob)return
      try{
        if(typeof ClipboardItem==='undefined'||!navigator.clipboard?.write)throw Error('unsupported')
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
        this.showToast(tr('已复制高清 PNG 到剪贴板','Copied HD PNG to clipboard'))
        d.close()
      }catch{
        triggerDownload(blob,'png')
        new Notice(tr('当前环境不支持直接写入图片剪贴板，已改为下载 PNG','Clipboard image copy unavailable; downloaded PNG instead'))
        d.close()
      }
    },true)
    act('下载 PNG','Download PNG',async()=>{
      const {canvas:rendered}=this.renderExportCanvas(state())
      const blob=await new Promise(resolve=>rendered.toBlob(resolve,'image/png'))
      if(blob){triggerDownload(blob,'png');this.showToast(tr('已下载 PNG','Downloaded PNG'));d.close()}
    })
    act('复制 SVG','Copy SVG',async()=>{
      const svg=encode(this.board.lines)
      try{await navigator.clipboard.writeText(svg);this.showToast(tr('已复制 SVG 代码','Copied SVG markup'));d.close()}
      catch{triggerDownload(new Blob([svg],{type:'image/svg+xml'}),'svg');d.close()}
    })
    act('下载 SVG','Download SVG',()=>{
      triggerDownload(new Blob([encode(this.board.lines)],{type:'image/svg+xml'}),'svg')
      this.showToast(tr('已下载 SVG','Downloaded SVG'))
      d.close()
    })
    const close=d.createEl('button',{cls:'ii-library-close',attr:{type:'button'}})
    close.textContent=tr('关闭','Close')
    close.onclick=()=>d.close()
    d.showModal()
    refresh()
  }
  updateSelectionBar(selectedLines){
    if(!this.selBar)return
    const show=this.editing&&!this.active&&!this.board.waiting&&!this.textDialog?.open&&selectedLines.length>0&&!this.selectedRoute()
    this.selBar.hidden=!show
    if(!show)return
    const count=units(selectedLines).length
    const fillables=selectedLines.filter(l=>ports(l).length===4)
    const rects=selectedLines.filter(isRectShape)
    const strokes=selectedLines.filter(l=>!l.text&&!l.marker)
    const texts=selectedLines.filter(l=>l.text)
    const hasEmbeddedText=texts.length===1&&(selectedLines.length===1||(selectedLines.length===2&&fillables.length===1))
    this.selFill.hidden=!fillables.length
    if(fillables.length)this.selFill.value=fillables[0].fill||''
    this.selRx.hidden=!rects.length
    if(rects.length)this.selRx.value=String(rects[0].rx||0)
    this.selWidth.hidden=!strokes.length||this.tablet
    if(strokes.length)this.selWidth.value=String([2,4,8].includes(strokes[0].width)?strokes[0].width:4)
    this.selFontSize.hidden=!hasEmbeddedText
    if(hasEmbeddedText)this.selFontSize.value=String(texts[0].size)
    this.selAlignLeft.hidden=this.selAlignCenter.hidden=this.selAlignTop.hidden=this.tablet||count<2
    this.selSpaceX.hidden=this.tablet||count<3
    const canLayer=!this.tablet&&this.board.lines.length>selectedLines.length
    this.selFront.hidden=this.selBack.hidden=!canLayer
    this.selGroup.hidden=count<2
    this.selUngroup.hidden=!selectedLines.some(groupKey)
    const rect=this.viewport.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const box=bounds(selectedLines)
    const cx=((box.left+box.right)/2-this.x)*this.zoom*rect.width/this.viewW
    const topY=(box.top-this.y)*this.zoom*rect.height/this.viewH
    const botY=(box.bottom-this.y)*this.zoom*rect.height/this.viewH
    const bw=this.selBar.offsetWidth||280,bh=this.selBar.offsetHeight||44
    const full=!!(this.parent||this.companion||this.fullscreenDialog)
    const dock=this.tablet&&full?padDockPos(this.board.plugin):'bottom'
    const sidePad=this.drawerMode||this.moreOpen?330:76
    const leftSafe=this.tablet?(dock==='left'&&!this.zenMode?sidePad:12):60
    const rightSafe=this.tablet?(dock==='right'&&!this.zenMode?sidePad:12):10
    const topSafe=this.tablet?(full?72:8):54
    const botSafe=this.tablet?(full?(dock==='bottom'&&!this.zenMode?96:16):8):54
    const left=clamp(Math.round(cx-bw/2),leftSafe,Math.max(leftSafe,rect.width-bw-rightSafe))
    let top=Math.round(topY-bh-16)
    if(top<topSafe)top=Math.round(botY+16)
    top=clamp(top,topSafe,Math.max(topSafe,rect.height-bh-botSafe))
    this.selBar.style.left=left+'px'
    this.selBar.style.top=top+'px'
  }
  paint(){
    this.resizeCanvas()
    this.paintStatic()
    this.paintLive()
    this.paintMinimap()
    if(this.selBar&&this.active)this.selBar.hidden=true
  }
  layout(tablet){
    const tools=(...names)=>names.map(name=>this.tools.get(name))
    this.shapeGroup.replaceChildren(...tools('rect','oval','line','curve','arrow','connect','auto'))
    this.moreOpen=false
    this.common.replaceChildren(...tools('erase','cut','text'))
    if(tablet){
      this.inkGroup.replaceChildren(...tools('pen','marker'))
      this.extra.replaceChildren(...tools('pan'),this.paperBtn,this.zoomOutBtn,this.zoomBtn,this.zoomInBtn,this.minimapBtn,this.themeBtn,this.exportBtn,this.tabletBtn,this.templates)
      this.quick.replaceChildren(this.inkGroup,...tools('erase','select','lasso'),this.shapeTab,...tools('text'),this.styleBtn,this.moreBtn)
      this.finishGroup.replaceChildren(this.fitBtn,this.palmBtn,this.dockPosBtn,this.zenBtn,...(this.expandBtn?[this.expandBtn]:[]),this.done)
      this.bar.replaceChildren(this.historyGroup,this.finishGroup)
      if(this.parent||this.companion){
        this.popBody.replaceChildren(this.extra,this.shapeGroup,this.actions,this.radii,this.palette,this.widths)
        this.optionStrip.replaceChildren(this.padPopover,this.quick)
      }else{
        this.optionStrip.replaceChildren(this.extra,this.shapeGroup,this.actions,this.radii,this.palette,this.widths,this.quick)
      }
    }else{
      this.viewGroup.replaceChildren(this.paperBtn,this.zoomOutBtn,this.zoomBtn,this.zoomInBtn,this.fitBtn,this.minimapBtn,this.themeBtn,this.exportBtn,this.tabletBtn,this.templates)
      this.tabs.appendChild(this.shapeTab)
      this.navigation.replaceChildren(...tools('select','lasso','pan'))
      this.inkGroup.replaceChildren(...tools('pen','marker'))
      this.toolStrip.replaceChildren(this.navigation,this.shapeGroup,this.common,this.inkGroup)
      this.finishGroup.replaceChildren(this.helpBtn,this.zenBtn,...(this.expandBtn?[this.expandBtn]:[]),this.done)
      this.bar.replaceChildren(this.toolStrip,this.finishGroup)
      this.optionStrip.replaceChildren(this.historyGroup,this.actions,this.radii,this.palette,this.viewGroup)
    }
    this.toolStrip.scrollLeft=this.optionStrip.scrollLeft=0
  }
  draw(fromBoard=false) {
    const b=this.board,p=this.prefs
    if(fromBoard&&this.dialog?.open)return
    if(fromBoard&&b.inking&&!this.active&&!b.error&&!b.mirror?.saveError&&!b.waiting){
      this.back.disabled=!b.undo.length
      this.forward.disabled=!b.redo.length
      return
    }
    if(!fromBoard){this.win.clearTimeout(this.inkPause);this.inkPause=null}
    if(fromBoard&&this.active?.pen&&this.active.startedAsInk&&!b.error&&!b.mirror?.saveError)return
    const tablet=b.plugin.inputTablet??tabletMode(b.plugin)
    if(this.tablet!==tablet){
      if(this.tablet!==undefined&&!this.active&&!this.parent){
        this.selected.clear()
        p.mode='select'
        this.shapePage=p.shapePage=false
      }
      this.tablet=tablet
      this.root.dataset.input=tablet?'tablet':'desktop'
      this.helpBtn.hidden=tablet
      for(const btn of this.root.querySelectorAll('[data-hotkey]')){
        btn.title=btn.getAttribute('aria-label')+(tablet?'':' ('+btn.dataset.hotkey+')')
      }
      this.layout(tablet)
    }
    // Do not clear the drawing surface underneath a moving pen. finish()
    // redraws with the newest board, including remote edits and acknowledgements.
    if(!(fromBoard&&this.active?.pen&&this.active.startedAsInk))this.paint()
    this.dark=isDarkCanvas(this)
    this.root.classList.toggle('ii-dark-canvas',this.dark)
    this.fullscreenDialog?.classList.toggle('ii-dark-dialog',this.dark)
    this.root.classList.toggle('ii-editing',this.editing)
    const fullPad=tablet&&(!!this.parent||!!this.companion)
    const dock=fullPad?padDockPos(b.plugin):'bottom'
    const isShapeMode=shapes.includes(p.mode)||p.mode==='connect'||p.mode==='auto'
    this.root.dataset.dock=dock
    this.root.classList.toggle('ii-zen',!!this.zenMode&&fullPad)
    this.bar.hidden=!this.editing
    this.row.hidden=!this.editing||(!!this.zenMode&&fullPad)
    this.zenBtn.hidden=!fullPad
    this.dockPosBtn.hidden=!fullPad
    this.palmBtn.hidden=!fullPad
    this.zenBtn.setAttribute('aria-pressed',String(!!this.zenMode))
    this.palmBtn.setAttribute('aria-pressed',String(localInput(b.plugin,palmKey)==='yes'))
    if(this.lastDockIcon!==dock){
      this.lastDockIcon=dock
      setIcon(this.dockPosBtn,dock==='left'?'panel-left':dock==='right'?'panel-right':'panel-bottom')
    }
    if(this.lastThemeIcon!==this.dark){
      this.lastThemeIcon=this.dark
      setIcon(this.themeBtn,this.dark?'sun':'moon')
    }
    if(this.expandBtn)this.expandBtn.hidden=!!this.fullscreenDialog
    const selected=this.selectedRoute()
    const free=paths.includes(p.mode)||!!selected
    // Opening an inspector must not move the line away from the pointer.
    const anchor=selected?this.viewport:this.bar
    if(this.pathsBar.previousElementSibling!==anchor)anchor.after(this.pathsBar)
    this.pathsBar.hidden=!this.editing||!free||(!!this.zenMode&&fullPad)
    this.routeSelect.value=selected?.route||p.route||'direct'
    this.headSelect.value=selected?.heads??p.heads??(p.mode==='arrow'?'end':'none')
    const styleParent=free?this.pathsBar:this.palette
    if(this.dashBtn.parentElement!==styleParent)styleParent.appendChild(this.dashBtn)
    this.launcher.hidden=this.editing
    const popMode=fullPad?this.drawerMode:null
    if(fullPad)this.moreOpen=popMode==='more'
    this.padPopover.hidden=fullPad&&!popMode
    this.padPopover.dataset.mode=popMode||''
    this.popHead.hidden=!fullPad||!popMode
    if(fullPad&&popMode){
      this.popTitle.textContent=popMode==='shapes'?tr('选择图形','Shapes'):
        popMode==='eraser'?tr('橡皮擦设置','Eraser'):
        popMode==='more'?tr('画布工具','Canvas tools'):
        p.mode==='marker'?tr('荧光笔样式','Highlighter'):
        isShapeMode?tr('图形样式','Shape style'):tr('画笔样式','Pen style')
    }
    const shapeIconMap={rect:'square',oval:'circle',line:'minus',arrow:'move-up-right',curve:'spline',connect:'workflow',auto:'wand-2'}
    const wantedShapeIcon=tablet&&isShapeMode?(shapeIconMap[p.mode]||'shapes'):'shapes'
    if(this.lastShapeIcon!==wantedShapeIcon){
      this.lastShapeIcon=wantedShapeIcon
      const oldSvg=this.shapeTab.querySelector('svg')
      if(oldSvg)oldSvg.remove()
      const holder=this.shapeTab.ownerDocument.createElement('span')
      setIcon(holder,wantedShapeIcon)
      if(holder.firstChild)this.shapeTab.prepend(holder.firstChild)
    }
    this.extra.hidden=!tablet||(fullPad?popMode!=='more':!this.moreOpen)
    this.moreBtn.setAttribute('aria-expanded',String(!!this.moreOpen))
    this.moreBtn.setAttribute('aria-pressed',String(!!this.moreOpen||p.mode==='pan'))
    this.shapeGroup.hidden=tablet&&(fullPad?popMode!=='shapes':(!isShapeMode||this.moreOpen))
    this.inkTab.setAttribute('aria-pressed',String(!isShapeMode))
    this.shapeTab.setAttribute('aria-pressed',String(isShapeMode&&!this.moreOpen))
    const session=b.plugin.session
    this.followBtn.hidden=!session?.follow||!b.ready||b.error||b.pending.length>0
    this.tabletBtn.hidden=this.followBtn.hidden
    const pairedLive=!!session?.paired&&!b.diagnostic
    const idleConnected=pairedLive&&!b.localDraft&&!b.waiting&&!b.error&&b.ready&&!b.pending.length&&!b.outbox.length&&!b.mirror?.saveError&&!b.mirror?.saving
    this.statusBox.hidden=!pairedLive&&!b.localDraft&&!b.waiting&&!b.error&&b.ready&&!b.pending.length&&!b.outbox.length&&!b.mirror?.saveError&&!b.mirror?.saving
    this.statusBox.classList.toggle('ii-passive',!b.waiting&&b.ready&&!b.error&&!b.mirror?.saveError&&(this.editing||!idleConnected))
    const receiving=b.waiting
    this.back.disabled=!!receiving||!b.undo.length
    this.forward.disabled=!!receiving||!b.redo.length
    const peerName=peerLabel(session)
    this.info.textContent=b.waiting&&b.mirror?tr('正在连接画板 · 等待对端 SVG','Joining · Waiting for peer SVG'):b.waiting?(b.outbox.length?tr('待重连 · 请检查设备连接','Reconnect in settings'):tr('等待 SVG 同步','Waiting for SVG sync')):
      b.mirror?.live?(b.mirror.sender?(b.pending.length?b.status:tr('已连接 '+peerName,'Connected · '+peerName)):
        b.mirror.saveError?tr('对端保存失败','Remote save failed'):b.outbox.length||b.mirror.saving?tr('等待保存','Saving'):tr('已连接 '+peerName+' · 已保存','Connected · '+peerName+' · Saved')):
      pairedLive?tr('已连接 '+peerName,'Connected · '+peerName):b.status
    if(b.localDraft&&!b.error&&!b.waiting&&!b.mirror?.saveError)this.info.textContent=tr('本机草稿 · 完成后同步','Local draft · Tap Done to sync')
    this.info.classList.toggle('ii-error',!!b.error||!!b.mirror?.saveError)
    this.info.classList.toggle('ii-connected',pairedLive&&!b.error&&!b.waiting&&!b.mirror?.saveError)
    this.info.title=pairedLive&&!this.editing?tr('点击查看连接状态或断开','Click to manage or disconnect'):t('重新读取或重试保存')
    this.recover.hidden=!b.ready||!b.error||!b.pending.length
    this.size.hidden=tablet
    this.zoomOutBtn.hidden=this.zoomInBtn.hidden=this.minimapBtn.hidden=tablet
    this.minimapBtn.setAttribute('aria-pressed',String(!!this.minimapEnabled))
    const showStyle=fullPad?popMode==='style':!this.moreOpen
    const showEraser=fullPad?popMode==='eraser':!this.moreOpen
    this.widths.hidden=!tablet||!showStyle||!['pen','marker','auto',...shapes,'connect'].includes(p.mode)
    const width=tablet&&p.mode==='marker'?(p.markerWidth??this.board.plugin.options.width):tablet&&isShapeMode?(p.shapeWidth??p.width):p.width
    this.widthButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String([2,4,8][i]===width)))
    this.size.textContent=({2:t('细'),4:t('中'),8:t('粗')})[p.width]
    const mark=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
    const marker=p.mode==='marker'
    const activeInk=tablet&&isShapeMode?(p.shapeInk??p.ink):p.ink
    const hasStyle=inkTool(p.mode)||isShapeMode||p.mode==='erase'||p.mode==='cut'
    this.styleBtn.hidden=!fullPad||!hasStyle
    this.styleBtn.firstElementChild.style.backgroundColor=marker?markers[p.marker]:(p.mode==='erase'||p.mode==='cut')?'transparent':displayColor(colors[activeInk],this.dark)
    this.styleBtn.classList.toggle('ii-style-eraser',p.mode==='erase'||p.mode==='cut')
    mark(this.styleBtn,popMode==='style'||popMode==='eraser')
    this.swatches.forEach((btn,i)=>{
      const label=marker?[t('柠檬黄'),t('天蓝'),t('粉色'),t('薄荷绿')][i]:pens[i]
      btn.title=label
      btn.setAttribute('aria-label',label)
      btn.firstElementChild.style.backgroundColor=marker?markers[i]:displayColor(colors[i],this.dark)
      mark(btn,(marker?p.marker:activeInk)===i)
    })
    this.selSwatches.forEach((btn,i)=>{btn.firstElementChild.style.backgroundColor=displayColor(colors[i],this.dark)})
    for(const [mode,btn] of this.tools){
      const on=tablet
        ?(!this.moreOpen&&(p.mode===mode||(mode==='erase'&&p.mode==='cut')))
        :(p.mode===mode)
      mark(btn,on)
    }
    this.radii.hidden=tablet?(!['erase','cut'].includes(p.mode)||!showEraser):p.mode!=='cut'
    this.radiiLabel.hidden=tablet
    this.eraserSwitch.hidden=!tablet
    this.autoResumeBtn.hidden=!tablet
    mark(this.autoResumeBtn,b.plugin.options.autoResume===true)
    mark(this.strokeEraserOpt,p.mode==='erase')
    mark(this.partialEraserOpt,p.mode==='cut')
    this.radiusButtons.forEach((btn,i)=>{
      btn.hidden=tablet&&p.mode!=='cut'
      mark(btn,b.plugin.eraserRadius===[7,14,24][i])
    })
    this.favorites.hidden=!['pen','marker'].includes(p.mode)
    if(!this.favorites.hidden)this.showPens()
    this.palette.hidden=['select','lasso','cut'].includes(p.mode)||tablet&&(!showStyle||['erase','cut','pan'].includes(p.mode))
    this.dashBtn.hidden=!selected&&!shapes.includes(p.mode)&&!['connect','auto'].includes(p.mode)
    this.dashBtn.value=String((selected?selected.line.dash:p.dash)||0)
    this.fillBtn.hidden=!['rect','oval'].includes(p.mode)
    this.fillBtn.value=p.fill||''
    this.rxBtn.hidden=p.mode!=='rect'
    this.rxBtn.value=String(p.rx||0)
    const selectedLines=this.selection(),n=selectedLines.length
    this.arranger.hidden=!n
    this.arranger.value=''
    if(n){
      const count=units(selectedLines).length
      for(const opt of this.arranger.options){
        opt.disabled=opt.value==='ungroup'?!selectedLines.some(groupKey):
          ['front','back','up','down'].includes(opt.value)?this.board.lines.length<=selectedLines.length:
          opt.value.startsWith('space')?count<3:!opt.value.startsWith('ink')&&!['','save','grow','shrink'].includes(opt.value)&&count<2
      }
    }
    this.actions.hidden=!n
    this.hint.hidden=!this.palette.hidden||tablet||!n
    if(tablet&&n&&!this.hadSelection)this.optionStrip.scrollLeft=0
    this.hadSelection=!!n
    this.hint.textContent=selected?(selected.mid?tr('圆点调端点 · 菱形调弧度','Ends ○ · Bend ◇'):tr('拖动圆点调端点','Drag circles to adjust ends')):n?t('拖动选区 · ')+n+t(' 笔'):p.mode==='lasso'?t('圈住整笔'):tr('点击或框选','Click or drag')
    this.copy.disabled=this.remove.disabled=!!receiving||!n
    this.updateSelectionBar(selectedLines)
    this.actions.hidden=!n||(fullPad&&!this.selBar.hidden)
    this.copy.hidden=this.remove.hidden=!this.selBar.hidden
    this.paperBtn.textContent=papers[this.paper]
    this.canvas.dataset.paper=this.paper
    const ta=this.editing?'none':'auto'
    if(this.canvas.style.touchAction!==ta)this.canvas.style.touchAction=ta
    const cur=!this.editing?'default':p.mode==='pan'?'grab':p.mode==='text'?'text':p.mode==='select'?'default':'crosshair'
    if(this.lastCursor!==cur){this.lastCursor=cur;this.canvas.style.setProperty('--ii-cursor',cur)}
  }
  onunload() {
    this.hostObserver?.disconnect()
    this.removeKeys()
    this.removeZoom?.()
    this.resizer?.disconnect()
    this.libraryDialog?.close()
    this.exportDialog?.close()
    this.helpDialog?.close()
    this.textDialog?.close()
    this.clearGesture()
    this.collapse()
    this.exitFullscreen()
    if(this.active?.mode==='text')this.abort();else this.finish()
    this.win.cancelAnimationFrame(this.frame)
    this.win.clearTimeout(this.inkPause)
    this.win.clearTimeout(this.toastTimer)
    this.inkLayer=null
    this.board.views.delete(this)
    if((this.companion||!this.board.views.size)&&this.board.inkTimer)this.board.sync()
    if(!this.board.diagnostic&&!this.board.views.size)this.board.plugin.session?.visibility(this.board,false)
    this.board.release()
    this.root.remove()
    if(this.hostBlock){
      this.hostBlock.classList.remove('ii-has-board')
      for(const el of this.hostBlock.children)el.classList.remove('ii-only-edit-action')
    }
  }
}
// Only the desktop opens a temporary listener. The tablet uses Obsidian's native HTTP client.
const pairingPreference='sketchleaf:pairing-method'
function pairingMethod(p){
  const choice=p.app.loadLocalStorage?.(pairingPreference)
  return choice==='worker'&&(p.owner||p.app.secretStorage)?choice:'lan'
}
function privateIPv4(ip){
  if(typeof ip!=='string'||!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip))return false
  const parts=ip.split('.').map(Number)
  const [a,b]=parts
  return parts.join('.')===ip&&parts.every(n=>n<=255)&&
    (a===10||a===172&&b>=16&&b<=31||a===192&&b===168)
}
function validLan(value){
  if(typeof value!=='string')return false
  const [ip,port,...extra]=value.split(':')
  return !extra.length&&privateIPv4(ip)&&/^\d{5}$/.test(port)&&Number(port)>=49152&&Number(port)<=65535
}
function lanAddresses(){
  if(!require('obsidian').Platform?.isDesktopApp)return []
  const interfaces=require('os').networkInterfaces()
  return Object.entries(interfaces).filter(([name])=>!/^(utun|tun|tap|veth|docker|vmnet|bridge|awdl|llw|tailscale)/i.test(name))
    .flatMap(([,list])=>list||[]).filter(v=>!v.internal&&privateIPv4(v.address)).map(v=>v.address)
}
function lanTarget(p){
  const addresses=lanAddresses()
  const preferred=p.app.loadLocalStorage?.('sketchleaf:lan-ip')
  const ip=addresses.includes(preferred)?preferred:addresses[0]
  if(!ip)return
  return ip+':'+(49152+crypto.getRandomValues(new Uint16Array(1))[0]%16384)
}
// Request authentication is independent of the AES-GCM key. Never put the key in HTTP headers or paths.
async function lanRequest(link,body){
  const envelope=JSON.stringify([Date.now(),uid(),body||''])
  const mac=hexText(await crypto.subtle.sign('HMAC',link.auth,utf8.encode(envelope)))
  let timer
  try{
    const res=await Promise.race([
      require('obsidian').requestUrl({url:'http://'+link.lan+'/sketchleaf/v1',method:'POST',
        contentType:'text/plain',body:mac+envelope,throw:false}),
      new Promise((_,reject)=>{timer=window.setTimeout(()=>reject(Error('LAN timeout')),5000)})
    ])
    if(res.status!==200||res.text.length>100000)throw Error('LAN unavailable')
    return res.text
  }finally{window.clearTimeout(timer)}
}
function listenLan(target,auth){
  if(!require('obsidian').Platform?.isDesktopApp||!validLan(target))throw Error('Invalid LAN target')
  const [ip,port]=target.split(':')
  const http=require('http'),nodeCrypto=require('crypto')
  const recent=new Set()
  let count=0,minute=0
  const box={request:'',reply:''}
  const server=http.createServer({maxHeaderSize:4096,requestTimeout:5000,headersTimeout:5000},(req,res)=>{
    res.setHeader('Connection','close')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','text/plain')
    const reject=()=>{res.writeHead(403);res.end()}
    const now=Math.floor(Date.now()/60000)
    if(now!==minute){minute=now;count=0}
    if(!privateIPv4(req.socket.remoteAddress)||req.method!=='POST'||req.url!=='/sketchleaf/v1'||
      req.headers.host!==target||req.headers.origin||++count>360)return reject()
    let data=''
    req.setEncoding('utf8')
    req.on('error',()=>res.destroy())
    req.on('data',chunk=>{data+=chunk;if(data.length>101000)req.destroy()})
    req.on('end',()=>{
      try{
        const tag=data.slice(0,64),payload=data.slice(64)
        if(!/^[0-9a-f]{64}$/.test(tag)||recent.has(tag))return reject()
        const expected=nodeCrypto.createHmac('sha256',auth).update(payload).digest()
        if(!nodeCrypto.timingSafeEqual(expected,hexBytes(tag)))return reject()
        const [at,nonce,body]=JSON.parse(payload)
        if(!Number.isSafeInteger(at)||Math.abs(Date.now()-at)>180000||!validId(nonce)||
          typeof body!=='string'||body.length>100000)return reject()
        recent.add(tag)
        if(recent.size>2048)recent.delete(recent.values().next().value)
        if(body)box.request=body
        res.end(box.reply)
      }catch{reject()}
    })
  })
  server.maxConnections=12
  server.setTimeout(5000,socket=>socket.destroy())
  box.close=()=>{box.closed=true;server.close();server.closeAllConnections?.();box.request=box.reply=''}
  box.ready=new Promise((resolve,reject)=>{
    server.on('error',reject)
    server.listen(Number(port),ip,()=>{if(box.closed)server.close();resolve()})
  })
  return box
}
// One device session per plugin. One independent stream per board opened by the non-saving peer.
// Never render peer-supplied markup or interpret filenames from peers.
const wireLimit=4000000
function checkStrokeIds(lines){
  const ids=new Set()
  for(const line of lines){
    if(!validId(line?.id)||ids.has(line.id)||line.link!==undefined&&
      (typeof line.link!=='string'||!/^(?:_|[a-f0-9]{24}[0-3]):(?:_|[a-f0-9]{24}[0-3])$/.test(line.link)))throw Error(t('画板数据无效'))
    ids.add(line.id)
  }
}
function parseFrame(data){
  const {height,lines}=typeof data==="string"?JSON.parse(data):data
  if(![640,1280,1920,2560].includes(height)||!Array.isArray(lines)||lines.length>25000)throw Error(t('画板数据无效'))
  checkStrokeIds(lines)
  for(const l of lines){
    if(l.text!==undefined&&(!cleanText(l.text)||![18,24,32,40,56,72].includes(l.size)||l.points?.length!==2))throw Error(t('画板数据无效'))
    if(l.dash!==undefined&&(![1,2].includes(l.dash)||l.widths||l.text))throw Error(t('笔迹无效'))
    if(l.fill!==undefined&&(typeof l.fill!=='string'||!/^#[a-f0-9]{6}$/.test(l.fill)||l.text||l.marker||l.widths))throw Error(t('笔迹无效'))
    if(l.rx!==undefined&&(![12,24].includes(l.rx)||l.text||l.marker||l.widths))throw Error(t('笔迹无效'))
    if(typeof l.color!=='string'||!/^#[a-f0-9]{6}$/.test(l.color)||!Number.isInteger(l.width)||l.width<1||l.width>64||
      !Array.isArray(l.points)||!l.points.length||!l.points.every(validPoint)||
      (l.widths!==undefined&&(!Array.isArray(l.widths)||l.widths.length!==l.points.length||l.widths.some(w=>!Number.isInteger(w)||w<1||w>32))))throw Error(t('笔迹无效'))
  }
  return Object.assign(lines,{height})
}
const tr=(zh,en)=>chinese?zh:en
const quantizeLines=lines=>lines.map(l=>l.points.some(([x,y])=>!Number.isInteger(x)||!Number.isInteger(y))?{...l,points:l.points.map(([x,y])=>[Math.round(x),Math.round(y)])}:l)
function localPeerInfo(p){
  const Platform=require('obsidian').Platform
  const tablet=p?.inputTablet??!!Platform?.isMobile
  const name=Platform?.isIosApp?'iPad':Platform?.isAndroidApp?'Android':Platform?.isMacOS?'Mac':Platform?.isWin?'Windows':tablet?'Tablet':'Desktop'
  return {name,tablet,version:String(p?.manifest?.version||'0.30.0').replace(/[^\x20-\x7e]/g,'').slice(0,24),decimal:true,byeForget:true,styleV1:true}
}
const peerLabel=(s,label=tr)=>{
  const raw=s?.peerInfo?.name||(s?.sender?'Mac':'iPad')
  return raw==='Tablet'?label('平板','Tablet'):raw==='Desktop'?label('电脑','Desktop'):raw
}
const peerDetail=(s,label=tr)=>{
  const name=peerLabel(s,label),ver=s?.peerInfo?.version
  return ver?name+' (v'+ver+')':name
}
const deviceKey='sketchleaf:device-v1'
const isSecret=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
const randomSecret=()=>uid()+uid()+uid().slice(0,16)
const asBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const asString=bytes=>btoa(Array.from(bytes,c=>String.fromCharCode(c)).join(''))
const utf8=new TextEncoder()
const validBoard=f=>typeof f?.id==='string'&&/^[a-f0-9]{24}$/.test(f.id)&&typeof f.legacy==='boolean'
function localDevice(p){
  try{
    const raw=p.app.loadLocalStorage?.(deviceKey)
    if(!raw)return
    const v=JSON.parse(raw)
    if(isSecret(v?.key)&&typeof v.sender==='boolean')return v
  }catch{new Notice(tr('读取设备配对失败，请保留本机数据','Could not read the pairing. Keep local data intact.'))}
}
function remember(p,device){
  p.device=device
  try{p.app.saveLocalStorage(deviceKey,JSON.stringify(device||null))}
  catch{new Notice(tr('无法保存设备，请重新配对','Device could not be saved. Pair again next time.'))}
  p.refreshSession?.()
  p.updateStatusBar?.()
}
const workerOrigin=url=>typeof url==='string'&&/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(url)
const hexBytes=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
const hexText=buf=>Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('')
async function roomName(key){return hexText(await crypto.subtle.digest('SHA-256',hexBytes(key)))}
async function signTicket(owner,key,role){
  const signer=await crypto.subtle.importKey('raw',hexBytes(owner.secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  return hexText(await crypto.subtle.sign('HMAC',signer,utf8.encode(role+':'+await roomName(key))))
}
// Only an explicitly provisioned desktop can issue new room tickets.
const relaySecretId='sketchleaf-signal'
function loadOwner(app){
  if(!require('obsidian').Platform?.isDesktopApp)return
  try{
    const raw=app.secretStorage?.getSecret(relaySecretId)
    if(!raw)return
    const {origin,secret}=JSON.parse(raw)
    if(workerOrigin(origin)&&isSecret(secret))return {origin,secret}
  }catch{ /* Report malformed or unavailable settings without exposing secrets. */ }
  new Notice(tr('无法读取私有中继配置，请检查连接选项','Check the private relay in Connection options'))
}
async function readRelayFiles(files,fallback){
  const config=files.find(f=>f.name==='signal.json')
  const host=files.find(f=>f.name==='origin')
  if(!config||files.length!==(host?2:1)||files.some(f=>f.size>4096))throw Error('Unexpected relay files')
  const origin=host?(await host.text()).trim():fallback
  const secret=JSON.parse(await config.text()).SIGNAL_KEY
  if(!workerOrigin(origin)||!isSecret(secret))throw Error('Invalid relay files')
  return {origin,secret}
}
function saveRelay(p,origin,secret){
  if(!workerOrigin(origin)||!isSecret(secret)||p.link||p.session||p.qr||
    p.device?.cloud&&!p.device.sender&&p.device.cloud!==origin)throw Error('Invalid relay configuration')
  const raw=JSON.stringify({origin,secret})
  p.app.secretStorage.setSecret(relaySecretId,raw)
  if(p.app.secretStorage.getSecret(relaySecretId)!==raw)throw Error('Relay storage unavailable')
  p.owner={origin,secret}
}
// Keep old pairing credentials and queue IDs intact until the user explicitly forgets the device.
const retiredPair=device=>!!device&&!device.lan&&!device.cloud
const retiredHelp=label=>label('旧配对方式已停用。请确认两端改动已保存，再在连接选项移除配对并重新扫码。','This pairing method was retired. Confirm edits are saved on both devices, then forget the pairing in Connection options and scan again.')
class DeviceLink {
  constructor(plugin,device,until=0){
    this.plugin=plugin
    this.device=device
    this.until=until
    this.sender=device.sender
    this.role=this.sender?'writer':'viewer'
    this.other=this.sender?'viewer':'writer'
    this.cloud=device.cloud
    this.lan=device.lan
    if(this.lan!==undefined&&(!validLan(this.lan)||this.cloud))throw Error('Invalid LAN address')
    if(this.cloud&&!workerOrigin(this.cloud))throw Error('Invalid relay')
    if(this.cloud&&!this.sender&&this.cloud!==plugin.owner?.origin)throw Error('Relay configuration missing')
    this.started=Date.now()
    this.maxAge=180000
    this.deadline=until||this.started+300000
    this.progress(tr=>this.sender?tr('正在连接 Mac','Connecting to Mac'):
      !this.until?tr('正在重连 · 请在另一台设备打开同一仓库','Reconnecting · Open the same vault on the other device'):
      tr('等待 iPad 扫码确认','Waiting for iPad confirmation'))
  }
  progress(format){
    if(this.closed)return
    this.statusFor=format
    this.status=format(tr)
    if(this.plugin.qrStatus)this.plugin.qrStatus.textContent=format(settingsLocale(this.plugin).tr)
    this.plugin.refreshSession?.()
    this.plugin.updateStatusBar?.()
  }
  async init(){
    const raw=Uint8Array.from(this.device.key.match(/../g),s=>parseInt(s,16))
    this.key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
    if(this.cloud){
      this.ticket=this.sender?this.device.ticket:await signTicket(this.plugin.owner,this.device.key,this.role)
      if(!isSecret(this.ticket))throw Error('Missing ticket')
    }
    if(this.lan){
      const secret=hexBytes(await signTicket({secret:this.device.key},this.device.key,'lan-v1'))
      if(this.closed)return
      if(this.sender)this.auth=await crypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-256'},false,['sign'])
      else{
        this.box=listenLan(this.lan,secret)
        await this.box.ready
        if(this.closed)return
      }
    }
    this.room=await roomName(this.device.key)
  }
  async seal(message){
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const data=utf8.encode(JSON.stringify({...message,at:Date.now()}))
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode(this.role)},this.key,data)
    return JSON.stringify({iv:asString(iv),data:asString(new Uint8Array(cipher))})
  }
  async open(text){
    if(!text||text.length>100000)return
    const {iv,data}=JSON.parse(text)
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:asBytes(iv),additionalData:utf8.encode(this.other)},this.key,asBytes(data))
    const msg=JSON.parse(new TextDecoder().decode(bytes))
    if(Number.isFinite(msg.at)&&Math.abs(Date.now()-msg.at)<this.maxAge)return msg
  }
  async mailbox(role,body){
    if(this.closed)return
    if(this.lan){
      if(this.sender)return lanRequest(this,body)
      if(body)this.box.reply=body
      return this.box.request
    }
    if(!this.cloud)throw Error('Missing signaling address')
    const headers={Authorization:'Bearer '+this.ticket}
    const res=await require('obsidian').requestUrl({url:this.cloud+'/v2/'+this.room+'/'+role,method:body?'PUT':'GET',headers,body,throw:false})
    if([401,403,429].includes(res.status))throw Object.assign(Error('relay'),{name:res.status===429?'RateLimit':'Unauthorized'})
    if(res.status===404&&!body)return
    if(res.status!==200&&res.status!==204)throw Error('relay')
    return res.text
  }
  close(){
    this.closed=true
    this.box?.close()
    window.clearTimeout(this.timer)
    if(this.plugin.link===this)this.plugin.link=null
    this.plugin.refreshSession?.()
    this.plugin.updateStatusBar?.()
  }
  async tick(){
    const p=this.plugin
    if(this.closed||p.session?.live)return
    if(!this.until&&Date.now()>this.deadline){
      this.close()
      p.session?.stop()
      if(p.device?.auto&&p.options.live){
        p.reconnect=window.setTimeout(()=>connectDevice(p,p.device),30000)
        return
      }
      new Notice(tr('设备暂未上线，请稍后点「连接」','Device unavailable. Tap Connect to try again.'))
      return
    }
    if(this.until&&Date.now()>this.deadline){
      this.close()
      p.session?.stop()
      p.qr?.close()
      new Notice(tr('配对超时，请重新扫码','Pairing expired. Scan again.'))
      return
    }
    try{
      if(!this.room)await this.init()
      if(this.closed)return
      const text=await this.mailbox(this.other)
      if(this.closed)return
      const msg=await this.open(text).catch(()=>null)
      if(text&&!msg&&this.until)this.progress(tr=>tr('连接信息已过期或无法解密，请重新扫码','Expired or unreadable message. Scan again.'))
      if(this.closed||p.session?.live)return
      let s=p.session
      if(this.sender){
        if(!s){
          s=this.create()
          this.nonce=uid()
          this.progress(tr=>tr('正在创建 WebRTC 请求','Creating WebRTC request'))
          const code=await s.local()
          if(s.closed)throw Error()
          this.progress(tr=>tr('正在写入加密请求','Saving encrypted request'))
          await this.mailbox(this.role,await this.seal({code,nonce:this.nonce}))
          this.progress(tr=>this.lan?tr('等待局域网应答','Waiting for LAN reply'):tr('等待 Mac 应答','Waiting for Mac'))
        }else if(msg?.nonce===this.nonce&&msg.code&&!s.pc.remoteDescription){
          this.progress(tr=>tr('已收到 Mac 应答 · 正在建立直连，请检查局域网权限','Reply received · Connecting. Check local network access'))
          await s.remote(msg.code)
        }
      }else if(msg?.code&&typeof msg.nonce==='string'&&msg.nonce!==this.seen){
        if(this.until&&msg.at>this.until+10000)throw Error('expired')
        this.progress(tr=>tr('已收到 iPad 请求 · 正在生成应答','Request received · Preparing reply'))
        if(s?.live)return
        s?.stop()
        s=this.create()
        await s.remote(msg.code)
        const code=await s.local()
        if(!s.closed)await this.mailbox(this.role,await this.seal({code,nonce:msg.nonce}))
        this.seen=msg.nonce
        this.progress(tr=>tr('应答已发送，等待直连','Reply sent. Waiting for connection'))
      }
      this.failed=false
    }catch(error){
      if(!this.closed){
        if(error?.name==='VersionMismatch'){
          this.progress(tr=>tr('请将两端升级至 0.19.1 或更高版本','Update both devices to 0.19.1 or later.'))
          this.failed=true
          if(p.session?.link===this)p.session.stop()
          this.timer=window.setTimeout(()=>this.tick(),8000)
          return
        }
        if(error?.name==='Unauthorized'){
          this.progress(tr=>tr('配对授权失效，请重新配对','Authorization expired. Pair again.'))
          this.failed=true
          this.plugin.session?.stop()
          this.timer=window.setTimeout(()=>this.tick(),15000)
          return
        }
        if(this.lan){
          this.progress(tr=>this.sender?tr('请检查本地网络权限和 Mac 地址，稍后重试','Check local network access and the Mac address. Retrying'):
            tr('无法监听局域网地址，请检查 Wi-Fi、地址或重新配对','Cannot listen on this address. Check Wi-Fi or pair again'))
        }
        const kind=String(error?.name||'Error').replace(/[^a-zA-Z]/g,'').slice(0,32)
        if(!this.lan){
          const prefix=this.statusFor
          const zh=prefix(cn=>cn).split(' · ')[0],en=prefix((cn,en)=>en).split(' · ')[0]
          this.progress(tr=>tr(zh,en)+' · '+kind+tr('，8 秒后重试',' · Retrying in 8s'))
        }
        this.failed=true
        if(p.session?.link===this&&!p.session.live)p.session.stop()
      }
    }
    if(!this.closed){
      p.refreshSession?.()
      this.timer=window.setTimeout(()=>this.tick(),this.failed?(this.lan?3000:8000):this.lan?700:1100)
    }
  }
  create(){
    const s=new Mirror({plugin:this.plugin,path:null},this.sender)
    s.link=this
    window.clearTimeout(s.timer)
    s.timer=window.setTimeout(()=>s.stop(),Math.max(1,this.deadline-Date.now()))
    s.onlive=()=>{
      this.close()
      if(this.until)s.timer=window.setTimeout(()=>s.stop(),15000)
      if(this.until&&this.sender){
        s.pendingKey=randomSecret()
        s.channel.send('key:'+s.pendingKey)
      }
      if(!this.until)s.connected()
    }
    return s
  }
}
function connectDevice(p,device,until=0){
  if(!p.options.live||p.session||p.link||!device||retiredPair(device))return
  if(!window.crypto?.subtle||typeof RTCPeerConnection==='undefined')return new Notice(tr('当前环境无法使用设备连接','Device connections unavailable'))
  window.clearTimeout(p.reconnect)
  if(device.cloud&&!device.sender&&p.owner?.origin!==device.cloud)return new Notice(tr('未找到 Mac 信令配置，请检查服务设置','Missing desktop relay configuration'))
  if(device.lan!==undefined&&(!validLan(device.lan)||device.cloud))return new Notice(tr('无效的局域网配对，请重新扫码','Invalid LAN pairing. Scan again.'))
  p.offline=false
  p.link=new DeviceLink(p,device,until)
  p.refreshSession?.()
  p.updateStatusBar?.()
  p.link.tick()
}
function disconnect(p,forget=false){
  if(forget&&[...p.boards.values()].some(b=>b.outbox.length||b.pending.length||b.localDraft||b.writing)){
    new Notice(tr('请先提交草稿并等待保存确认，再移除配对','Submit drafts and wait for save confirmation before forgetting this device'))
    return
  }
  p.offline=true
  window.clearTimeout(p.reconnect)
  p.resumeCompanion=null
  p.companion?.close()
  p.link?.close()
  const s=p.session
  if(s){
    s.intentional=true
    let sent=false
    if(s.live&&s.channel?.readyState==='open'){
      try{
        s.channel.send(forget&&s.peerInfo?.byeForget?'bye:forget':'bye')
        sent=true
      }catch{ /* The peer may already have disconnected. */ }
    }
    s.stop(undefined,sent)
  }
  p.qr?.close()
  if(forget)remember(p,null)
  p.refreshSession?.()
  p.updateStatusBar?.()
}
function deviceDialog(p,incoming,doc=currentDoc()){
  const {tr,t}=settingsLocale(p)
  if(!p.options.live)return new Notice(tr('请在 Sketchleaf 设置中开启双向实时编辑','Enable Live editing in Sketchleaf settings'))
  if(p.session?.paired)return new Notice(tr('设备已连接，画板自动同步','Connected. Boards sync automatically.'))
  if(retiredPair(p.device))return new Notice(retiredHelp(tr))
  if(incoming&&!incoming.cloud&&!incoming.lan)return new Notice(tr('旧版二维码已停用，请使用局域网直连重新扫码','This QR code is obsolete. Scan a new local network code.'))
  if(p.device)return new Notice(tr('本机已有配对，请在设备连接中重连。更换设备前请先保存改动。','Already paired. Reconnect in settings. Save edits before changing devices.'))
  if(p.session||p.link||p.qr)return new Notice(tr('正在配对，请先完成或取消本次配对','Pairing in progress. Finish or cancel it first.'))
  const key=incoming?.key||randomSecret(),until=incoming?Number(incoming.until):Date.now()+180000
  if(!isSecret(key)||!Number.isSafeInteger(until)||until<Date.now()||until>Date.now()+200000)return new Notice(tr('二维码无效或已过期','Invalid or expired QR code'))
  const method=incoming?null:pairingMethod(p)
  if(method==='worker'&&!p.owner)return new Notice(tr('请先在连接选项中保存 Worker 地址和密钥','Save the Worker address and key in Connection options first.'))
  const cloud=incoming?incoming.cloud:method==='worker'?p.owner.origin:undefined
  let lan=incoming?.lan
  if(method==='lan'){
    try{lan=lanTarget(p)}catch{ /* No desktop networking. */ }
    if(!lan)return new Notice(tr('未找到局域网 IPv4 地址。请检查无线或有线网络。','No private IPv4 address. Check Wi-Fi or Ethernet.'))
  }
  if(lan!==undefined&&(!validLan(lan)||cloud!==undefined||incoming?.ticket!==undefined))return new Notice(tr('无效的局域网地址','Invalid LAN address'))
  if((cloud!==undefined&&(!workerOrigin(cloud)||incoming&&!isSecret(incoming.ticket)))||(!cloud&&incoming?.ticket))return new Notice(tr('信令地址或授权无效','Invalid relay or ticket'))
  const d=p.qr=doc.body.createEl('dialog',{cls:'ii-dialog ii-pair'})
  const close=()=>{d.remove();if(p.qr===d)p.qr=null}
  d.onclose=()=>{
    if(p.qr===d)p.qrStatus=null
    close()
    if(d.background)return
    if(p.link?.until||p.session?.link?.until&&!p.session.paired)disconnect(p)
  }
  d.createEl('h3').textContent=incoming?tr('配对此 Mac？','Pair this Mac?'):tr('用 iPad 相机扫码','Scan with the iPad camera')
  d.createEl('p').textContent=tr('两端打开同一仓库并连接可互通的局域网。对方可读取和修改仓库中的所有画板，仅与自己的设备配对。','Pair only your own devices on the same local network and vault. Both can read and edit all boards in the vault.')+' '+(lan?tr('局域网直连 · 仅确认自己 Mac 上显示的地址 ','Local network · Verify the address on your Mac ')+lan:tr('Cloudflare Worker（Beta） ','Cloudflare Worker (Beta) ')+cloud)
  const status=p.qrStatus=d.createEl('p',{attr:{'aria-live':'polite'}})
  const hide=d.createEl('button')
  hide.textContent=tr('收起并继续配对','Keep pairing')
  hide.hidden=true
  hide.onclick=()=>{d.background=true;d.close()}
  const begin=()=>{
    status.textContent=tr('正在准备连接','Preparing connection')
    connectDevice(p,{key,sender:!!incoming,auto:true,cloud,lan,ticket:incoming?.ticket},until)
    hide.hidden=!p.link
    if(!p.link)status.textContent=tr('设备缺少 WebRTC 或加密支持','WebRTC or encryption unavailable')
  }
  if(!incoming){
    let url='obsidian://sketchleaf-pair?key='+key+'&until='+until
    if(lan)url='obsidian://sketchleaf-lan?key='+key+'&until='+until+'&lan='+encodeURIComponent(lan)
    d.createEl('small').textContent=lan?tr('两端需 0.44.0+。3 分钟内扫码，允许本地网络访问，无需同步连接文件。','Both devices need 0.44.0+. Scan within 3 minutes and allow local network access. No file sync needed.'):tr('请在 3 分钟内扫码确认。','Scan and confirm within 3 minutes.')
    const canvas=d.createEl('canvas',{cls:'ii-qr'})
    if(cloud){
      canvas.hidden=true
      signTicket(p.owner,key,'writer').then(ticket=>{
        if(p.qr!==d||!d.open)return
        url+='&cloud='+encodeURIComponent(cloud)+'&ticket='+ticket
        drawQR(canvas,url)
        canvas.hidden=false
        begin()
      }).catch(()=>{status.textContent=tr('授权生成失败，请检查本机配置','Could not issue a ticket. Check local configuration.')})
    }else{drawQR(canvas,url);begin()}
  }else{
    const yes=d.createEl('button',{cls:'mod-cta'})
    yes.textContent=tr('确认配对','Pair')
    yes.onclick=()=>{if(Date.now()>until){d.close();new Notice(tr('请重新扫码','Scan again'));return}yes.disabled=true;begin()}
  }
  const cancel=d.createEl('button')
  cancel.textContent=t('取消')
  cancel.onclick=()=>d.close()
  d.showModal()
  const win=doc.defaultView
  if(win&&doc!==window.document){
    const cancel=()=>{if(p.qr===d&&!d.background)disconnect(p)}
    win.addEventListener('pagehide',cancel,{once:true})
    d.addEventListener('close',()=>win.removeEventListener('pagehide',cancel),{once:true})
  }
}
function drawQR(canvas,url){
  const qr=makeQR(0,'M')
  qr.addData(url)
  qr.make()
  const n=qr.getModuleCount()
  canvas.width=canvas.height=(n+8)*7
  const c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle='#000'
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))c.fillRect((j+4)*7,(i+4)*7,7,7)
}

const validId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)
function validateEdit(edit){
  if(!validId(edit?.op)||!Array.isArray(edit.remove)||edit.remove.length>25000||edit.remove.some(l=>!validId(l?.id)))throw Error('edit')
  const add=parseFrame({height:640,lines:edit.add})
  return {op:edit.op,remove:edit.remove.map(({id})=>({id})),add:decode(encode(add))}
}
class Mirror {
  constructor(board,sender){
    if(board.plugin.session)throw Error(t('设备已连接'))
    this.plugin=board.plugin
    this.streams=new Map()
    this.sender=sender
    this.pc=new RTCPeerConnection({iceServers:[]})
    this.pc.onconnectionstatechange=()=>{
      if(['failed','closed'].includes(this.pc.connectionState))this.stop(t('连接已结束'))
    }
    this.pc.ondatachannel=e=>{
      if(sender||this.channel||e.channel.label!=='ink-v3')return e.channel.close()
      this.attach(e.channel)
    }
    if(sender)this.attach(this.pc.createDataChannel('ink-v3'))
    this.timer=window.setTimeout(()=>this.stop(this.link?undefined:t('配对超时，请重新发起')),180000)
    this.plugin.session=this
    this.refresh()
  }
  stream(b){
    // Share only the transport. Each board owns its draft, timers and save acknowledgements.
    const peer=new BoardStream(this,b.path)
    this.streams.set(b.path,peer)
    return peer
  }
  visibility(b,open){
    if(!this.sender||!this.paired||this.closed)return
    try{this.channel.send((open?'open:':'hide:')+JSON.stringify({id:b.id,legacy:b.legacy}))}
    catch{this.stop(t('实时发送中断'))}
  }
  watch(b,remote=false){
    if(!this.paired||this.closed)return
    if(this.sender){if(b.views.size)this.visibility(b,true);return}
    if(this.streams.has(b.path)||(!remote&&!b.views.size&&!b.outbox.length))return
    const peer=this.stream(b)
    peer.subscription=uid()
    try{this.channel.send('watch:'+JSON.stringify({id:b.id,legacy:b.legacy,fresh:!!b.newLocal,draftOnly:true,subscription:peer.subscription}))}
    catch{this.stop(t('实时发送中断'))}
  }
  unwatch(b){
    this.drop(b.path)
    try{this.channel.send('unwatch:'+JSON.stringify({id:b.id,legacy:b.legacy}))}
    catch{this.stop(t('实时发送中断'))}
  }
  drop(path){
    const peer=this.streams.get(path)
    if(!peer)return
    this.streams.delete(path)
    peer.closed=true
    window.clearTimeout(peer.flush);window.clearTimeout(peer.retry)
    const b=peer.board
    if(!this.sender&&b)for(const v of b.views)if(v.active&&!(v.tablet&&v.active.pen&&v.active.startedAsInk&&b.canQueueInk))v.abort()
    b?.leave()
    b?.release()
  }
  refresh(){
    for(const b of this.plugin.boards.values())for(const v of b.views)v.draw()
    this.plugin.refreshSession?.()
    this.plugin.updateStatusBar?.()
  }
  connected(){
    window.clearTimeout(this.timer)
    this.paired=true
    if(this.link?.until){
      remember(this.plugin,{queueId:uid(),key:this.pendingKey,sender:this.sender,auto:true,cloud:this.link.cloud,lan:this.link.lan,ticket:this.nextTicket})
      this.pendingKey=null
      this.plugin.qr?.close()
    }
    const previous=this.plugin.resumeCompanion
    this.plugin.resumeCompanion=null
    if(this.sender&&previous?.companion?.open){
      this.companion=previous.companion
      this.companionTitle=previous.companionTitle
      this.host=previous.host
      this.pad=previous.pad
      this.bindCompanion(this.companion)
      this.companionTitle.textContent=tr('伴随模式 · 跟随 Mac','Companion · Following Mac')
      this.channel.send('follow:on')
    }
    for(const b of this.plugin.boards.values())this.watch(b)
    this.refresh()
    if(this.link)new Notice(tr('设备已连接','Devices connected'))
  }
  control(data){
    if(data==='bye'||data==='bye:forget'){
      const forget=data==='bye:forget'
      const p=this.plugin
      this.intentional=true
      p.offline=true
      window.clearTimeout(p.reconnect)
      p.resumeCompanion=null
      p.companion?.close()
      p.link?.close()
      this.stop(forget?tr('对端已移除配对','Peer removed pairing'):tr('对端已断开连接','Peer disconnected'))
      if(forget)remember(p,null)
      p.updateStatusBar?.()
      return true
    }
    if(!this.paired){
      if(!this.link?.until||this.acknowledging)throw Error()
      if(!this.sender&&data.startsWith('key:')&&isSecret(data.slice(4))){
        this.pendingKey=data.slice(4)
        if(this.link.cloud){
          this.acknowledging=true
          signTicket(this.plugin.owner,this.pendingKey,'writer').then(ticket=>{
            if(this.closed)return
            this.channel.send('ok:'+ticket)
            this.connected()
          }).catch(()=>this.stop(t('连接已断开')))
          return true
        }
        this.channel.send('ok')
      }else if(!this.sender||!this.pendingKey)throw Error()
      else if(this.link.cloud){
        if(!data.startsWith('ok:')||!isSecret(data.slice(3)))throw Error()
        this.nextTicket=data.slice(3)
      }else if(data!=='ok')throw Error()
      this.connected()
      return true
    }
    if(!this.sender&&(data.startsWith('open:')||data.startsWith('hide:'))){
      const target=JSON.parse(data.slice(5))
      if(!validBoard(target))throw Error()
      const {id,legacy}=target,path=pathOf(id,legacy),p=this.plugin
      if(data.startsWith('hide:')){
        const peer=this.streams.get(path)
        if(peer){peer.remoteOpen=false;peer.board?.release()}
      }else{
        const b=p.boards.get(path)||new Board(p,id,legacy)
        p.boards.set(path,b)
        this.watch(b,true)
        const peer=this.streams.get(path)
        if(peer)peer.remoteOpen=true
      }
      return true
    }
    if(this.sender&&(data.startsWith('watch:')||data.startsWith('unwatch:'))){
      const target=JSON.parse(data.slice(data.indexOf(':')+1))
      if(!validBoard(target))throw Error()
      const {id,legacy}=target,path=pathOf(id,legacy)
      if(data.startsWith('unwatch:')){this.drop(path);return true}
      if(this.streams.has(path))return true
      const p=this.plugin
      const b=p.boards.get(path)||new Board(p,id,legacy)
      p.boards.set(path,b)
      const peer=this.stream(b)
      peer.supportsDraft=target.draftOnly===true
      if(validId(target.subscription))peer.subscription=target.subscription
      if(b.ready)peer.publish()
      else if(target.fresh===true&&!legacy&&!b.vault.getAbstractFileByPath(path))this.initializeNew(b,peer)
      else b.sync()
      return true
    }
    if(!this.sender&&['follow:on','follow:off'].includes(data)){
      this.follow=data==='follow:on'
      this.refresh()
      return true
    }
    if(this.sender&&data.startsWith('show:')){
      const target=JSON.parse(data.slice(5))
      if(!validBoard(target))throw Error()
      if(this.companion)this.showBoard(target)
      return true
    }
    return false
  }
  async initializeNew(b,peer){
    // Only bootstrap a newly inserted, empty SVG. Never replace an existing file.
    const v=b.vault
    try{
      if(!v.getAbstractFileByPath(folder))await v.createFolder(folder)
      if(!peer.closed&&!v.getAbstractFileByPath(b.path))await v.create(b.path,encode([]))
    }catch{ /* A concurrent sync may have created it. sync() checks the file below. */ }
    if(!peer.closed)b.sync()
  }
  request(board){
    if(!this.live||!this.follow||this.sender||!board.ready||board.error||board.pending.length)return
    if([...board.views||[]].some(v=>v.active||v.textDialog))return
    this.channel.send('show:'+JSON.stringify({id:board.id,legacy:board.legacy}))
  }
  accompany(){
    if(!this.live||!this.sender||!this.paired||this.companion||this.plugin.companion)return
    const d=this.companion=currentDoc().body.createEl('dialog',{cls:'ii-companion'})
    this.plugin.companion=d
    const bar=d.createDiv({cls:'ii-companion-head'})
    const title=this.companionTitle=bar.createEl('span')
    title.textContent=tr('已连接 · 请在 Mac 选择画板','Connected · Select a board on Mac')
    const exit=bar.createEl('button')
    exit.textContent=tr('退出伴随','Exit companion')
    exit.onclick=()=>d.close()
    this.host=d.createDiv({cls:'ii-host'})
    this.bindCompanion(d)
    d.showModal()
    this.plugin.refreshSession?.()
    this.channel.send('follow:on')
  }
  bindCompanion(d){
    d.onclose=()=>{
      window.clearTimeout(this.switchTimer)
      this.companion=null
      if(this.plugin.companion===d)this.plugin.companion=null
      this.plugin.refreshSession?.()
      this.pad?.unload()
      this.pad=null
      d.remove()
      if(this.live)this.channel.send('follow:off')
    }
  }
  showBoard(target,deadline=Date.now()+60000){
    window.clearTimeout(this.switchTimer)
    if(!this.companion?.open||!this.live)return
    const {id,legacy}=target
    const path=pathOf(id,legacy)
    const p=this.plugin,old=this.pad?.board
    const waiting=old&&(old.pending.length||[...old.views].some(v=>v.active||v.textDialog))
    if(waiting||!(p.app.vault.getAbstractFileByPath(path) instanceof TFile)){
      if(Date.now()>=deadline){
        this.companionTitle.textContent=tr('尚未切换 · 请完成保存和同步后重试','Finish saving and syncing, then try again')
        return
      }
      this.companionTitle.textContent=waiting?tr('等待编辑和保存完成','Waiting for edits to finish'):tr('等待画板文件同步','Waiting for board sync')
      this.switchTimer=window.setTimeout(()=>this.showBoard(target,deadline),400)
      return
    }
    if(this.pad?.board.path===path){
      this.companionTitle.textContent=tr('伴随模式 · 跟随 Mac','Companion · Following Mac')
      return
    }
    const b=p.boards.get(path)||new Board(p,id,legacy)
    p.boards.set(path,b)
    this.pad?.unload()
    const pad=this.pad=new Panel(this.host,b)
    pad.companion=true
    pad.load()
    pad.editing=true
    pad.draw()
    this.companionTitle.textContent=tr('伴随模式 · 跟随 Mac','Companion · Following Mac')
    const send=()=>{
      if(this.pad!==pad||!this.live||!this.companion?.open)return
      if(b.ready&&!b.error&&!b.pending.length)return
      else if(!b.error&&Date.now()<deadline)this.switchTimer=window.setTimeout(send,100)
      else this.companionTitle.textContent=tr('画板载入失败，请重试','Could not load board. Try again.')
    }
    send()
  }
  attach(channel){
    this.channel=channel
    channel.onclose=channel.onerror=()=>this.stop(t('连接已断开'))
    channel.onopen=()=>{
      if(this.closed)return
      window.clearTimeout(this.timer)
      this.live=true
      this.refresh()
      this.onlive?.()
      if(!this.link)this.connected()
    }
    let buffer=''
    channel.onmessage=e=>{
      if(this.closed)return
      try{
        if(typeof e.data!=='string'||e.data.length>16384||buffer.length+e.data.length>wireLimit+1)throw Error()
        if(!buffer&&this.control(e.data))return
        if(e.data==='!'){
          const frame=JSON.parse(buffer)
          buffer=''
          if(!validBoard(frame))throw Error()
          const path=pathOf(frame.id,frame.legacy)
          if(!this.paired)throw Error('pair')
          const peer=this.streams.get(path)
          if(peer)peer.receive(frame)
        }else{
          if(!e.data.startsWith('+'))throw Error()
          buffer+=e.data.slice(1)
        }
      }catch(err){console.warn('Sketchleaf sync error',err);this.stop(t('无效的画板数据，已断开'))}
    }
  }
  async local(){
    const pc=this.pc
    await pc.setLocalDescription(this.sender?await pc.createOffer():await pc.createAnswer())
    if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
      const timer=window.setTimeout(done,3500)
      function done(){
        window.clearTimeout(timer)
        pc.removeEventListener('icegatheringstatechange',onchange)
        resolve()
      }
      function onchange(){if(pc.iceGatheringState==='complete')done()}
      pc.addEventListener('icegatheringstatechange',onchange)
    })
    if(this.closed||!pc.localDescription)throw Error(t('会话已关闭'))
    return btoa(JSON.stringify({protocol:4,path:null,type:pc.localDescription.type,sdp:pc.localDescription.sdp,peer:localPeerInfo(this.plugin)}))
  }
  async remote(code){
    if(!code||code.length>64000)throw Error(t('设备连接数据不完整'))
    const {protocol,path,type,sdp,peer}=JSON.parse(atob(code.trim()))
    if(protocol!==4)throw Object.assign(Error(t('请将两端升级至 0.19.1 或更高版本')),{name:'VersionMismatch'})
    if(path!==null)throw Error(t('请在两端打开同一张画板'))
    if(type!==(this.sender?'answer':'offer')||typeof sdp!=='string'||!sdp.includes('m=application ')||/^m=(audio|video) /m.test(sdp))throw Error(t('连接信息不匹配'))
    if(peer&&typeof peer==='object'){
      const clean=s=>typeof s==='string'?s.replace(/[^\w .+-]/g,'').slice(0,24):''
      this.peerInfo={name:clean(peer.name),tablet:!!peer.tablet,version:clean(peer.version),decimal:peer.decimal===true,byeForget:peer.byeForget===true}
    }
    await this.pc.setRemoteDescription({type,sdp})
  }
  stop(reason,flushClose=false){
    if(this.closed)return
    this.closed=true
    window.clearTimeout(this.switchTimer)
    if(this.link&&!this.paired&&this.plugin.qr&&this.link.closed)this.plugin.qr.close()
    if(this.companion)this.companionTitle.textContent=tr('连接已断开 · 本地书写','Disconnected · Drawing locally')
    const p=this.plugin
    if(this.link&&this.paired&&!this.intentional&&p.device?.auto&&p.options.live){
      window.clearTimeout(p.reconnect)
      p.reconnect=window.setTimeout(()=>connectDevice(p,p.device),3000)
    }
    window.clearTimeout(this.timer);window.clearTimeout(this.flush);window.clearTimeout(this.retry)
    if(this.companion&&!this.intentional)p.resumeCompanion=this
    for(const path of this.streams.keys())this.drop(path)
    this.live=false
    const pc=this.pc
    if(flushClose)window.setTimeout(()=>{pc.close()},80)
    else pc.close()
    if(this.plugin.session===this)this.plugin.session=null
    this.refresh()
    this.onlive=null
    if(reason)new Notice(reason)
  }
}
class BoardStream {
  constructor(session,path){
    this.session=session
    this.sent=new Set()
    this.plugin=session.plugin
    this.path=path
    this.sender=session.sender
    this.channel=session.channel
    this.live=true
    this.link=session.link
    this.stop=reason=>session.stop(reason)
  }
  get board(){return this.plugin.boards.get(this.path)}
  receive(frame){
    const b=this.board
    if(this.closed||!b)return
    if(frame.subscription&&frame.subscription!==this.subscription)return
    const draft=parseFrame({height:640,lines:frame.draft||[]})
    if(!this.sender&&frame.draftOnly===true){
      // A deferred initial snapshot must still run after an active local edit.
      if(!this.lines||this.retry)return
      this.draft=draft
      this.paintDraft(b)
      return
    }
    window.clearTimeout(this.retry)
    this.retry=null
    if(this.sender){
      if(!b.ready)return
      this.draft=draft
      if(frame.edit){
        const delta=validateEdit(frame.edit)
        this.received=delta.op
        if(!b.applied.has(delta.op)){
          delta.stream=this.subscription
          b.applied.add(delta.op)
          b.change(delta,false,!!this.subscription&&!delta.remove.length)
        }else this.publish()
      }else this.paintDraft(b)
      return
    }
    // The data channel is reliable and ordered. Apply each splice exactly
    // once even if the initial snapshot must wait for a local edit to finish.
    this.incremental=!!this.subscription&&frame.subscription===this.subscription
    let lines=parseFrame(frame)
    if(frame.splice!==undefined){
      const base=this.wireLines
      const {start,remove,revision}=frame.splice
      if(!this.incremental||!base||revision!==this.revision||
        !Number.isSafeInteger(start)||!Number.isSafeInteger(remove)||start<0||remove<0||
        start+remove>base.length||base.length-remove+lines.length>25000)throw Error('Invalid board splice')
      lines=Object.assign(base.slice(0,start).concat(lines,base.slice(start+remove)),{height:lines.height})
      checkStrokeIds(lines)
    }
    this.wireLines=lines
    this.revision=(this.revision||0)+1
    this.accept(frame,lines,draft)
  }
  paintDraft(b){
    if(b.inking)return
    for(const v of b.views){
      if(v.dialog?.open)continue
      if(v.preview)v.preview()
      else v.paint?.()
    }
  }
  accept(frame,lines,draft){
    const b=this.board
    if(this.closed||!b)return
    if(!this.lines&&(b.pending.length||[...b.views].some(v=>v.active||v.textDialog))){
      this.retry=window.setTimeout(()=>this.accept(frame,lines,draft),50)
      return
    }
    this.retry=null
    b.newLocal=false
    b.ready=true
    this.lines=lines
    this.draft=draft
    this.saving=frame.saving
    this.saveError=frame.error
    this.ack=frame.ack
    this.received=frame.received
    b.join(this)
    b.release()
    b.refreshViews()
  }
  nextEdit(board){
    if(this.sent.size>=(this.incremental?32:1))return
    return board.outbox.find(d=>!this.sent.has(d.op))
  }
  sendNext(board){
    if(this.nextEdit(board))this.publish()
  }
  committed(batch){
    // A newer stroke may already be queued while this batch is saving.
    // Only advance through operations sent on this subscription.
    if(!this.sender||!this.subscription)return
    for(const delta of batch)if(delta.stream===this.subscription)this.ack=delta.op
  }
  snapshot(packet,b){
    const lines=b.committedLines,base=this.wireLines
    const compat=!this.session.peerInfo?.decimal
    let slice=lines
    Object.assign(packet,{height:lines.height||640,saving:!!b.pending.length,error:!!b.error})
    if(!b.pending.length&&!b.error)this.ack=this.received
    packet.ack=this.ack
    if(this.subscription){
      packet.received=this.received
      if(base){
        let start=0,tail=0
        const limit=Math.min(base.length,lines.length)
        while(start<limit&&base[start]===lines[start])start++
        while(tail<limit-start&&base[base.length-1-tail]===lines[lines.length-1-tail])tail++
        packet.splice={start,remove:base.length-start-tail,revision:this.revision}
        slice=lines.slice(start,lines.length-tail)
      }
      this.wireLines=lines
      this.revision=(this.revision||0)+1
    }
    packet.lines=compat?quantizeLines(slice):slice
  }
  publish(draftOnly=false){
    if(!draftOnly)this.snapshotNeeded=true
    if(!this.live||this.flush||this.closed)return
    this.flush=window.setTimeout(()=>{
      this.flush=null
      if(this.closed)return
      if(this.channel.bufferedAmount>128000){this.publish(true);return}
      try{
        const b=this.board
        if(!b?.ready||!this.sender&&(!this.lines||!b.views.size&&!b.outbox.length))return
        const draft=[]
        // Never include a local gesture in a control or commit packet.
        const packet={id:b.id,legacy:b.legacy,draft}
        if(this.sender&&this.subscription)packet.subscription=this.subscription
        if(this.sender&&this.supportsDraft&&!this.snapshotNeeded){
          if(!draft.length&&!this.sentDraft)return
          packet.draftOnly=true
        }else if(this.sender){
          this.snapshotNeeded=false
          this.snapshot(packet,b)
        }else{
          const edit=this.nextEdit(b)
          if(edit){
            packet.edit=this.session.peerInfo?.decimal?edit:{...edit,add:quantizeLines(edit.add)}
            this.sent.add(edit.op)
          }else if(!draft.length&&!this.sentDraft)return
        }
        this.sentDraft=!!draft.length
        const frame=JSON.stringify(packet).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
        if(frame.length>wireLimit)return this.stop(t('画板超出实时编辑容量，仍可使用文件同步'))
        for(let i=0;i<frame.length;i+=12000)this.channel.send('+'+frame.slice(i,i+12000))
        this.channel.send('!')
        if(!this.sender)this.sendNext(b)
      }catch{this.stop(t('实时发送中断'))}
    },35)
  }
}
async function mirrorTest(plugin){
  const {t}=settingsLocale(plugin)
  const endpoint=()=>({app:plugin.app,boards:new Map()})
  const writer=endpoint(),viewer=endpoint()
  function board(device,id){
    const b=new Board(device,id)
    device.boards.set(b.path,b)
    b.ready=true
    b.views.add({draw(){}})
    return b
  }
  const first=uid(),second=uid()
  const a=board(writer,first),b=board(viewer,first)
  board(writer,second)
  const d=board(viewer,second)
  a.lines=[{id:uid(),color:colors[0],points:[[20,20],[90,80]],width:4}]
  const tx=new Mirror(a,true),rx=new Mirror(b,false)
  let timer
  try{
    await rx.remote(await tx.local())
    await tx.remote(await rx.local())
    await new Promise((resolve,reject)=>{
      timer=window.setTimeout(()=>reject(Error(t('本机双端连接超时'))),10000)
      a.sync=()=>{a.pending=[];a.render()}
      const check=()=>{
        if(rx.closed||!b.mirror?.lines||!d.mirror?.lines)return
        if(!b.outbox.length&&b.lines.length===1)
          b.change({remove:[],add:[{id:uid(),color:colors[0],points:[[4,4],[8,8]],width:4}]})
        if(!b.outbox.length&&a.lines.length===2&&b.lines.length===2&&!d.lines.length)resolve()
      }
      b.views.add({draw:check})
      d.views.add({draw:check})
    })
  }finally{window.clearTimeout(timer);tx.stop();rx.stop()}
}
async function diagnose(plugin){
  const {t,tr,chinese}=settingsLocale(plugin)
  const el=currentDoc().body.createDiv({cls:'ii-diagnostic'})
  const board=new Board(Object.assign(Object.create(plugin),{options:{...defaults,live:plugin.options.live}}),uid())
  board.diagnostic=true
  board.sync=()=>{}
  board.ready=true
  const panel=new Panel(el,board)
  const check=(value,name)=>{if(!value)throw Error(name)}
  try{
    panel.load()
    const draw=(mode,points)=>{
      panel.prefs.mode=mode
      const rect=panel.canvas.getBoundingClientRect()
      check(rect.width>0,t('画布尺寸'))
      const event=(type,[x,y,pressure=.5])=>new PointerEvent(type,{pointerId:42,pointerType:'pen',clientX:rect.left+x*rect.width/1200,clientY:rect.top+y*rect.height/panel.height,pressure})
      panel.canvas.setPointerCapture=()=>{}
      panel.canvas.onpointerdown(event('pointerdown',points[0]))
      for(const p of points.slice(1))panel.canvas.onpointermove(event('pointermove',p))
      panel.canvas.onpointerup(event('pointerup',points.at(-1)))
    }
    check(panel.bar.hidden&&panel.row.hidden&&!panel.launcher.hidden,t('默认收起'))
    draw('pen',[[10,10],[30,30]])
    check(!board.lines.length,t('阅读防误触'))
    panel.edit.click()
    check(panel.prefs.mode==='select',tr('默认工具','Default tool'))
    check(!panel.bar.hidden&&panel.launcher.hidden,t('展开菜单'))
    check(panel.row.previousElementSibling===panel.viewport&&panel.row.contains(panel.palette)&&
      panel.row.contains(panel.inkGroup)===panel.tablet&&panel.bar.contains(panel.shapeGroup)!==panel.tablet,
      tr('工具栏位置','Toolbar placement'))
    if(panel.tablet){
      panel.tools.get('pen').click()
      panel.widthButtons[2].click()
      check(panel.prefs.width===8&&panel.widthButtons[2].offsetWidth>=44,tr('笔粗直选','Quick width'))
      panel.widthButtons[1].click()
      check(panel.historyGroup.parentElement===panel.bar&&panel.back.offsetWidth>=44&&panel.helpBtn.hidden,tr('平板布局','Tablet layout'))
    }else{
      for(const key of ['r','p']){
        panel.canvas.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
        check(panel.prefs.mode===(key==='r'?'rect':'pen'),tr('电脑快捷键','Desktop shortcuts'))
      }
    }
    for(let i=0;i<8;i++){
      panel.paperBtn.click()
      const pixels=panel.ctx.getImageData(0,0,100,100).data
      check(panel.paper===(i+1)%4&&pixels.some(v=>v!==0)===(panel.paper!==3),chinese?'纸张循环':'Paper cycle')
    }
    panel.shapeTab.click()
    check(!panel.shapeGroup.hidden&&!panel.inkGroup.hidden,t('图形分组'))
    panel.tools.get('rect').click()
    panel.tools.get('erase').click()
    check(panel.prefs.mode==='erase'&&panel.tools.get('erase').offsetWidth>0,t('整笔擦除'))
    panel.tools.get('erase').click()
    check(panel.prefs.mode==='rect',t('矩形'))
    panel.inkTab.click()
    draw('pen',[[100,100,.2],[300,110,.5],[500,100,.9]])
    const [l]=decode(encode(board.lines))
    check(l.widths[0]<l.widths.at(-1)&&l.points[1][1]<110,t('压感与平滑'))
    draw('cut',[[300,80],[300,150]])
    check(board.lines.length===2,t('局部擦除'))
    panel.history(false)
    check(board.lines.length===1,t('撤销'))
    panel.done.click()
    check(panel.bar.hidden&&board.lines.length===1,t('完成编辑'))
    panel.edit.click()
    let result=(panel.tablet?tr('平板布局','Tablet layout'):tr('电脑快捷键','Desktop shortcuts'))+' · '+t('收起、编辑、完成、压感、平滑、局部擦除')
    draw('lasso',[[50,30],[550,30],[550,190],[50,190],[50,30]])
    check(panel.selection().length===1,t('套索'))
    panel.zoomTo(1,{x:0,y:0},{x:1350,y:0})
    draw('text',[[200,300]])
    panel.textDialog.querySelector('textarea').value='图 A & B'
    panel.textDialog.querySelector('.mod-cta').click()
    const label=decode(encode(board.lines)).at(-1)
    check(label.text==='图 A & B'&&label.points[0][0]<0,t('文字与自由画布'))
    panel.history(false)
    panel.fitBtn.click()
    check(panel.zoom>2&&Math.abs(panel.world(600,320)[0]-300)<2,t('适应全部'))
    Object.assign(panel,{zoom:1,x:0,y:0})
    panel.zoomBtn.click()
    check(panel.zoom===2&&panel.canvas.width===2400,t('缩放'))
    Object.assign(panel,{zoom:1,x:0,y:0})
    panel.paint()
    result+=' · '+(chinese?'适应全部、纸张循环':'Fit all and paper cycle')
    result+=' · '+t('文字与自由画布')
    draw('auto',[[100,300],[225,304],[300,302],[301,400],[100,399],[102,302]])
    const node=board.lines.at(-1)
    check(ports(node).length===4,t('手绘矩形'))
    draw('auto',geometry('oval',[600,300],[800,400]))
    check(board.lines.at(-1).points.length===81,t('手绘椭圆'))
    draw('connect',[[306,355],[598,349]])
    const arrow=decode(encode(board.lines)).at(-1)
    check(arrow.link.startsWith(node.id)&&arrow.points[1][0]===600,t('端点吸附'))
    panel.selected=new Set([node.id])
    panel.transform(20,30)
    check(board.lines.at(-1).points[0][0]===arrow.points[0][0]+20,t('连接跟随'))
    result+=t('、识别、连接跟随')
    panel.tools.get('curve').click()
    panel.prefs.heads='both'
    draw('curve',[[40,500],[480,500]])
    const curve=decode(encode(board.lines)).at(-1)
    check(curve.points.length===55&&curve.points[27][1]<500,tr('双向曲线','Double arrow curve'))
    panel.tools.get('select').click()
    panel.selected=new Set([curve.id])
    panel.draw()
    draw('select',[[260,390],[260,310]])
    check(routeInfo(decode(encode(board.lines)).at(-1))?.mid?.[1]===310,tr('曲线控制点','Curve handle'))
    panel.lineOption('route','step')
    check(routeInfo(board.lines.at(-1))?.route==='step',tr('折线编辑','Edit route'))
    panel.history(false)
    panel.history(false)
    panel.history(false)
    result+=tr('、双向曲线与控制点',' · Curved arrows and handles')
    panel.prefs.dash=1
    draw('rect',[[900,440],[1100,580]])
    check(decode(encode(board.lines)).at(-1).dash===1,tr('虚线','Dash'))
    draw('select',[[1000,510],[1000,510]])
    check(panel.selection()[0]===board.lines.at(-1)&&!panel.remove.disabled,tr('点选','Select'))
    const count=board.lines.length
    panel.copy.click()
    check(board.lines.length===count+1,tr('复制','Copy'))
    panel.remove.click()
    check(board.lines.length===count,tr('删除','Delete'))
    panel.selected=new Set(board.lines.slice(-2).map(l=>l.id))
    panel.arrange('group')
    check(units(decode(encode(panel.selection()))).length===1,tr('组合','Group'))
    panel.arrange('ungroup')
    check(units(panel.selection()).length===2,tr('解组','Ungroup'))
    result+=tr('、组合与排版',' · Groups and layout')
    for(const type of ['list','tree','flow']){
      const sample=decode(encode(diagram(type,panel.ctx)))
      check(sample.filter(l=>l.link).length===(type==='tree'?6:2),tr('图形模板','Templates'))
    }
    result+=tr('、图形模板',' · Templates')
    panel.tools.get('pen').click()
    panel.prefs.width=8
    panel.choosePen('save')
    panel.prefs.width=2
    panel.choosePen('use0')
    check(panel.prefs.width===8,tr('常用笔','Pens'))
    panel.tools.get('cut').click()
    panel.radiusButtons[2].click()
    check(board.plugin.eraserRadius===24&&!panel.radii.hidden,tr('橡皮大小','Eraser size'))
    result+=tr('、常用笔与橡皮大小',' · Pens and eraser size')
    result+=tr('、点选、复制、删除、线型',' · Select, duplicate, delete, dash')
    if(plugin.options.live&&typeof RTCPeerConnection!=='undefined'){
      const key=randomSecret()
      const testDevice={app:{},boards:new Map()}
      const writer=new DeviceLink(testDevice,{key,sender:true}),viewer=new DeviceLink(testDevice,{key,sender:false})
      await Promise.all([writer.init(),viewer.init()])
      const probe=uid()
      const message=await viewer.open(await writer.seal({probe}))
      check(message?.probe===probe,tr('设备配对加密','Pairing encryption'))
      const qr=el.createEl('canvas')
      drawQR(qr,'obsidian://sketchleaf-lan?key='+key+'&until='+(Date.now()+180000)+'&lan=192.168.1.2%3A50123')
      check(qr.width>100&&qr.width===qr.height,tr('二维码','QR'))
      result+=tr('、二维码与加密配对',' · QR and encryption')
      await mirrorTest(plugin)
      result+=t('、WebRTC 双端收发')+(chinese?'与多画板并行':' and simultaneous boards')
    }
    new Notice('Sketchleaf '+plugin.manifest.version+t(' 自检通过 · ')+result,12000)
    return result
  }catch(e){new Notice(t('Sketchleaf 自检失败 · ')+e.message,15000);console.error(e)}
  finally{panel.unload();el.remove()}
}
const defaults=Object.freeze({paper:0,ink:0,width:4,pressure:true,straighten:true,autoResume:false,openNew:true,live:true})
function readOptions(raw){
  const data={...defaults}
  for(const k of Object.keys(defaults)){
    const value=raw?.[k]
    if(typeof defaults[k]==='boolean' ? typeof value==='boolean' : (k==='width'?[2,4,8]:[0,1,2,3]).includes(value))data[k]=value
  }
  return data
}
class SketchleafSettings extends PluginSettingTab {
  constructor(plugin){super(plugin.app,plugin);this.plugin=plugin}
  hide(){this.plugin.refreshSession=null}
  refreshControls(){
    if(typeof this.update==='function')this.update()
    else this.display()
  }
  // Both the legacy tab and the searchable settings renderer use the same rows.
  display(){
    const el=this.containerEl
    el.empty()
    for(const group of this.getSettingDefinitions()){
      new Setting(el).setName(group.heading).setHeading()
      for(const row of group.items)row.render(new Setting(el).setName(row.name).setDesc(row.desc||''))
    }
  }
  getSettingDefinitions(){
    const p=this.plugin,{tr:label,t,value:language}=settingsLocale(p),groups=[]
    const heading=(cn,en)=>groups.push({type:'group',heading:label(cn,en),items:[]})
    const item=(cn,en,desc,help)=>{
      const row={name:label(cn,en),desc:label(desc,help)}
      groups.at(-1).items.push(row)
      return {
        addToggle:fn=>{row.render=setting=>{setting.addToggle(fn)}},
        addDropdown:fn=>{row.render=setting=>{setting.addDropdown(fn)}}
      }
    }
    const toggle=(key,...args)=>item(...args).addToggle(c=>c.setValue(p.options[key]).onChange(value=>p.update({[key]:value})))
    const pick=(key,choices,...args)=>item(...args).addDropdown(c=>{
      for(const [value,title] of Object.entries(choices))c.addOption(value,title)
      c.setValue(String(p.options[key])).onChange(value=>p.update({[key]:Number(value)}))
    })
    heading('本机操作','Input on this device')
    item('设置语言','Settings language','仅影响本机的设置、配对和自检，不改变画板工具栏语言。','Applies to settings, pairing and diagnostics on this device. Board tools follow Obsidian.').addDropdown(c=>{
      c.addOption('auto',label('跟随 Obsidian','Follow Obsidian')).addOption('zh','简体中文').addOption('en','English')
      c.setValue(language).onChange(value=>{
        try{p.app.saveLocalStorage(settingsLanguageKey,value)}
        catch{new Notice(label('设置语言未保存','Could not save settings language'))}
        this.refreshControls()
      })
    })
    item('操作模式','Input mode','仅保存在本机。电脑支持快捷键和鼠标中键，平板用笔绘图，单指平移，双指缩放。','Local only. Desktop adds shortcuts and middle drag. Draw with a pen on tablets. Drag with one finger and pinch to zoom.').addDropdown(c=>{
      c.addOption('auto',label('自动识别','Automatic')).addOption('desktop',label('电脑 · 鼠标和键盘','Desktop · Mouse and keyboard')).addOption('tablet',label('平板 · 手指和笔','Tablet · Touch and pen'))
      c.setValue(profileName(p)).onChange(mode=>{setInput(p,profileKey,mode);this.refreshControls()})
    })
    item('画布外观','Canvas appearance','仅保存在本机。深色画布仅调整屏幕显示，保存的 SVG 文件仍保持浅色纸张配色，便于导出和打印。','Local only. Dark canvas adapts on-screen colors while keeping saved SVG files light-paper friendly.').addDropdown(c=>{
      c.addOption('auto',label('跟随 Obsidian 主题','Follow Obsidian theme')).addOption('light',label('浅色纸张','Light paper')).addOption('dark',label('深色画布','Dark canvas'))
      c.setValue(canvasThemeName(p)).onChange(mode=>setInput(p,canvasThemeKey,mode))
    })
    if(p.inputTablet){
      item('平板工具栏位置','Tablet dock position','仅保存在本机。右手持笔推荐放在左侧，便于左手拇指切换工具并防止手掌误触底部。','Local only. Left dock is ideal for right-handed Apple Pencil use and keeps the bottom edge clear for your palm.').addDropdown(c=>{
        c.addOption('bottom',label('底部居中','Bottom')).addOption('left',label('左侧悬浮（右手持笔推荐）','Left side (right-handed)')).addOption('right',label('右侧悬浮（左手持笔推荐）','Right side (left-handed)'))
        c.setValue(padDockPos(p)).onChange(pos=>setInput(p,dockPosKey,pos))
      })
      item('加强防误触','Enhanced palm rejection','画笔和荧光笔模式下，画布只接受笔输入。切换到手掌工具可用手指平移和缩放。仅保存在本机。','Ignore finger gestures on the canvas with the pen or highlighter selected. Switch to the hand tool to pan and pinch. Local to this device.').addToggle(c=>{
        c.setValue(localInput(p,palmKey)==='yes').onChange(on=>setInput(p,palmKey,on?'yes':'no'))
      })
    }
    heading('画板默认值','Board defaults')
    pick('paper',paperNames.map(t),'纸张','Paper','单独换过纸张的画板会保留原来的选择。','Boards with a local paper override keep it.')
    pick('ink',penNames.map(t),'画笔颜色','Pen color','重新打开画板后生效。','Applies when you reopen a board.')
    pick('width',{2:t('细'),4:t('中'),8:t('粗')},'笔画粗细','Stroke width','只影响之后绘制的笔迹。','Applies to new strokes after reopening a board.')
    toggle('openNew','插入后直接编辑','Edit new boards immediately','关闭后需点击画板右下角的编辑按钮。','Turn off to start in viewing mode.')
    heading('书写','Drawing')
    toggle('pressure','触控笔压感','Pen pressure','根据笔压调整线宽，需设备支持。','Vary the width of new pen strokes on supported devices.')
    if(p.inputTablet)toggle('autoResume','擦完自动返回','Resume after erasing','触控笔擦除后回到上一个工具。','Return to the previous tool after a successful pen erase.')
    toggle('straighten','停笔拉直','Hold to straighten','直线附近停笔约半秒后自动拉直。','Pause at the end of a nearly straight stroke for half a second.')
    heading('跨设备','Devices')
    toggle('live','双向实时编辑','Live editing','点完成后发送本机草稿，由扫码设备保存。关闭保留配对。','Tap Done to send local edits. The scanning device saves. Turning this off keeps the pairing.')
    groups.at(-1).items.push({
      name:label('配对与维护','Pairing and maintenance'),
      aliases:['Cloudflare','QR','WebRTC','Diagnostics','Reset','自检','重置','配对','自动重连'],
      render:setting=>{
        setting.settingEl.classList.add('ii-settings-host')
        // Obsidian can reuse the row when update() refreshes the search index.
        setting.settingEl.querySelector(':scope > .ii-device-settings')?.remove()
        const el=setting.settingEl.createDiv({cls:'ii-device-settings'})
        this.renderDevices(el)
        const refresh=p.refreshSession
        return ()=>{
          el.remove()
          if(p.refreshSession===refresh)p.refreshSession=null
        }
      }
    })
    return groups
  }
  renderDevices(el){
    const p=this.plugin,{tr:label}=settingsLocale(p)
    const item=(cn,en,desc,help)=>new Setting(el).setName(label(cn,en)).setDesc(label(desc,help))
    const section=(cn,en)=>{
      const box=el.createEl('details',{cls:'ii-settings-more'})
      box.createEl('summary').textContent=label(cn,en)
      return box
    }
    const device=item('设备连接','Device connection','','')
    let primary,auto
    device.addButton(btn=>{
      primary=btn.onClick(()=>{
        if(p.link||p.session)disconnect(p)
        else if(p.device)connectDevice(p,p.device)
        else deviceDialog(p,null,el.ownerDocument)
      })
    })
    const companion=item('伴随模式','Companion mode','允许 Mac 在此设备全屏打开共享画板。','Let Mac open shared boards full screen here.')
      .addButton(btn=>btn.setButtonText(label('进入伴随模式','Start companion')).onClick(()=>p.session?.accompany()))
    const more=section('连接选项','Connection options')
    const reconnect=new Setting(more).setName(label('自动重连','Reconnect automatically')).addToggle(btn=>{
      auto=btn.onChange(value=>{
        if(p.device)remember(p,{...p.device,auto:value})
        if(!value)window.clearTimeout(p.reconnect)
      })
    })
    const forget=new Setting(more).setName(label('更换设备','Change device'))
      .setDesc(label('移除前请先确认改动已保存。','Wait for saved changes before removing.'))
      .addButton(btn=>btn.setButtonText(label('移除配对','Forget')).onClick(()=>disconnect(p,true)))
    const canConfigure=!!require('obsidian').Platform?.isDesktopApp&&!!p.app.secretStorage
    let relayFields
    const createRelayFields=()=>{
      let origin,key
      const config=new Setting(more).setName(label('Cloudflare Worker（Beta 实验功能）','Cloudflare Worker (Beta)'))
        .setDesc(label('可选。输入自己的 Worker 地址及密钥，保存在 Obsidian 密钥存储。请先断开连接。','Optional. Disconnect first. Save your Worker origin and key in Obsidian secret storage.'))
      config.settingEl.classList.add('ii-relay-fields')
      const files=config.settingEl.createEl('input',{attr:{type:'file',multiple:''}})
      files.hidden=true
      files.onchange=async()=>{
        const selected=Array.from(files.files)
        files.value=''
        try{
          const imported=await readRelayFiles(selected,origin.getValue().trim())
          if(!config.settingEl.isConnected)return
          origin.setValue(imported.origin)
          key.setValue(imported.secret)
          new Notice(label('已读取旧配置。核对地址后点保存中继。','Check the imported origin, then select Save relay.'))
        }catch{new Notice(label('请选择 origin 和 signal.json，或先填写地址再选 signal.json','Choose origin and signal.json together, or enter the origin and select signal.json'))}
      }
      config.addText(c=>{origin=c.setPlaceholder('https://…workers.dev').setValue(p.owner?.origin||p.device?.cloud||'')})
        .addText(c=>{key=c.setPlaceholder('SIGNAL_KEY');c.inputEl.type='password';c.inputEl.autocomplete='off'})
        .addButton(c=>c.setButtonText(label('导入旧配置','Import files')).onClick(()=>files.click()))
        .addButton(c=>c.setButtonText(label('保存中继','Save relay')).onClick(()=>{
          try{
            saveRelay(p,origin.getValue().trim(),key.getValue().trim())
            key.setValue('')
            this.refreshControls()
            new Notice(label('已保存私有中继','Private relay saved'))
          }catch{new Notice(label('请断开连接，核对中继地址、64 位十六进制密钥和密钥存储','Disconnect and check the origin, 64-digit hex key and secret storage'))}
        }))
      return config.settingEl
    }
    const desktop=!!require('obsidian').Platform?.isDesktopApp
    let method,network
    if(desktop){
      method=new Setting(more).setName(label('新配对方式','New pairing method'))
        .setDesc(label('仅用于新配对，默认使用局域网直连。','Applies to new pairings. Local network is the default.'))
        .addDropdown(c=>{
          c.addOption('lan',label('局域网直连（默认）','Local network (default)'))
          if(canConfigure||p.owner)c.addOption('worker',label('Cloudflare Worker（Beta 实验功能）','Cloudflare Worker (Beta)'))
          c.setValue(pairingMethod(p)).onChange(value=>{p.app.saveLocalStorage(pairingPreference,value);p.refreshSession?.()})
        })
      let addresses=[]
      try{addresses=lanAddresses()}catch{ /* The QR dialog reports unavailable network interfaces. */ }
      if(addresses.length>1)network=new Setting(more).setName(label('局域网地址','Local network address')).addDropdown(c=>{
        for(const ip of addresses)c.addOption(ip,ip)
        const saved=p.app.loadLocalStorage('sketchleaf:lan-ip')
        c.setValue(addresses.includes(saved)?saved:addresses[0]).onChange(ip=>p.app.saveLocalStorage('sketchleaf:lan-ip',ip))
      })
    }
    p.refreshSession=()=>{
      const session=p.session,paired=!!p.device,active=!!session||!!p.link,enabled=p.options.live
      const mobile=!!require('obsidian').Platform?.isMobile
      device.settingEl.hidden=!enabled
      companion.settingEl.hidden=!enabled||!session?.paired||!session.sender||!!p.companion
      more.hidden=!enabled||(!paired&&!desktop)
      const retired=retiredPair(p.device)
      forget.settingEl.hidden=!paired
      reconnect.settingEl.hidden=!paired||retired
      if(method)method.settingEl.hidden=paired||active
      const mode=p.device||p.link?.device||session?.link?.device
      const choice=mode?(mode.cloud?'worker':mode.lan?'lan':null):pairingMethod(p)
      if(network)network.settingEl.hidden=paired||active||choice!=='lan'
      if(canConfigure&&enabled&&choice==='worker'){
        relayFields??=createRelayFields()
      }else if(relayFields){
        relayFields.remove()
        relayFields=null
      }
      auto.setValue(!!p.device?.auto)
      primary.buttonEl.hidden=retired||mobile&&!paired&&!active
      primary.setButtonText(active?(session?.paired?label('断开','Disconnect'):label('取消','Cancel')):
        paired?label('连接','Connect'):label('显示二维码','Show QR'))
      const peer=peerDetail(session,label)
      const compatNote=session?.paired&&!session.peerInfo?.decimal?label(' · 对端为旧版，已启用兼容模式',' · Legacy peer compatibility active'):''
      const state=p.link?.statusFor?.(label)||p.link?.status||(session?.paired?
        label('已连接 · '+peer+' · 全部画板自动同步'+compatNote,'Connected · '+peer+' · All boards sync automatically'+compatNote):
        active?label('正在连接…','Connecting…'):paired?label('已配对 · 未连接','Paired · Offline'):
        mobile?label('用相机扫描 Mac 上的二维码。','Scan the QR on Mac with Camera.'):
        label('两端打开同一仓库，连接可互通的局域网后扫码。','Scan on the same local network with the same vault open.'))
      device.settingEl.dataset.conn=session?.paired?'connected':active?'connecting':paired?'offline':'unpaired'
      device.setDesc(retired?retiredHelp(label):mode?state+' · '+(mode.lan?label('局域网直连','Local network'):label('Cloudflare Worker（Beta 实验功能）','Cloudflare Worker (Beta)')):state)
    }
    p.refreshSession()
    const maintenance=section('自检与重置','Diagnostics and reset')
    const utility=(cn,en,desc,help)=>new Setting(maintenance).setName(label(cn,en)).setDesc(label(desc,help))
    utility('恢复默认设置','Restore defaults','保留笔迹、单张画板纸张和联网偏好。','Keep drawings, paper overrides and connection preferences.').addButton(c=>c.setButtonText(label('恢复默认','Reset')).onClick(async()=>{
      await p.update({...defaults,live:p.options.live})
      this.refreshControls()
    }))
    utility('画板功能自检','Run diagnostics','使用临时画板测试绘图和本机双向连接。','Tests a temporary board and two local peers.').addButton(c=>c.setButtonText(label('运行自检','Run checks')).onClick(async()=>{
      c.setDisabled(true)
      try{await p.runDiagnostics()}finally{c.setDisabled(false)}
    }))
  }
}
module.exports=class Sketchleaf extends Plugin {
  runDiagnostics(){return diagnose(this)}
  updateStatusBar(){
    const el=this.statusBarEl
    if(!el)return
    const session=this.session,active=!!session||!!this.link,paired=!!this.device
    const show=!!this.options?.live&&(active||paired)
    el.hidden=!show
    if(!show)return
    const state=session?.paired?'connected':active?'connecting':'offline'
    el.dataset.conn=state
    const peer=peerLabel(session)
    const text=state==='connected'?tr('Sketchleaf · 已连接 '+peer,'Sketchleaf · '+peer):
      state==='connecting'?tr('Sketchleaf · 连接中…','Sketchleaf · Connecting…'):
      tr('Sketchleaf · 未连接','Sketchleaf · Offline')
    el.textContent=''
    el.createEl('span',{cls:'ii-status-dot'})
    el.createEl('span').textContent=text
    el.title=retiredPair(this.device)?retiredHelp(tr):state==='connected'?tr('已连接 '+peerDetail(session)+' · 点击管理或断开','Connected to '+peerDetail(session)+' · Click to manage'):
      state==='connecting'?(this.link?.status||tr('正在连接…','Connecting…')):
      tr('已配对（未连接）· 点击重连或管理','Paired (offline) · Click to reconnect')
  }
  showConnectionMenu(e){
    const Menu=require('obsidian').Menu
    if(!Menu){
      if(this.session||this.link)disconnect(this)
      else if(this.device)connectDevice(this,this.device)
      return
    }
    const menu=new Menu()
    const session=this.session,active=!!session||!!this.link,paired=!!this.device
    const summary=retiredPair(this.device)?tr('旧配对方式已停用','Pairing method retired'):session?.paired?tr('已连接：'+peerDetail(session),'Connected: '+peerDetail(session)):
      active?(this.link?.status||tr('正在连接…','Connecting…')):
      paired?tr('已配对 · 当前未连接','Paired · Offline'):tr('未配对设备','Not paired')
    menu.addItem(item=>item.setTitle(summary).setDisabled(true))
    menu.addSeparator()
    if(session?.paired){
      if(session.sender&&!this.companion)menu.addItem(item=>item.setTitle(tr('进入伴随模式','Start companion')).setIcon('tablet').onClick(()=>session.accompany()))
      menu.addItem(item=>item.setTitle(tr('断开连接（两端同时断开）','Disconnect both devices')).setIcon('unplug').onClick(()=>disconnect(this)))
    }else if(active){
      menu.addItem(item=>item.setTitle(tr('取消连接','Cancel connection')).setIcon('x').onClick(()=>disconnect(this)))
    }else if(paired){
      if(!retiredPair(this.device))menu.addItem(item=>item.setTitle(tr('重新连接','Reconnect')).setIcon('link').onClick(()=>connectDevice(this,this.device)))
    }else{
      menu.addItem(item=>item.setTitle(tr('显示配对二维码','Show pairing QR')).setIcon('qr-code').onClick(()=>deviceDialog(this)))
    }
    if(paired)menu.addItem(item=>item.setTitle(tr('移除配对','Forget device')).setIcon('trash-2').onClick(()=>disconnect(this,true)))
    menu.addItem(item=>item.setTitle(tr('打开 Sketchleaf 设置','Open Sketchleaf settings')).setIcon('settings').onClick(()=>{
      const settings=this.app.setting
      if(!settings?.open||!settings.openTabById)return new Notice(tr('请打开设置 → Sketchleaf','Go to Settings → Sketchleaf'))
      settings.open()
      settings.openTabById(this.manifest.id)
    }))
    if(e?.clientX!==undefined)menu.showAtMouseEvent(e)
    else menu.showAtPosition({x:window.innerWidth-20,y:window.innerHeight-36})
  }
  async update(patch){
    const wasLive=this.options.live
    this.options=readOptions({...this.options,...patch})
    if(!this.options.live)disconnect(this)
    else if(!wasLive&&this.device)connectDevice(this,this.device)
    this.refreshSession?.()
    this.updateStatusBar()
    for(const b of this.boards.values()){
      b.render()
    }
    const snapshot={...this.options}
    if(this.app.saveLocalStorage)try{
      this.app.saveLocalStorage('sketchleaf:live',String(snapshot.live))
      delete snapshot.live
    }catch{ /* The live preference remains in the plugin settings as a fallback. */ }
    this.saving=Promise.resolve(this.saving).then(()=>this.saveData(snapshot)).catch(()=>{
      new Notice(settingsLocale(this).tr('设置未保存，请检查仓库写入权限。','Could not save settings. Check vault write access.'))
    })
    await this.saving
  }
  onunload(){
    for(const b of this.boards.values())if(b.inkTimer)b.sync()
    disconnect(this)
    this.companion?.close()
  }
  async onload() {
    this.boards=new Map()
    this.options=readOptions(await this.loadData())
    try{
      const live=this.app.loadLocalStorage('sketchleaf:live')
      if(live==='true'||live==='false')this.options.live=live==='true'
    }catch{ /* Keep the saved plugin preference. */ }
    this.inputTablet=tabletMode(this)
    this.owner=loadOwner(this.app)
    this.device=localDevice(this)
    if(retiredPair(this.device))this.offline=true
    if(this.addStatusBarItem){
      this.statusBarEl=this.addStatusBarItem()
      this.statusBarEl.classList.add('ii-statusbar','mod-clickable')
      this.statusBarEl.addEventListener('click',e=>this.showConnectionMenu(e))
      this.updateStatusBar()
    }
    this.registerObsidianProtocolHandler?.('sketchleaf-pair',args=>{if(args.lan===undefined)deviceDialog(this,args)})
    this.registerObsidianProtocolHandler?.('sketchleaf-lan',args=>{
      if(validLan(args.lan)&&isSecret(args.key))deviceDialog(this,args)
      else new Notice(tr('无效的局域网二维码','Invalid LAN QR code'))
    })
    if(this.options.live&&this.device?.auto)connectDevice(this,this.device)
    this.addSettingTab(new SketchleafSettings(this))
    const vault=this.app.vault
    const insert=async editor=>{
      const id=uid()
      const cursor=editor.getCursor()
      const original=editor.getValue()
      try {
        if(!vault.getAbstractFileByPath(folder))await vault.createFolder(folder)
        await vault.create(pathOf(id),encode([]))
        const block='\n\n```sketchleaf\n'+id+'\n```\n\n'
        if(editor.getValue()!==original) {
          new Notice(t('正文已变化，请手动插入画板代码块 ')+id,10000)
          return
        }
        if(this.session?.paired&&!this.session.sender){
          const b=new Board(this,id)
          b.newLocal=true
          this.boards.set(b.path,b)
        }
        if(this.options.openNew)this.fresh=pathOf(id)
        editor.replaceRange(block,cursor)
        editor.setCursor({line:cursor.line+6,ch:0})
      } catch(e){new Notice(t('画板插入失败 · ')+e.message)}
    }
    this.addCommand({id:'insert',name:t('插入画板'),editorCallback:insert})
    this.registerEvent(this.app.workspace.on('css-change',()=>{
      for(const board of this.boards.values())for(const view of board.views){view.inkLayer=null;view.draw()}
    }))
    this.registerEvent(this.app.workspace.on('editor-menu',(menu,editor)=>menu.addItem(item=>item.setTitle(t('插入画板')).setIcon('pen-tool').onClick(()=>insert(editor)))))
    const render=legacy=>(source,el,ctx)=>{
      const id=source.trim()
      if(!/^[a-f0-9]{24}$/.test(id)){el.textContent=t('画板编号无效');return}
      const path=pathOf(id,legacy)
      const board=this.boards.get(path)||new Board(this,id,legacy)
      this.boards.set(path,board)
      ctx.addChild(new Panel(el,board))
    }
    this.registerMarkdownCodeBlockProcessor('sketchleaf',render(false))
    // Only opt into the private prototype format in vaults with its SVG folder.
    if(vault.getAbstractFileByPath('Inline Ink'))this.registerMarkdownCodeBlockProcessor('inline-ink',render(true))
    const refresh=file=>this.boards.get(file.path)?.sync()
    for(const event of ['create','modify','delete'])this.registerEvent(vault.on(event,refresh))
    this.registerEvent(vault.on('rename',(file,old)=>{this.boards.get(old)?.sync();refresh(file)}))
    const mainDoc=window.document
    this.registerDomEvent(mainDoc,'visibilitychange',()=>{
      if(!mainDoc.hidden&&this.options.live&&this.device?.auto&&!this.offline)connectDevice(this,this.device)
      for(const board of this.boards.values()){
        if(mainDoc.hidden) for(const view of board.views){
          view.clearGesture()
          if(view.active?.mode==='pen'||view.active?.mode==='marker')view.finish()
          else view.abort()
        }
        if(!mainDoc.hidden||board.inkTimer)board.sync()
      }
    })
  }
}

// Bundled qrcode-generator 2.0.4
/*
MIT License

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const makeQR=(()=>{
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();
return qrcode
})()
