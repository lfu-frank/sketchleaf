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
  "文本框": "Text box","公式": "Math formula","输入文字": "Type here","字号": "Font size","文字颜色": "Text color","保存文字": "Save text","删除文字": "Delete text",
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
  "康奈尔": "Cornell",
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
  "菱形": "Diamond",
  "便签": "Sticky note",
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
function isOvalShape(l){
  const p=l?.points
  return !!(l&&!l.text&&!l.widths&&!l.marker&&p?.length===81&&p[0][0]===p[80][0]&&p[0][1]===p[80][1])
}
function svgLine(l){
  const lockAttr=l.locked?' data-lock="1"':''
  const fillAttr=l.fill?' fill="'+l.fill+'" fill-opacity="0.85"':''
  if(l.rx&&isRectShape(l)){
    const b=bounds([l]),w=round1(b.right-b.left),h=round1(b.bottom-b.top)
    if(w>0&&h>0)return '<rect id="s'+l.id+'"'+lockAttr+' x="'+b.left+'" y="'+b.top+'" width="'+w+'" height="'+h+'" rx="'+l.rx+'"'+fillAttr+' stroke="'+l.color+'" stroke-width="'+l.width+'"'+(l.dash?' stroke-dasharray="'+dashPatterns[l.dash].join(',')+'"':'')+'/>\n'
  }
  if(isOvalShape(l)){
    const b=bounds([l]),rx=round1((b.right-b.left)/2),ry=round1((b.bottom-b.top)/2)
    const cx=round1((b.left+b.right)/2),cy=round1((b.top+b.bottom)/2)
    if(rx>0&&ry>0)return '<ellipse id="s'+l.id+'"'+lockAttr+' cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"'+fillAttr+' stroke="'+l.color+'" stroke-width="'+l.width+'"'+(l.dash?' stroke-dasharray="'+dashPatterns[l.dash].join(',')+'"':'')+'/>\n'
  }
  const base='<polyline id="s'+l.id+'"'+lockAttr+(l.link?' data-link="'+l.link+'"':'')+fillAttr+' stroke="'+l.color+'" stroke-width="'+l.width+'"'+(l.marker?' stroke-opacity="0.42"':'')+(l.dash?' stroke-dasharray="'+dashPatterns[l.dash].join(',')+'"':'')+' points="'+l.points.join(' ')+'"/>\n'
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
function escAttr(s){return esc(s).replaceAll('"','&quot;')}
function unescAttr(s){return s.replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')}
function svgText(l){
  const [[x,y],[u,v]]=l.points
  const spans=l.text.split('\n').map((row,i)=>'<tspan x="'+x+'" y="'+(y+l.size+i*Math.round(l.size*1.35))+'">'+esc(row)+'</tspan>').join('')
  return '<text id="s'+l.id+'"'+(l.locked?' data-lock="1"':'')+(l.latex?' data-latex="'+escAttr(l.latex)+'"':'')+' data-box="'+[x,y,u,v].join(',')+'" fill="'+l.color+'" font-size="'+l.size+'" font-family="sans-serif" xml:space="preserve">'+spans+'</text>\n'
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
  for(const m of data.matchAll(/<text id="s([a-f0-9]{24})"( data-lock="1")?(?: data-latex="([^"]*)")? data-box="(-?\d+(?:\.\d)?,-?\d+(?:\.\d)?,-?\d+(?:\.\d)?,-?\d+(?:\.\d)?)" fill="(#[a-f0-9]{6})" font-size="(18|24|32|40|56|72)" font-family="sans-serif" xml:space="preserve">([^\n]*)<\/text>/g)){
    const [,id,locked,rawLatex,box,color,size,body]=m
    const [x,y,u,v]=box.split(',').map(Number)
    const text=Array.from(body.matchAll(/<tspan [^>]+>([^<]*)<\/tspan>/g),span=>span[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')).join('\n')
    const latex=rawLatex!==undefined?unescAttr(rawLatex):undefined
    if(!cleanText(text)||(latex!==undefined&&!cleanText(latex))||!validPoint([x,y])||!validPoint([u,v]))throw Error(t('画板数据无效'))
    lines.push({id,locked:locked?true:undefined,latex,text,color,size:Number(size),width:1,points:[[x,y],[u,v]]})
    order.set(id,m.index)
  }
  for(const match of data.matchAll(/<rect id="s([a-f0-9]{24})"( data-lock="1")? x="(-?\d+(?:\.\d)?)" y="(-?\d+(?:\.\d)?)" width="(\d+(?:\.\d)?)" height="(\d+(?:\.\d)?)" rx="(12|24)"(?: fill="(#[a-f0-9]{6})" fill-opacity="0\.85")? stroke="(#[a-f0-9]{6})" stroke-width="(\d+)"(?: stroke-dasharray="(18,12|1,12)")?\/>/g)){
    const [,id,locked,rxX,rxY,rw,rh,rx,fill,color,width,pattern]=match
    const x=Number(rxX),y=Number(rxY),w=Number(rw),h=Number(rh)
    const pairs=geometry('rect',[x,y],[round1(x+w),round1(y+h)])
    if(!pairs.every(validPoint))throw Error(t('坐标超出画板'))
    order.set(id,match.index)
    lines.push({id,locked:locked?true:undefined,fill:fill||undefined,rx:Number(rx),dash:pattern?(pattern==="18,12"?1:2):undefined,color,width:Number(width),marker:false,points:pairs})
  }
  for(const match of data.matchAll(/<ellipse id="s([a-f0-9]{24})"( data-lock="1")? cx="(-?\d+(?:\.\d)?)" cy="(-?\d+(?:\.\d)?)" rx="(\d+(?:\.\d)?)" ry="(\d+(?:\.\d)?)"(?: fill="(#[a-f0-9]{6})" fill-opacity="0\.85")? stroke="(#[a-f0-9]{6})" stroke-width="(\d+)"(?: stroke-dasharray="(18,12|1,12)")?\/>/g)){
    const [,id,locked,scx,scy,srx,sry,fill,color,width,pattern]=match
    const cx=Number(scx),cy=Number(scy),rx=Number(srx),ry=Number(sry)
    const pairs=geometry('oval',[round1(cx-rx),round1(cy-ry)],[round1(cx+rx),round1(cy+ry)])
    if(!pairs.every(validPoint))throw Error(t('坐标超出画板'))
    order.set(id,match.index)
    lines.push({id,locked:locked?true:undefined,fill:fill||undefined,dash:pattern?(pattern==="18,12"?1:2):undefined,color,width:Number(width),marker:false,points:pairs})
  }
  for (const match of data.matchAll(/(?:<g visibility="hidden" data-widths="([0-9,]+)">)?<polyline id="s([a-f0-9]{24})"( data-lock="1")?(?: data-link="((?:_|[a-f0-9]{24}[0-3]):(?:_|[a-f0-9]{24}[0-3]))")?(?: fill="(#[a-f0-9]{6})" fill-opacity="0\.85")? stroke="(#[a-f0-9]{6})" stroke-width="(\d+)"( stroke-opacity="0\.42")?(?: stroke-dasharray="(18,12|1,12)")? points="([-0-9., ]+)"\/>/g)) {
    const [,pressure,id,locked,link,fill,color,width,opacity,pattern,points]=match
    order.set(id,match.index)
    const pairs = points.split(' ').map(p => p.split(',').map(Number))
    if (pairs.some(p=>p.length!==2 || !p.every(Number.isFinite))) throw Error(t('坐标异常'))
    const widths=pressure?.split(',').map(Number)
    if(widths&&(widths.length!==pairs.length||widths.some(w=>!Number.isInteger(w)||w<1||w>32)))throw Error(t('压感异常'))
    if(!pairs.every(validPoint))throw Error(t('坐标超出画板'))
    lines.push({id,locked:locked?true:undefined,link,fill:fill||undefined,dash:pattern?(pattern==="18,12"?1:2):undefined,widths,color,width:Number(width),marker:!!opacity,points:pairs})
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
    const draftAddIds=new Set(draft.add.map(l=>l.id))
    const committed=new Map(this.committedLines.map(l=>[l.id,l]))
    const removed=new Set(draft.remove.map(l=>l.id))
    for(const l of delta.remove){
      if(!draftAddIds.has(l.id)||committed.has(l.id))removed.add(l.id)
    }
    const add=[]
    for(const l of delta.add){
      const base=removed.has(l.id)?committed.get(l.id):null
      if(base&&(base===l||encode([base])===encode([l]))){
        removed.delete(l.id)
      }else add.push(l)
    }
    draft.remove=Array.from(removed,id=>({id}))
    draft.add=apply(draft.add,{remove:delta.remove,add})
    if(!draft.remove.length&&!draft.add.length)this.localDraft=null
    this.draftBase=this.draftLines=null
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
      for(const l of delta.remove){
        peer.touched.delete(l.id)
        peer.touched.set(l.id,null)
      }
      for(const l of delta.add){
        peer.touched.delete(l.id)
        peer.touched.set(l.id,l)
      }
      while(peer.touched.size>4096)peer.touched.delete(peer.touched.keys().next().value)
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
const shapes=[...paths,'rect','oval','diamond','note']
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
  }else if(route==='stepV'){
    const mid=Math.round((y+v)/2)
    body=[start,[x,mid],[u,mid],end]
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
  if(mode==='rect'||mode==='note')return [start,[u,y],end,[x,v],start]
  if(mode==='diamond'){
    const cx=Math.round((x+u)/2),cy=Math.round((y+v)/2)
    return [[cx,y],[u,cy],[cx,v],[x,cy],[cx,y]]
  }
  if(mode==='oval'){
    const left=Math.min(x,u),right=Math.max(x,u),top=Math.min(y,v),bottom=Math.max(y,v)
    const cx=(left+right)/2,cy=(top+bottom)/2,rx=(right-left)/2,ry=(bottom-top)/2
    return Array.from({length:81},(_,i)=>{
      if(i===0||i===80)return [round1(right),round1(cy)]
      if(i===20)return [round1(cx),round1(bottom)]
      if(i===40)return [round1(left),round1(cy)]
      if(i===60)return [round1(cx),round1(top)]
      const angle=i*Math.PI/40
      return [round1(cx+rx*Math.cos(angle)),round1(cy+ry*Math.sin(angle))]
    })
  }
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
const paperNames=['点阵','方格','横线','白纸','康奈尔']
const papers=paperNames.map(t)
function isDiamondShape(l){
  const p=l?.points
  if(!l||l.text||l.widths||l.marker||p?.length!==5||p[0][0]!==p[4][0]||p[0][1]!==p[4][1])return false
  const b=bounds([l]),cx=Math.round((b.left+b.right)/2),cy=Math.round((b.top+b.bottom)/2)
  return b.right>b.left&&b.bottom>b.top&&!isRectShape(l)&&
    Math.abs(p[0][0]-cx)<=1&&Math.abs(p[2][0]-cx)<=1&&Math.abs(p[1][1]-cy)<=1&&Math.abs(p[3][1]-cy)<=1
}
function straightenHighlight(points){
  if(points.length<3)return points
  const {left,top,right,bottom}=bounds([{points}])
  const w=right-left,h=bottom-top
  const start=points[0],end=points.at(-1)
  if(Math.hypot(end[0]-start[0],end[1]-start[1])<28)return points
  if(!points.every(p=>near(p,{points:[start,end],width:0},Math.max(16,Math.max(w,h)*.15))))return points
  const [x,y]=start.map(Math.round),[u,v]=end.map(Math.round)
  return [[x,y],[w<h*.18?x:u,h<w*.18?y:v]]
}
function edgeLabelCenter(info){
  if(!info)return null
  const pts=info.line.points
  const i=info.heads==='both'||info.heads==='start'?3:0
  if(info.mid)return info.mid
  if((info.route==='step'||info.route==='stepV')&&pts.length>=i+4)return midPoint(pts[i+1],pts[i+2]).map(Math.round)
  if((info.route==='horizontal'||info.route==='vertical')&&pts.length>=i+3)return pts[i+1]
  return midPoint(info.start,info.end).map(Math.round)
}
function centerTextAt(label,center,group){
  const tw=label.points[1][0]-label.points[0][0],th=label.points[1][1]-label.points[0][1]
  const left=clamp(Math.round(center[0]-tw/2),-LIMIT,LIMIT-tw)
  const top=clamp(Math.round(center[1]-th/2),-LIMIT,LIMIT-th)
  return {...label,id:memberId(group),points:[[left,top],[left+tw,top+th]]}
}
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
    const routes=({1:['direct'],2:['horizontal','vertical'],3:['step','stepV'],48:['arc','reverse']})[j-i]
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
    const g=groupKey(l),nextInfo=g?routeInfo(next):null
    if(nextInfo){
      const center=edgeLabelCenter(nextInfo)
      for(const lbl of lines){
        if(!lbl.text||groupKey(lbl)!==g)continue
        const ownLbl=moved.get(lbl.id)
        if(ownLbl)Object.assign(ownLbl,centerTextAt(ownLbl,center,groupKey(ownLbl)),{id:ownLbl.id})
        else if(!copy){retired.push(lbl);add.push(centerTextAt(lbl,center,groupKey(next)))}
      }
    }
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
function boxIntersectsLine(box,line){
  if(!overlaps(strokeBounds(line),box,2))return false
  if(line.text)return true
  if(line.points.some(pt=>inside(box,pt,2)))return true
  const corners=[[box.left,box.top],[box.right,box.top],[box.right,box.bottom],[box.left,box.bottom]]
  if(ports(line).length&&corners.some(c=>polygonContains(line.points,c)))return true
  const ccw=(p,q,r)=>(r[1]-p[1])*(q[0]-p[0])>(q[1]-p[1])*(r[0]-p[0])
  const segHit=(a,b,c,d)=>ccw(a,c,d)!==ccw(b,c,d)&&ccw(a,b,c)!==ccw(a,b,d)
  const edges=[[corners[0],corners[1]],[corners[1],corners[2]],[corners[2],corners[3]],[corners[3],corners[0]]]
  for(let i=1;i<line.points.length;i++){
    const p=line.points[i-1],q=line.points[i]
    for(const [e0,e1] of edges)if(segHit(p,q,e0,e1))return true
  }
  return false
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
  if(paper===4){
    // Cornell notes stationery: subtle top header band, vertical cue-column divider & infinite ruled notes below.
    const topBar=(24-y)*zoom,headerY=(104-y)*zoom,cueX=(260-x)*zoom
    const grid=36*zoom,step=grid*Math.ceil(16/grid)
    c.save()
    c.lineWidth=1.2
    c.strokeStyle=dark?'#2e394b':'#d1ddec'
    c.beginPath()
    const firstRow=Math.max(headerY+step,headerY+Math.ceil(Math.max(0,-headerY)/step)*step)
    for(let j=firstRow;j<viewH;j+=step){c.moveTo(0,j);c.lineTo(viewW,j)}
    if(topBar>=0&&topBar<=viewH){c.moveTo(0,topBar);c.lineTo(viewW,topBar)}
    c.stroke()
    c.beginPath()
    c.lineWidth=1.6
    c.strokeStyle=dark?'#60a5fa55':'#3b82f650'
    if(headerY>=0&&headerY<=viewH){c.moveTo(0,headerY);c.lineTo(viewW,headerY)}
    c.stroke()
    if(cueX>=0&&cueX<=viewW){
      c.beginPath()
      c.lineWidth=1.6
      c.strokeStyle=dark?'#fb71854c':'#e11d4848'
      const cueTop=Math.max(0,headerY)
      if(cueTop<viewH){c.moveTo(cueX,cueTop);c.lineTo(cueX,viewH)}
      c.stroke()
    }
    c.restore()
    return
  }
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
const eraserHlKey='sketchleaf:eraser-hl-only'
const penStyleKey='sketchleaf:pen-style'
const darkPalette={'#233048':'#e6edf7','#2563eb':'#60a5fa','#dc4545':'#f87171','#05856c':'#34d399','#d97706':'#f59e0b','#64748b':'#94a3b8','#7c3aed':'#a78bfa'}
const noteBorders={'#fef3c7':'#d97706','#dbeafe':'#2563eb','#fee2e2':'#dc4545','#d1fae5':'#05856c','#ede9fe':'#7c3aed','#e2e8f0':'#64748b'}
const eraserHlOnly=plugin=>localInput(plugin,eraserHlKey)==='yes'
const penStyleName=plugin=>localInput(plugin,penStyleKey)==='ballpoint'?'ballpoint':'fountain'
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
const keyTools={p:'pen',h:'marker',v:'select',l:'lasso',e:'erase',t:'text',m:'math',r:'rect',o:'oval',d:'diamond',n:'note',a:'arrow',i:'line',c:'curve'}
function constrain(mode,[x,y],point){
  const dx=point[0]-x,dy=point[1]-y
  let u=dx,v=dy
  if(['rect','oval','diamond','note'].includes(mode)){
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
      const route=panel.selectedRoute()
      if(route){
        e.preventDefault();e.stopPropagation()
        panel.editText(edgeLabelCenter(route),route.line)
        return
      }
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
        if(texts[0].latex)panel.editMath(texts[0].points[0],texts[0])
        else panel.editText(texts[0].points[0])
        return
      }
    }
    if(mod){
      if(key==='g'&&panel.selection().length){
        e.preventDefault();e.stopPropagation()
        if(!e.repeat)panel.arrange(e.shiftKey?'ungroup':'group')
        return
      }
      if(key==='l'&&e.shiftKey&&panel.selection().length){
        e.preventDefault();e.stopPropagation()
        if(!e.repeat)panel.arrange('toggleLock')
        return
      }
      if(key==='0'){
        e.preventDefault();e.stopPropagation()
        const center={x:panel.viewW/2,y:panel.viewH/2}
        panel.zoomTo(1,center,center)
        panel.showToast?.('100%')
        return
      }
      if(key==='1'){
        e.preventDefault();e.stopPropagation()
        panel.fit()
        return
      }
      if(key==='='||key==='+'){
        e.preventDefault();e.stopPropagation()
        const center={x:panel.viewW/2,y:panel.viewH/2}
        panel.zoomTo(panel.zoom*1.25,center,center)
        return
      }
      if(key==='-'){
        e.preventDefault();e.stopPropagation()
        const center={x:panel.viewW/2,y:panel.viewH/2}
        panel.zoomTo(panel.zoom/1.25,center,center)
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
    else if(!mod&&!e.shiftKey&&['1','2','3','4'].includes(key)){
      const idx=Number(key)-1
      e.preventDefault();e.stopPropagation()
      if(!e.repeat){
        if(panel.prefs.mode==='select'&&panel.selection().length&&!panel.board.waiting){
          panel.arrange('ink'+idx)
          panel.draw()
        }else if(panel.prefs.mode==='marker'){
          panel.prefs.marker=idx
          panel.draw()
        }else{
          panel.prefs.ink=idx
          panel.draw()
        }
        panel.showToast?.((panel.prefs.mode==='marker'?[t('柠檬黄'),t('天蓝'),t('粉色'),t('薄荷绿')]:pens)[idx])
      }
      return
    }else if(Object.hasOwn(keyTools,key)){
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
    ['P · H · T · M','画笔 · 荧光笔 · 文字 · 公式','Pen · Marker · Text · Formula'],
    ['1 · 2 · 3 · 4','快速切换 4 种颜色（选中时改对象色）','Switch 4 ink colors (recolors selection)'],
    ['E','擦除','Erase'],
    ['V · L','框选 · 套索','Select · Lasso'],
    ['R · O · D · N','矩形 · 椭圆 · 菱形 · 便签','Rectangle · Oval · Diamond · Note'],
    ['I · A · C','直线 · 箭头 · 曲线','Line · Arrow · Curve'],
    ['F · Esc','适应全部 · 取消选择或完成','Fit all · Deselect or finish'],
    ['Enter','编辑选中图形、连线或文字标签','Edit label of selected shape, edge or text'],
    [tr('Shift + 点击 / 拖动','Shift + click / drag'),'多选 · 约束方向或比例','Toggle selection · Constrain drag'],
    [tr('⌘/Ctrl + 拖动','Cmd/Ctrl + drag'),'临时关闭智能吸附','Temporarily disable snapping'],
    [tr('⌥/Alt + 拖动','Alt + drag'),'拖动复制选区','Drag a duplicate'],
    ['← ↑ ↓ →','微调选区，加 Shift 移动 10 格','Nudge · Shift for 10 units'],
    ['⌘/Ctrl + A','全选画板内容','Select all on board'],
    ['⌘/Ctrl + Z','撤销，加 Shift 重做','Undo, add Shift to redo'],
    ['⌘/Ctrl + C / X / V','复制、剪切、粘贴画板对象','Copy, cut, paste board objects'],
    [tr('悬停端口拖到空白','Drag port to blank'),'自动创建相连子节点（Alt 仅画箭头）','Auto-create linked node (Alt for arrow only)'],
    ['⌘/Ctrl + D · Delete','复制选区 · 删除选区','Duplicate · Delete selection'],
    ['⇧⌘/Ctrl + L','锁定 / 解锁选区','Lock / unlock selection'],
    ['[ / ] · Shift + [ / ]','图层下移/上移 · 置底/置顶','Layer down/up · Back/front'],
    ['⌘/Ctrl + 0 / 1 / ±','100% · 适应全部 · 缩放','100% · Fit all · Zoom'],
    [tr('双击空白 / 右键','Double-click / Right-click'),'新建文字 · 打开上下文菜单','New text · Context menu'],
    [tr('从右往左框选','Drag right-to-left'),'接触即选中（绿框 Crossing）','Crossing select (green box)'],
    [tr('右键拖动 / 中键 / 空格','Right drag / Middle / Space'), '平移画布','Pan'],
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
      const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
      if(drag.rightClick&&e.type==='pointerup'&&moved<6&&panel.editing&&!panel.tablet){
        panel.lastRightMenuAt=Date.now()
        panel.showContextMenu?.(e.clientX,e.clientY)
      }else if(tap.max<2&&drag.pick&&e.type==='pointerup'&&moved<6){
        const hit=panel.hit(drag.pick,12)
        const now=Date.now()
        const hitRoute=hit&&routeInfo(hit)
        const isDbl=hit&&panel.lastTap?.id===hit.id&&now-panel.lastTap.at<380&&(hit.text||ports(hit).length===4||!!hitRoute)
        panel.lastTap=hit?{id:hit.id,at:now}:null
        if(isDbl){
          panel.lastTap=null
          panel.selected.clear()
          if(hit.latex)panel.editMath(hit.points[0],hit)
          else panel.editText(hitRoute?edgeLabelCenter(hitRoute):drag.pick.map(Math.round),hit.text?null:hit)
        }else if(panel.prefs.mode==='select'||panel.prefs.mode==='lasso'){
          panel.selected.clear()
          if(hit)panel.selected.add(hit.id)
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
      drag={id:e.pointerId,touch,at,pick,x:e.clientX,y:e.clientY,rightClick:mousePan&&e.button===2}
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
    if(panel.editing&&!panel.tablet){
      e.preventDefault();e.stopPropagation()
      if(!drag&&Date.now()-(panel.lastRightMenuAt||0)>300)panel.showContextMenu?.(e.clientX,e.clientY)
    }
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
// Local LaTeX rendering and external handwriting recognition.
const mathSymbols={
  alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ε',varepsilon:'ε',zeta:'ζ',eta:'η',theta:'θ',iota:'ι',
  kappa:'κ',lambda:'λ',mu:'μ',nu:'ν',xi:'ξ',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',upsilon:'υ',phi:'φ',varphi:'φ',
  chi:'χ',psi:'ψ',omega:'ω',Gamma:'Γ',Delta:'Δ',Theta:'Θ',Lambda:'Λ',Xi:'Ξ',Pi:'Π',Sigma:'Σ',Phi:'Φ',Psi:'Ψ',Omega:'Ω',
  le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',neq:'≠',approx:'≈',equiv:'≡',sim:'∼',pm:'±',mp:'∓',times:'×',cdot:'·',div:'÷',
  infty:'∞',to:'→',rightarrow:'→',leftarrow:'←',Rightarrow:'⇒',Leftarrow:'⇐',leftrightarrow:'↔',Leftrightarrow:'⇔',
  in:'∈',notin:'∉',subset:'⊂',subseteq:'⊆',supset:'⊃',cup:'∪',cap:'∩',forall:'∀',exists:'∃',partial:'∂',nabla:'∇',
  ldots:'…',cdots:'⋯',dots:'…',circ:'∘',deg:'°',angle:'∠',perp:'⊥',parallel:'∥',propto:'∝',neg:'¬',land:'∧',lor:'∨',
  langle:'⟨',rangle:'⟩',lfloor:'⌊',rfloor:'⌋',lceil:'⌈',rceil:'⌉',lbrace:'{',rbrace:'}',vert:'|',Vert:'‖',mid:'|',backslash:'\\'
}
const mathBbold={R:'ℝ',Z:'ℤ',N:'ℕ',Q:'ℚ',C:'ℂ',P:'ℙ',E:'𝔼'}
const mathFuncs=new Set(['log','ln','lg','sin','cos','tan','cot','sec','csc','lim','max','min','arg','det','gcd','exp','mod','bmod','Pr'])
const mathBigOps={sum:'∑',prod:'∏',int:'∫',oint:'∮',bigcup:'⋃',bigcap:'⋂'}
const mathImgCache=new Map()
let mathJaxRequested=false

function ensureMathJax(onReady){
  if(window.MathJax?.tex2svg)return true
  if(mathJaxRequested)return false
  mathJaxRequested=true
  try{
    const loader=require('obsidian').loadMathJax
    if(typeof loader==='function')Promise.resolve(loader()).then(()=>{if(window.MathJax?.tex2svg)onReady?.()}).catch(()=>{})
  }catch{ /* Native math layout renderer handles environments without MathJax. */ }
  return false
}

function prepareMathJaxTex(src){
  const s=src.trim()
  if(!s)return s
  let depth=0,env=0,hasBreak=false,out=''
  for(let i=0;i<s.length;i++){
    if(s.startsWith('\\begin{',i)){env++;out+='\\begin{';i+=6;continue}
    if(s.startsWith('\\end{',i)){env=Math.max(0,env-1);out+='\\end{';i+=4;continue}
    if(s[i]==='\\'&&s[i+1]==='\\'){
      if(!depth&&!env)hasBreak=true
      out+='\\\\';i++;continue
    }
    if(s[i]==='\\'&&i+1<s.length){out+=s[i]+s[i+1];i++;continue}
    if(s[i]==='{')depth++
    else if(s[i]==='}')depth=Math.max(0,depth-1)
    if(s[i]==='\n'&&!depth&&!env){
      const prev=out.trimEnd(),rest=s.slice(i+1).trimStart()
      if(prev&&rest&&!prev.endsWith('\\\\')&&!rest.startsWith('\\\\')){
        hasBreak=true;out+=' \\\\ ';continue
      }
    }
    out+=s[i]
  }
  return hasBreak?'\\begin{gathered}'+out+'\\end{gathered}':s
}

function getMathImage(latex,color,size,onLoad){
  if(!window.MathJax?.tex2svg)return null
  const key=latex+'|'+color+'|'+size
  const cached=mathImgCache.get(key)
  if(cached)return cached.ready?cached:null
  try{
    const node=window.MathJax.tex2svg(prepareMathJaxTex(latex),{display:true})
    const svg=node?.querySelector?.('svg')
    if(!svg)return null
    const clone=svg.cloneNode(true)
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg')
    clone.setAttribute('xmlns:xlink','http://www.w3.org/1999/xlink')
    // Inline referenced glyph paths from MathJax's global SVG font cache so standalone data:image/svg+xml renders braces & symbols reliably.
    const cacheDefs=currentDoc().querySelector('#MJX-SVG-global-cache defs')||window.document?.querySelector?.('#MJX-SVG-global-cache defs')
    if(cacheDefs){
      const uses=clone.querySelectorAll('use')
      if(uses.length){
        let defs=clone.querySelector('defs')
        if(!defs){defs=clone.ownerDocument.createElementNS('http://www.w3.org/2000/svg','defs');clone.prepend(defs)}
        const seen=new Set(Array.from(defs.querySelectorAll('[id]'),el=>el.id))
        for(const u of uses){
          const ref=u.getAttribute('xlink:href')||u.getAttribute('href')||''
          if(!ref.startsWith('#'))continue
          const id=ref.slice(1)
          if(seen.has(id))continue
          const glyph=cacheDefs.querySelector('[id="'+CSS.escape(id)+'"]')
          if(glyph){defs.appendChild(glyph.cloneNode(true));seen.add(id)}
        }
      }
    }
    const vb=(clone.getAttribute('viewBox')||'').trim().split(/\s+/).map(Number)
    if(vb.length!==4||!vb[2]||!vb[3])return null
    const pxPerEx=size*0.52
    const wAttr=parseFloat(clone.getAttribute('width'))||vb[2]/500
    const hAttr=parseFloat(clone.getAttribute('height'))||vb[3]/500
    const w=Math.max(16,Math.round(wAttr*pxPerEx)),h=Math.max(18,Math.round(hAttr*pxPerEx))
    clone.setAttribute('width',String(w))
    clone.setAttribute('height',String(h))
    clone.style.color=color
    const xml=new XMLSerializer().serializeToString(clone).replaceAll('currentColor',color)
    const entry={img:new Image(),w,h,ready:false}
    entry.img.onload=()=>{entry.ready=true;onLoad?.()}
    entry.img.onerror=()=>{entry.failed=true}
    entry.img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
    if(mathImgCache.size>256)mathImgCache.delete(mathImgCache.keys().next().value)
    mathImgCache.set(key,entry)
    return entry.ready?entry:null
  }catch{return null}
}

// Parse a LaTeX expression into a lightweight AST with exact [start, end) source offsets for surgical partial replacement.
function parseLatexAst(src){
  let i=0
  const n=src.length
  const skipWs=()=>{while(i<n&&/\s/.test(src[i]))i++}
  const readDelim=()=>{
    skipWs()
    if(i>=n)return ''
    if(src[i]==='\\'){
      if(i+1<n&&!/[a-zA-Z]/.test(src[i+1])){const ch=src[i+1];i+=2;return ch}
      const start=i;i++
      let cmd='';while(i<n&&/[a-zA-Z]/.test(src[i]))cmd+=src[i++]
      if(cmd==='lbrace')return '{'
      if(cmd==='rbrace')return '}'
      if(cmd==='vert')return '|'
      if(cmd==='Vert')return '‖'
      if(cmd==='langle')return '⟨'
      if(cmd==='rangle')return '⟩'
      if(cmd==='lfloor')return '⌊'
      if(cmd==='rfloor')return '⌋'
      if(cmd==='lceil')return '⌈'
      if(cmd==='rceil')return '⌉'
      i=start;return ''
    }
    return src[i++]
  }
  const readBraceText=()=>{
    skipWs()
    if(src[i]!=='{')return ''
    i++
    let out='',depth=1
    while(i<n&&depth>0){
      if(src[i]==='{')depth++
      else if(src[i]==='}'){depth--;if(!depth){i++;break}}
      out+=src[i++]
    }
    return out.trim()
  }
  const readGroup=()=>{
    skipWs()
    const s=i
    if(i>=n)return {type:'row',items:[],start:s,end:s}
    if(src[i]==='{'){
      i++
      const innerStart=i
      const row=readRow('}')
      const innerEnd=i
      if(src[i]==='}')i++
      return {...row,start:innerStart,end:innerEnd,outerStart:s,outerEnd:i}
    }
    return readAtom()
  }
  const readAtom=()=>{
    skipWs()
    const start=i
    if(i>=n)return null
    const ch=src[i]
    if(ch==='{')return readGroup()
    if(ch==='\\'){
      i++
      if(i<n&&!/[a-zA-Z]/.test(src[i])){
        const sym=src[i++]
        if(sym==='\\')return {type:'br',start,end:i}
        if(sym===','||sym===';'||sym===':'||sym===' ')return {type:'space',em:.25,start,end:i}
        if(sym==='!')return {type:'space',em:-.1,start,end:i}
        return {type:'op',text:sym,start,end:i}
      }
      let cmd=''
      while(i<n&&/[a-zA-Z]/.test(src[i]))cmd+=src[i++]
      if(cmd==='begin'){
        const env=readBraceText()
        if(env==='array'){skipWs();if(src[i]==='{')readBraceText()}
        const rows=[],curRow=[],curCell=[]
        const flushCell=()=>{
          const s0=curCell[0]?.start??i,e0=curCell.at(-1)?.end??i
          curRow.push({type:'row',items:curCell.splice(0),start:s0,end:e0})
        }
        const flushRow=()=>{flushCell();rows.push(curRow.splice(0))}
        while(i<n){
          skipWs()
          if(src.startsWith('\\end',i)&&!/[a-zA-Z]/.test(src[i+4]||'')){
            i+=4;readBraceText();break
          }
          if(src[i]==='&'){i++;flushCell();continue}
          if(src[i]==='\\'&&src[i+1]==='\\'){
            i+=2;skipWs()
            if(src[i]==='['){while(i<n&&src[i]!==']')i++;if(src[i]===']')i++}
            flushRow();continue
          }
          const atom=readAtom()
          if(!atom)break
          let sup=null,sub=null
          for(let k=0;k<2;k++){
            skipWs()
            if(src[i]==='^'&&!sup){i++;sup=readGroup()}
            else if(src[i]==='_'&&!sub){i++;sub=readGroup()}
            else break
          }
          const end=Math.max(atom.end,sup?.outerEnd??sup?.end??0,sub?.outerEnd??sub?.end??0)
          curCell.push(sup||sub?{type:'script',base:atom,sup,sub,start:atom.start,end}:atom)
        }
        if(curCell.length||curRow.length)flushRow()
        return {type:'matrix',env,rows,start,end:i}
      }
      if(cmd==='frac'||cmd==='dfrac'||cmd==='tfrac'){
        const num=readGroup(),den=readGroup()
        return {type:'frac',num,den,start,end:i}
      }
      if(cmd==='sqrt'){
        skipWs()
        let root=null
        if(src[i]==='['){i++;root=readRow(']');if(src[i]===']')i++}
        return {type:'sqrt',root,body:readGroup(),start,end:i}
      }
      if(cmd==='underbrace'||cmd==='overbrace'){
        const body=readGroup()
        skipWs()
        let note=null
        if(cmd==='underbrace'&&src[i]==='_'){i++;note=readGroup()}
        else if(cmd==='overbrace'&&src[i]==='^'){i++;note=readGroup()}
        return {type:'brace',dir:cmd==='underbrace'?'under':'over',body,note,start,end:i}
      }
      if(cmd==='left'){
        const left=readDelim()
        const body=readRow('right')
        const right=src.startsWith('\\right',i)?(i+=6,readDelim()):''
        return {type:'delim',left:left==='.'?'':left,right:right==='.'?'':right,body,start,end:i}
      }
      if(cmd==='right'){
        const d=readDelim()
        return !d||d==='.'?null:{type:'op',text:d,start,end:i}
      }
      if(cmd==='mathbb'){
        const g=readGroup()
        const mapNode=nd=>{
          if(!nd)return nd
          if(nd.type==='row')return {...nd,items:nd.items.map(mapNode)}
          if(nd.text&&Object.hasOwn(mathBbold,nd.text))return {...nd,type:'op',text:mathBbold[nd.text]}
          return nd
        }
        return {...mapNode(g),start,end:i}
      }
      if(cmd==='text'||cmd==='mathrm'||cmd==='mathbf'||cmd==='operatorname'||cmd==='mathcal'){
        const g=readGroup()
        return {type:'upright',body:g,start,end:i}
      }
      if(cmd==='newline')return {type:'br',start,end:i}
      if(cmd==='quad'||cmd==='qquad')return {type:'space',em:cmd==='qquad'?1.2:.6,start,end:i}
      if(Object.hasOwn(mathBigOps,cmd))return {type:'bigop',text:mathBigOps[cmd],start,end:i}
      if(mathFuncs.has(cmd))return {type:'func',text:cmd==='bmod'?'mod':cmd,start,end:i}
      if(Object.hasOwn(mathSymbols,cmd))return {type:'op',text:mathSymbols[cmd],start,end:i}
      return {type:'func',text:cmd,start,end:i}
    }
    i++
    if(/[0-9]/.test(ch)){
      let s=ch
      while(i<n&&/[0-9.]/.test(src[i]))s+=src[i++]
      return {type:'num',text:s,start,end:i}
    }
    if(/[a-zA-Z]/.test(ch))return {type:'var',text:ch,start,end:i}
    if('+-=<>*/(),[]|!:;{}'.includes(ch))return {type:'op',text:ch==='-'?'−':ch,start,end:i}
    return {type:'op',text:ch,start,end:i}
  }
  const readRow=(stop='')=>{
    const items=[],rowStart=i
    while(i<n){
      let sawNl=false
      while(i<n&&/\s/.test(src[i])){if(src[i]==='\n')sawNl=true;i++}
      if(i>=n)break
      if(stop==='right'&&src.startsWith('\\right',i)&&!/[a-zA-Z]/.test(src[i+6]||''))break
      if(stop&&stop!=='right'&&src[i]===stop)break
      if(!stop&&sawNl&&items.length&&items.at(-1).type!=='br'&&!(src[i]==='\\'&&src[i+1]==='\\')){
        items.push({type:'br',start:i-1,end:i})
      }
      const atom=readAtom()
      if(!atom)continue
      let sup=null,sub=null
      for(let k=0;k<2;k++){
        skipWs()
        if(src[i]==='^'&&!sup){i++;sup=readGroup()}
        else if(src[i]==='_'&&!sub){i++;sub=readGroup()}
        else break
      }
      const end=Math.max(atom.end,sup?.outerEnd??sup?.end??0,sub?.outerEnd??sub?.end??0)
      items.push(sup||sub?{type:'script',base:atom,sup,sub,start:atom.start,end}:atom)
    }
    if(!stop&&items.some(it=>it.type==='br')){
      const lines=[]
      let cur=[]
      const flush=()=>{
        if(!cur.length)return
        lines.push({type:'row',items:cur,start:cur[0].start,end:cur.at(-1).end})
        cur=[]
      }
      for(const it of items){if(it.type==='br')flush();else cur.push(it)}
      flush()
      if(lines.length>1)return {type:'stack',lines,start:lines[0].start,end:lines.at(-1).end}
      if(lines.length===1)return lines[0]
    }
    return {type:'row',items,start:items[0]?.start??rowStart,end:items.at(-1)?.end??i}
  }
  return readRow()
}

function latexToPlain(latex){
  const supMap={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','n':'ⁿ','i':'ⁱ'}
  const subMap={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋','i':'ᵢ','j':'ⱼ','n':'ₙ','k':'ₖ'}
  const flat=node=>{
    if(!node)return ''
    if(node.type==='stack')return node.lines.map(flat).join('; ')
    if(node.type==='row')return node.items.map(flat).join('')
    if(node.type==='br')return '; '
    if(node.type==='space')return ' '
    if(node.type==='upright')return flat(node.body)
    if(node.type==='delim')return (node.left||'')+flat(node.body)+(node.right||'')
    if(node.type==='brace')return flat(node.body)+(node.note?' ('+flat(node.note)+')':'')
    if(node.type==='matrix')return '{'+node.rows.map(r=>r.map(flat).join(', ')).join('; ')+'}'
    if(node.type==='frac')return '('+flat(node.num)+')/('+flat(node.den)+')'
    if(node.type==='sqrt')return '√('+flat(node.body)+')'
    if(node.type==='script'){
      const b=flat(node.base)
      const s=node.sub?flat(node.sub):'',p=node.sup?flat(node.sup):''
      const subStr=s?([...s].every(c=>subMap[c])?[...s].map(c=>subMap[c]).join(''):'_('+s+')'):''
      const supStr=p?([...p].every(c=>supMap[c])?[...p].map(c=>supMap[c]).join(''):'^('+p+')'):''
      return b+subStr+supStr
    }
    if(node.type==='op'&&'+=−<>≤≥≠≈→⇒'.includes(node.text))return ' '+node.text+' '
    return node.text||''
  }
  const text=flat(parseLatexAst(latex)).replace(/\s+/g,' ').trim()
  return (text||latex).slice(0,2000)
}

function drawStretchyDelim(c,ch,x,topY,h,w){
  if(!ch)return
  c.save()
  c.lineWidth=Math.max(1.5,Math.min(2.4,w*.18))
  c.lineCap='round';c.lineJoin='round'
  const botY=topY+h,midY=topY+h/2
  if(ch==='{'||ch==='}'){
    const left=ch==='{'
    const tip=left?x+w*.12:x+w*.88
    const spine=x+w*.54
    const end=left?x+w*.9:x+w*.1
    const r=Math.min(w*.45,h*.16)
    c.beginPath()
    c.moveTo(end,topY+1)
    c.quadraticCurveTo(spine,topY+1,spine,topY+r)
    c.lineTo(spine,midY-r)
    c.quadraticCurveTo(spine,midY,tip,midY)
    c.quadraticCurveTo(spine,midY,spine,midY+r)
    c.lineTo(spine,botY-r)
    c.quadraticCurveTo(spine,botY-1,end,botY-1)
    c.stroke()
  }else if(ch==='('||ch===')'){
    const left=ch==='('
    const edge=left?x+w*.85:x+w*.15,ctrl=left?x+w*.05:x+w*.95
    c.beginPath();c.moveTo(edge,topY+1);c.quadraticCurveTo(ctrl,midY,edge,botY-1);c.stroke()
  }else if(ch==='['||ch===']'){
    const left=ch==='['
    const edge=left?x+w*.85:x+w*.15,spine=left?x+w*.25:x+w*.75
    c.beginPath();c.moveTo(edge,topY+1);c.lineTo(spine,topY+1);c.lineTo(spine,botY-1);c.lineTo(edge,botY-1);c.stroke()
  }else if(ch==='|'||ch==='‖'){
    const cx=x+w/2
    c.beginPath()
    if(ch==='‖'){c.moveTo(cx-2,topY+1);c.lineTo(cx-2,botY-1);c.moveTo(cx+2,topY+1);c.lineTo(cx+2,botY-1)}
    else{c.moveTo(cx,topY+1);c.lineTo(cx,botY-1)}
    c.stroke()
  }else{
    c.font=Math.max(12,Math.round(h*.85))+'px Georgia, serif'
    c.textBaseline='middle';c.fillText(ch,x,midY)
  }
  c.restore()
}

function drawHorizBrace(c,dir,x,y,w,bh){
  c.save()
  c.lineWidth=Math.max(1.4,bh*.18);c.lineCap='round';c.lineJoin='round'
  const midX=x+w/2,under=dir==='under'
  const edgeY=under?y:y+bh,midY=under?y+bh*.5:y+bh*.5,tipY=under?y+bh:y
  const r=Math.min(bh*.55,w*.18)
  c.beginPath()
  c.moveTo(x+1,edgeY)
  c.quadraticCurveTo(x+1,midY,x+r,midY)
  c.lineTo(midX-r,midY)
  c.quadraticCurveTo(midX,midY,midX,tipY)
  c.quadraticCurveTo(midX,midY,midX+r,midY)
  c.lineTo(x+w-r,midY)
  c.quadraticCurveTo(x+w-1,midY,x+w-1,edgeY)
  c.stroke()
  c.restore()
}

function layoutMathNode(c,node,size,upright=false,hits=null,depth=0,dry=false){
  const font=(style,sz)=>(style?style+' ':'')+Math.max(10,Math.round(sz))+'px Georgia, "Times New Roman", serif'
  const wrap=res=>{
    if(!hits||!node||node.start===undefined||node.end===undefined||node.end<=node.start)return res
    const origDraw=res.draw
    return {...res,draw:(x,baseY)=>{
      hits.push({start:node.start,end:node.end,type:node.type,depth,x,y:baseY-res.ascent,w:res.w,h:res.h})
      origDraw(x,baseY)
    }}
  }
  if(!node)return {w:0,h:size,ascent:size*.75,draw(){}}
  if(node.type==='br')return {w:size*.35,h:size,ascent:size*.75,draw(){}}
  if(node.type==='space')return {w:Math.max(0,size*node.em),h:size,ascent:size*.75,draw(){}}
  if(node.type==='upright')return wrap(layoutMathNode(c,node.body,size,true,hits,depth+1,dry))
  if(node.type==='stack'){
    const laid=node.lines.map(ln=>layoutMathNode(c,ln,size,upright,hits,depth+1,dry))
    const gap=Math.max(8,size*.34)
    const w=Math.max(1,...laid.map(l=>l.w))
    const h=laid.reduce((s,l)=>s+l.h,0)+Math.max(0,laid.length-1)*gap
    const ascent=laid[0]?.ascent??size*.75
    return wrap({w,h,ascent,draw:(x,baseY)=>{
      let cy=baseY-ascent
      for(const l of laid){
        l.draw(x+(w-l.w)/2,cy+l.ascent)
        cy+=l.h+gap
      }
    }})
  }
  if(node.type==='delim'){
    const inner=layoutMathNode(c,node.body,size,upright,hits,depth+1,dry)
    const dh=Math.max(size*1.1,inner.h+4)
    const lw=node.left?Math.max(size*.42,Math.min(size*.72,dh*.22)):0
    const rw=node.right?Math.max(size*.42,Math.min(size*.72,dh*.22)):0
    const pad=size*.08
    const w=lw+(lw?pad:0)+inner.w+(rw?pad:0)+rw
    const ascent=inner.ascent+2,descent=(inner.h-inner.ascent)+2
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const topY=baseY-ascent
      if(!dry&&node.left)drawStretchyDelim(c,node.left,x,topY,ascent+descent,lw)
      inner.draw(x+lw+(lw?pad:0),baseY)
      if(!dry&&node.right)drawStretchyDelim(c,node.right,x+lw+(lw?pad:0)+inner.w+pad,topY,ascent+descent,rw)
    }})
  }
  if(node.type==='brace'){
    const body=layoutMathNode(c,node.body,size,upright,hits,depth+1,dry)
    const note=node.note?layoutMathNode(c,node.note,Math.max(11,size*.68),upright,hits,depth+1,dry):null
    const bh=Math.max(8,size*.26),gap=3
    const w=Math.max(body.w,note?.w||0)
    const extra=bh+gap+(note?note.h+gap:0)
    const ascent=body.ascent+(node.dir==='over'?extra:0)
    const descent=(body.h-body.ascent)+(node.dir==='under'?extra:0)
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      body.draw(x+(w-body.w)/2,baseY)
      if(node.dir==='under'){
        const by=baseY+(body.h-body.ascent)+gap
        if(!dry)drawHorizBrace(c,'under',x+(w-body.w)/2,by,body.w,bh)
        if(note)note.draw(x+(w-note.w)/2,by+bh+gap+note.ascent)
      }else{
        const by=baseY-body.ascent-gap-bh
        if(!dry)drawHorizBrace(c,'over',x+(w-body.w)/2,by,body.w,bh)
        if(note)note.draw(x+(w-note.w)/2,by-gap-(note.h-note.ascent))
      }
    }})
  }
  if(node.type==='matrix'){
    const env=node.env
    const delims=env==='cases'?['{','']:env==='rcases'?['','}']:env==='pmatrix'?['(',')']:env==='bmatrix'?['[',']']:env==='Bmatrix'?['{','}']:env==='vmatrix'?['|','|']:env==='Vmatrix'?['‖','‖']:['','']
    const cellSz=node.rows.length>1?Math.max(12,size*.88):size
    const grid=node.rows.map(r=>r.map(cell=>layoutMathNode(c,cell,cellSz,upright,hits,depth+1,dry)))
    const cols=Math.max(1,...grid.map(r=>r.length))
    const colW=Array(cols).fill(0)
    for(const r of grid)r.forEach((cell,ci)=>{colW[ci]=Math.max(colW[ci],cell.w)})
    const colGap=size*.55,rowGap=Math.max(6,size*.28)
    const rowAsc=grid.map(r=>Math.max(cellSz*.74,...r.map(cell=>cell.ascent)))
    const rowDesc=grid.map(r=>Math.max(cellSz*.26,...r.map(cell=>cell.h-cell.ascent)))
    const rowH=grid.map((_,ri)=>Math.max(cellSz,rowAsc[ri]+rowDesc[ri]))
    const innerW=colW.reduce((a,b)=>a+b,0)+Math.max(0,cols-1)*colGap
    const innerH=rowH.reduce((a,b)=>a+b,0)+Math.max(0,grid.length-1)*rowGap
    const lw=delims[0]?Math.max(size*.48,Math.min(size*.85,innerH*.22)):0
    const rw=delims[1]?Math.max(size*.48,Math.min(size*.85,innerH*.22)):0
    const pad=size*.12
    const w=lw+(lw?pad:0)+innerW+(rw?pad:0)+rw
    const midOff=size*.32
    const ascent=innerH/2+midOff,descent=Math.max(0,innerH/2-midOff)
    const leftAlign=env==='cases'||env==='aligned'||env==='align'||env==='align*'
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const topY=baseY-ascent
      if(!dry&&delims[0])drawStretchyDelim(c,delims[0],x,topY,innerH,lw)
      let cy=topY
      grid.forEach((r,ri)=>{
        let cx=x+lw+(lw?pad:0)
        r.forEach((cell,ci)=>{
          const ox=leftAlign?0:(colW[ci]-cell.w)/2
          cell.draw(cx+ox,cy+rowAsc[ri])
          cx+=colW[ci]+colGap
        })
        cy+=rowH[ri]+rowGap
      })
      if(!dry&&delims[1])drawStretchyDelim(c,delims[1],x+lw+(lw?pad:0)+innerW+pad,topY,innerH,rw)
    }})
  }
  if(node.type==='row'){
    const kids=node.items.map(it=>layoutMathNode(c,it,size,upright,hits,depth+1,dry))
    let w=0,ascent=size*.72,descent=size*.28
    const xs=[]
    for(let idx=0;idx<kids.length;idx++){
      const cur=node.items[idx],prev=idx?node.items[idx-1]:null
      const binOp=cur.type==='op'&&'+−=<>≤≥≠≈≡→⇒⇔∈∉⊂⊆∪∩×'.includes(cur.text)
      const prevBin=prev?.type==='op'&&'+−=<>≤≥≠≈≡→⇒⇔∈∉⊂⊆∪∩×'.includes(prev.text)
      if(idx&&(binOp||prevBin||prev?.type==='func'))w+=size*.18
      xs.push(w)
      w+=kids[idx].w
      ascent=Math.max(ascent,kids[idx].ascent)
      descent=Math.max(descent,kids[idx].h-kids[idx].ascent)
    }
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      kids.forEach((k,idx)=>k.draw(x+xs[idx],baseY))
    }})
  }
  if(node.type==='frac'){
    const subSz=Math.max(12,size*.82)
    const num=layoutMathNode(c,node.num,subSz,upright,hits,depth+1,dry)
    const den=layoutMathNode(c,node.den,subSz,upright,hits,depth+1,dry)
    const pad=Math.max(4,size*.16),gap=Math.max(3,size*.12)
    const w=Math.max(num.w,den.w)+pad*2
    const midOff=size*.32
    const ascent=midOff+gap+num.h,descent=Math.max(0,gap+den.h-midOff)
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const barY=baseY-midOff
      num.draw(x+(w-num.w)/2,barY-gap-(num.h-num.ascent))
      if(!dry){c.save();c.lineWidth=Math.max(1.3,size*.055);c.beginPath();c.moveTo(x+2,barY);c.lineTo(x+w-2,barY);c.stroke();c.restore()}
      den.draw(x+(w-den.w)/2,barY+gap+den.ascent)
    }})
  }
  if(node.type==='sqrt'){
    const body=layoutMathNode(c,node.body,size,upright,hits,depth+1,dry)
    const hookW=size*.55,topPad=Math.max(4,size*.16),rightPad=size*.12
    const w=hookW+body.w+rightPad
    const ascent=body.ascent+topPad,descent=body.h-body.ascent
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const topY=baseY-ascent+Math.max(1.5,size*.06),botY=baseY+descent*.6
      if(!dry){
        c.save();c.lineWidth=Math.max(1.4,size*.055);c.lineCap=c.lineJoin='round'
        c.beginPath()
        c.moveTo(x+1,baseY-size*.22)
        c.lineTo(x+hookW*.28,baseY-size*.28)
        c.lineTo(x+hookW*.55,botY)
        c.lineTo(x+hookW,topY)
        c.lineTo(x+w-1,topY)
        c.stroke();c.restore()
      }
      body.draw(x+hookW,baseY)
    }})
  }
  if(node.type==='script'){
    const base=layoutMathNode(c,node.base,size,upright,hits,depth+1,dry)
    const scriptSz=Math.max(11,size*.64)
    const sup=node.sup?layoutMathNode(c,node.sup,scriptSz,upright,hits,depth+1,dry):null
    const sub=node.sub?layoutMathNode(c,node.sub,scriptSz,upright,hits,depth+1,dry):null
    if(node.base.type==='bigop'){
      const w=Math.max(base.w,sup?.w||0,sub?.w||0)+size*.1
      const gap=size*.08
      const ascent=base.ascent+(sup?sup.h+gap:0)
      const descent=(base.h-base.ascent)+(sub?sub.h+gap:0)
      return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
        base.draw(x+(w-base.w)/2,baseY)
        if(sup)sup.draw(x+(w-sup.w)/2,baseY-base.ascent-gap-(sup.h-sup.ascent))
        if(sub)sub.draw(x+(w-sub.w)/2,baseY+(base.h-base.ascent)+gap+sub.ascent)
      }})
    }
    const supShift=size*.46,subShift=size*.26
    const w=base.w+Math.max(sup?.w||0,sub?.w||0)+size*.04
    const ascent=Math.max(base.ascent,sup?supShift+sup.ascent:0)
    const descent=Math.max(base.h-base.ascent,sub?subShift+(sub.h-sub.ascent):0)
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      base.draw(x,baseY)
      if(sup)sup.draw(x+base.w+size*.03,baseY-supShift)
      if(sub)sub.draw(x+base.w+size*.02,baseY+subShift)
    }})
  }
  const sz=node.type==='bigop'?size*1.38:size
  const style=!upright&&node.type==='var'?'italic':''
  const f=font(style,sz)
  c.save();c.font=f
  const w=c.measureText(node.text).width
  c.restore()
  const ascent=sz*(node.type==='bigop'?.78:.74),descent=sz*.26
  return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
    if(!dry){c.save();c.font=f;c.textBaseline='alphabetic';c.fillText(node.text,x,baseY);c.restore()}
  }})
}

// Compute AST hit regions mapped into preview canvas coordinates (dry-run: never paints onto c) & select the cleanest valid LaTeX range covering a lasso/box.
function collectMathHits(c,latex,size,destX,destY,destW,destH){
  const hits=[]
  const lay=layoutMathNode(c,parseLatexAst(latex),size,false,hits,0,true)
  lay.draw(0,lay.ascent)
  const sx=lay.w>0?destW/lay.w:1,sy=lay.h>0?destH/lay.h:1
  return hits.map(h=>({...h,x:destX+h.x*sx,y:destY+h.y*sy,w:Math.max(8,h.w*sx),h:Math.max(10,h.h*sy)}))
}
function pickMathPatchRange(latex,hits,selBox){
  if(!hits?.length||!selBox)return null
  const isDrag=(selBox.right-selBox.left)>10||(selBox.bottom-selBox.top)>10
  const pad=isDrag?1:4
  const overlapsBox=h=>h.x<=selBox.right+pad&&h.x+h.w>=selBox.left-pad&&h.y<=selBox.bottom+pad&&h.y+h.h>=selBox.top-pad
  const stronglyInside=h=>{
    const cx=h.x+h.w/2,cy=h.y+h.h/2
    if(cx>=selBox.left&&cx<=selBox.right&&cy>=selBox.top&&cy<=selBox.bottom)return true
    const ix=Math.max(0,Math.min(h.x+h.w,selBox.right)-Math.max(h.x,selBox.left))
    const iy=Math.max(0,Math.min(h.y+h.h,selBox.bottom)-Math.max(h.y,selBox.top))
    return (ix*iy)/Math.max(1,h.w*h.h)>=0.45
  }
  const insideHits=hits.filter(h=>h.type!=='row'&&h.type!=='stack'&&(isDrag?stronglyInside(h):overlapsBox(h)))
  const fallbackHits=insideHits.length?insideHits:hits.filter(h=>h.type!=='row'&&h.type!=='stack'&&overlapsBox(h))
  if(!fallbackHits.length)return null
  // Prefer leaf/deepest tokens overlapped by the user's circle, then snap to a syntactically balanced AST span.
  const leafTypes=new Set(['num','var','op','func','bigop'])
  let chosen=fallbackHits.filter(h=>leafTypes.has(h.type))
  if(!chosen.length)chosen=fallbackHits
  let s=Math.min(...chosen.map(h=>h.start)),e=Math.max(...chosen.map(h=>h.end))
  // Expand to the tightest balanced AST node if [s,e) cuts across a command/group boundary.
  const balanced=str=>{
    let depth=0
    for(let k=0;k<str.length;k++){
      if(str[k]==='\\'&&k+1<str.length){k++;continue}
      if(str[k]==='{')depth++
      else if(str[k]==='}'){depth--;if(depth<0)return false}
    }
    return depth===0
  }
  const slice=latex.slice(s,e)
  const leftCount=(slice.match(/\\left\b/g)||[]).length,rightCount=(slice.match(/\\right\b/g)||[]).length
  const beginCount=(slice.match(/\\begin\b/g)||[]).length,endCount=(slice.match(/\\end\b/g)||[]).length
  if(!balanced(slice)||leftCount!==rightCount||beginCount!==endCount){
    const enclosing=hits.filter(h=>h.start<=s&&h.end>=e).sort((a,b)=>(a.end-a.start)-(b.end-b.start))
    if(enclosing.length){s=enclosing[0].start;e=enclosing[0].end}
  }
  // Compute visual highlight box for [s, e).
  const vis=hits.filter(h=>h.start>=s&&h.end<=e)
  const bx=vis.length?Math.min(...vis.map(h=>h.x)):selBox.left
  const by=vis.length?Math.min(...vis.map(h=>h.y)):selBox.top
  const br=vis.length?Math.max(...vis.map(h=>h.x+h.w)):selBox.right
  const bb=vis.length?Math.max(...vis.map(h=>h.y+h.h)):selBox.bottom
  return {start:s,end:e,box:{x:bx,y:by,w:Math.max(12,br-bx),h:Math.max(14,bb-by)}}
}
function spliceMathLatex(full,range,replacement){
  const pre=full.slice(0,range.start),post=full.slice(range.end)
  const rep=replacement.trim()
  const needBefore=/\\[a-zA-Z]+$/.test(pre)&&/^[a-zA-Z]/.test(rep)?' ':''
  const needAfter=/\\[a-zA-Z]+$/.test(rep)&&/^[a-zA-Z]/.test(post)?' ':''
  return (pre+needBefore+rep+needAfter+post).trim()
}
function deleteMathRange(full,range){
  let pre=full.slice(0,range.start),post=full.slice(range.end)
  // Remove now-empty superscript/subscript wrappers like x^{2} -> x or x^2 -> x.
  if(/(\^|_)\s*\{\s*$/.test(pre)&&/^\s*\}/.test(post)){
    pre=pre.replace(/(\^|_)\s*\{\s*$/,'')
    post=post.replace(/^\s*\}/,'')
  }else if(/(\^|_)\s*$/.test(pre)&&!/^\s*\{/.test(post)){
    pre=pre.replace(/(\^|_)\s*$/,'')
  }
  const needSpace=/\\[a-zA-Z]+$/.test(pre)&&/^[a-zA-Z]/.test(post)?' ':''
  return (pre+needSpace+post)
    .replace(/[ \t]{2,}/g,' ')
    .replace(/^\s*\\\\\s*|\s*\\\\\s*$/g,'')
    .replace(/\\\\\s*\\\\/g,'\\\\')
    .trim()
}
function insertMathRange(full,range,pos,insertion){
  const idx=pos==='before'?range.start:range.end
  const rep=insertion.trim()
  if(!rep)return full.trim()
  const pre=full.slice(0,idx),post=full.slice(idx)
  const gapBefore=pre&&!/[\s({[\^_]$/.test(pre)&&!/^[\s)}\],.;:^_]/.test(rep)?' ':''
  const gapAfter=post&&!/[\s({[\^_]$/.test(rep)&&!/^[\s)}\],.;:^_]/.test(post)?' ':''
  return (pre+gapBefore+rep+gapAfter+post).replace(/[ \t]{2,}/g,' ').trim()
}

function measureMath(c,latex,size){
  const lay=layoutMathNode(c,parseLatexAst(latex),size)
  return {w:Math.max(24,Math.ceil(lay.w)+12),h:Math.max(Math.round(size*1.35),Math.ceil(lay.h)+10)}
}

function paintMath(c,line,color,onAsyncReady){
  const [x,y]=line.points[0],[u,v]=line.points[1]
  const boxW=Math.max(24,u-x),boxH=Math.max(20,v-y)
  ensureMathJax(onAsyncReady)
  const mj=getMathImage(line.latex,color,line.size,onAsyncReady)
  if(mj){
    const scale=Math.min(boxW/mj.w,boxH/mj.h,1.2)
    const dw=mj.w*scale,dh=mj.h*scale
    c.drawImage(mj.img,x+(boxW-dw)/2,y+(boxH-dh)/2,dw,dh)
    return
  }
  const lay=layoutMathNode(c,parseLatexAst(line.latex),line.size)
  c.save()
  c.fillStyle=color
  c.strokeStyle=color
  const dx=x+Math.max(4,(boxW-lay.w)/2)
  const dy=y+Math.max(0,(boxH-lay.h)/2)+lay.ascent
  lay.draw(dx,dy)
  c.restore()
}

const mathAiConfigKey='sketchleaf:math-ai-config'
const mathAiSecretId='sketchleaf-math-ai-key'
const mathAiVendors=[
  {
    id:'gemini',zh:'Google Gemini',en:'Google Gemini',
    url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    host:'generativelanguage.googleapis.com',
    keyHintZh:'粘贴 Google AI Studio API Key（AIza…）',
    keyHintEn:'Paste Google AI Studio API Key (AIza…)',
    models:[
      {id:'gemini-3.5-flash-lite',presetId:'gemini-lite',zh:'Gemini 3.5 Flash-Lite（推荐 · 极速高性价比）',en:'Gemini 3.5 Flash-Lite (Recommended · Fast & economical)'},
      {id:'gemini-3.8-flash',presetId:'gemini-flash',zh:'Gemini 3.8 Flash（复杂公式高精度）',en:'Gemini 3.8 Flash (High accuracy)'}
    ]
  },
  {
    id:'qwen',zh:'通义千问 Qwen（阿里百炼）',en:'Alibaba Qwen (DashScope)',
    url:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    host:'dashscope.aliyuncs.com',
    keyHintZh:'粘贴阿里云百炼 API Key（sk-…）',
    keyHintEn:'Paste Alibaba DashScope API Key (sk-…)',
    models:[
      {id:'qwen3.5-flash',presetId:'qwen',zh:'Qwen 3.5 Flash（推荐 · 国内直连低价极速）',en:'Qwen 3.5 Flash (Recommended · Fast & economical)'},
      {id:'qwen3-vl-plus',presetId:'qwen-vl-plus',zh:'Qwen 3 VL Plus（复杂手写高精度）',en:'Qwen 3 VL Plus (High accuracy)'},
      {id:'qwen-vl-max',presetId:'qwen-vl-max',zh:'Qwen VL Max（旗舰视觉识别）',en:'Qwen VL Max (Flagship vision)'}
    ]
  },
  {
    id:'openai',zh:'OpenAI',en:'OpenAI',
    url:'https://api.openai.com/v1/chat/completions',
    host:'api.openai.com',
    keyHintZh:'粘贴 OpenAI API Key（sk-…）',
    keyHintEn:'Paste OpenAI API Key (sk-…)',
    models:[
      {id:'gpt-5.4-nano',presetId:'openai-nano',zh:'GPT-5.4 Nano（推荐 · 轻量低价）',en:'GPT-5.4 Nano (Recommended · Lightweight & economical)'},
      {id:'gpt-5.4-mini',presetId:'openai-mini',zh:'GPT-5.4 Mini（高精度均衡）',en:'GPT-5.4 Mini (Balanced accuracy)'},
      {id:'gpt-4o-mini',presetId:'openai',zh:'GPT-4o Mini（经典高性价比）',en:'GPT-4o Mini (Classic cost-effective)'}
    ]
  }
]
const mathAiPresets=mathAiVendors.flatMap(v=>v.models.map(m=>({id:m.presetId,vendor:v.id,zh:v.zh+' · '+m.zh,en:v.en+' · '+m.en,url:v.url,model:m.id})))
function matchMathVendor(cfg){
  if(cfg?.provider!=='vision')return null
  const byUrl=mathAiVendors.find(v=>v.url===cfg.url||(cfg.url&&cfg.url.includes(v.host)))
  if(byUrl)return byUrl.id
  if(/^gemini/i.test(cfg.model||''))return 'gemini'
  if(/^qwen/i.test(cfg.model||''))return 'qwen'
  if(/^gpt-/i.test(cfg.model||''))return 'openai'
  return null
}
const matchMathPreset=cfg=>cfg?.provider==='vision'?mathAiPresets.find(p=>p.url===cfg.url&&p.model===cfg.model)?.id||'custom':'custom'
function isLocalMathEndpoint(cfg){
  if(cfg?.provider!=='vision')return false
  try{return ['localhost','127.0.0.1','::1','[::1]','0.0.0.0'].includes(new URL(cfg.url).hostname.toLowerCase())}
  catch{return false}
}
function describeMathAiConfig(cfg){
  if(cfg?.provider==='mathpix')return 'Mathpix · App ID '+cfg.appId
  try{return cfg.model+' · '+new URL(cfg.url).host}catch{return cfg?.model||'Vision'}
}
function validateMathAiPacket(raw){
  if(!raw||typeof raw!=='object')throw Error('Invalid AI config')
  const provider=raw.provider==='mathpix'?'mathpix':raw.provider==='vision'?'vision':null
  if(!provider)throw Error('Invalid AI provider')
  const key=raw.key===undefined?'':typeof raw.key==='string'?raw.key.trim():null
  if(key===null||key.length>1024||/[\r\n\0]/.test(key))throw Error('Invalid AI key')
  if(provider==='mathpix'){
    const appId=typeof raw.appId==='string'?raw.appId.trim():''
    if(!appId||appId.length>128||/[\r\n\0]/.test(appId)||!key)throw Error('Invalid Mathpix config')
    return {cfg:{provider:'mathpix',appId},key}
  }
  const url=typeof raw.url==='string'?raw.url.trim():'',model=typeof raw.model==='string'?raw.model.trim():''
  if(!url||url.length>512||!model||model.length>128||/[\r\n\0]/.test(model))throw Error('Invalid Vision config')
  const u=new URL(url)
  if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error('Invalid Vision URL')
  return {cfg:{provider:'vision',url,model},key}
}

function loadMathAiConfig(plugin){
  try{
    const cfg=JSON.parse(localInput(plugin,mathAiConfigKey)||'null')
    if(!cfg)return null
    const key=plugin.app.secretStorage?.getSecret(mathAiSecretId)||''
    if(cfg.provider==='mathpix')return cfg.appId&&key?{...cfg,key}:null
    if((!cfg.provider||cfg.provider==='vision')&&/^https?:\/\//.test(cfg.url)&&cfg.model?.trim()){
      return {provider:'vision',url:cfg.url,model:cfg.model,key}
    }
  }catch{ /* Invalid or inaccessible settings disable recognition. */ }
  return null
}

function saveMathAiConfig(plugin,cfg,key){
  const storage=plugin.app.secretStorage
  const prev=loadMathAiConfig(plugin)
  if(!cfg){
    plugin.app.saveLocalStorage(mathAiConfigKey,null)
    storage?.setSecret(mathAiSecretId,'')
    return
  }
  const next=cfg.provider==='mathpix'?{provider:'mathpix',appId:cfg.appId.trim()}:
    {provider:'vision',url:cfg.url.trim(),model:cfg.model.trim()}
  if(next.provider==='vision'){
    const u=new URL(next.url)
    if(!/^https?:$/.test(u.protocol)||u.username||u.password||!next.model)throw Error('Invalid endpoint or model')
  }else if(!next.appId)throw Error('Missing App ID')
  const same=prev?.provider===next.provider&&prev.url===next.url&&prev.appId===next.appId
  const secret=key.trim()||(same?prev.key:'')
  if(next.provider==='mathpix'&&!secret)throw Error('Missing App key')
  if(secret&&!storage)throw Error('Secret storage unavailable')
  // Never send an old key to a newly configured endpoint.
  if(secret!== (prev?.key||'')||!same){
    plugin.app.saveLocalStorage(mathAiConfigKey,null)
    storage?.setSecret(mathAiSecretId,secret)
  }
  plugin.app.saveLocalStorage(mathAiConfigKey,JSON.stringify(next))
}

function renderStrokesForOcr(strokes){
  const b=bounds(strokes)
  const bw=Math.max(1,b.right-b.left),bh=Math.max(1,b.bottom-b.top)
  const pad=Math.max(18,Math.min(36,Math.max(bw,bh)*.16))
  const w=bw+pad*2,h=bh+pad*2
  const scale=Math.min(3,Math.max(1,1024/Math.max(w,h)))
  const cw=Math.max(64,Math.round(w*scale)),ch=Math.max(64,Math.round(h*scale))
  const cv=currentDoc().createElement('canvas')
  cv.width=cw;cv.height=ch
  const c=cv.getContext('2d')
  c.fillStyle='#ffffff';c.fillRect(0,0,cw,ch)
  c.scale(scale,scale);c.translate(pad-b.left,pad-b.top)
  c.strokeStyle='#111827';c.fillStyle='#111827';c.lineCap=c.lineJoin='round'
  for(const l of strokes){
    const pts=l.points
    if(!pts?.length)continue
    const box=bounds([l])
    const extent=Math.max(box.right-box.left,box.bottom-box.top)
    if(pts.length===1||extent<2/scale){
      c.beginPath()
      c.arc(pts[0][0],pts[0][1],Math.max(2.8/scale,(l.width||4)*.55),0,Math.PI*2)
      c.fill()
      continue
    }
    const baseW=Math.max(3.2/scale,Math.min(Math.max(4/scale,l.width||4),6.5/scale))
    c.lineWidth=extent<24/scale?Math.min(baseW,3.4/scale):baseW
    c.beginPath()
    c.moveTo(pts[0][0],pts[0][1])
    if(pts.length>=3){
      for(let i=1;i<pts.length-1;i++){
        const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2
        c.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)
      }
      c.lineTo(pts.at(-1)[0],pts.at(-1)[1])
    }else c.lineTo(pts[1][0],pts[1][1])
    c.stroke()
  }
  return cv.toDataURL('image/png')
}

async function recognizeMathWithAI(cfg,strokes){
  const headers={'Content-Type':'application/json'}
  const mathpix=cfg.provider==='mathpix'
  let url,payload
  if(mathpix){
    url='https://api.mathpix.com/v3/strokes'
    headers.app_id=cfg.appId
    headers.app_key=cfg.key
    const axis=i=>strokes.map(l=>l.points.map(pt=>Math.round(pt[i])))
    payload={strokes:{strokes:{x:axis(0),y:axis(1)}},formats:['latex_styled']}
  }else{
    url=cfg.url
    if(cfg.key)headers.Authorization='Bearer '+cfg.key
    const isGpt5=/^gpt-5\b/i.test(cfg.model)
    payload={
      model:cfg.model,
      ...(isGpt5?{max_completion_tokens:1024}:{temperature:0,max_tokens:1024}),
      messages:[{role:'user',content:[
        {type:'text',text:'Transcribe the handwritten math into LaTeX without solving it. Preserve case, superscripts, subscripts and primes. If there are multiple lines or parallel equations, separate them cleanly with \\\\ inside \\begin{aligned}...\\end{aligned} or with \\\\. Return only raw LaTeX with no delimiters or explanation.'},
        {type:'image_url',image_url:{url:renderStrokesForOcr(strokes)}}
      ]}]
    }
    if(/^qwen3\.[578]-flash(?:-|$)/i.test(cfg.model))payload.enable_thinking=false
  }
  const res=await require('obsidian').requestUrl({url,method:'POST',headers,body:JSON.stringify(payload),throw:false})
  if(res.status<200||res.status>=300){
    let detail=''
    try{
      const err=JSON.parse(res.text||'{}')
      const msg=err?.error?.message||(Array.isArray(err)?err[0]?.error?.message:'')||err?.message||''
      if(typeof msg==='string'&&msg.trim())detail=' · '+msg.trim().replace(/[\r\n]+/g,' ').slice(0,100)
    }catch{ /* Non-JSON HTTP error body. */ }
    throw Error('HTTP '+res.status+detail)
  }
  const json=JSON.parse(res.text)
  const choice=json?.choices?.[0]
  if(json?.error){
    const msg=typeof json.error==='string'?json.error:json.error?.message||'API error'
    throw Error(String(msg).replace(/[\r\n]+/g,' ').slice(0,100))
  }
  if(choice?.finish_reason==='length')throw Error('Output truncated (max_tokens)')
  const raw=mathpix?json?.latex_styled:choice?.message?.content??json?.message?.content
  if(typeof raw!=='string')return null
  const tex=raw.trim()
    .replace(/^```(?:latex|tex)?\s*/i,'').replace(/\s*```$/,'').trim()
    .replace(/\$\$\s*\$\$/g,' \\\\ ')
    .replace(/\$\s*\n+\s*\$/g,' \\\\ ')
    .replace(/^\$\$?|\$\$?$/g,'').replace(/^\\[([]|\\[)\]]$/g,'').trim()
  return tex&&tex.length<=2000&&cleanText(tex)?tex:null
}
async function testMathAiConfig(cfg){
  const sample=[
    {width:4,points:[[20,18],[20,62]]},
    {width:4,points:[[48,40],[82,40]]},{width:4,points:[[65,23],[65,57]]},
    {width:4,points:[[110,18],[110,62]]}
  ]
  const started=Date.now()
  const tex=await recognizeMathWithAI(cfg,sample)
  if(!tex)throw Error('Empty LaTeX response')
  return {tex,ms:Date.now()-started}
}

// Fast zero-dependency local single-character/symbol recognizer for instant zero-AI local patch previews.
// Uses stroke-order-, stroke-count-, and start-point-invariant 16x16 blurred raster cosine similarity + aspect ratio.
let localCharTemplates=null
const LOCAL_GRID=16
function rasterizeCharStrokes(rawStrokes){
  const b=bounds(rawStrokes.map(pts=>({points:pts})))
  const bw=Math.max(1,b.right-b.left),bh=Math.max(1,b.bottom-b.top)
  const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2
  // Semi-anisotropic scaling absorbs natural tall-skinny / wide-flat handwriting ratios
  // while keeping extreme bars ('-', '1', 'i') isotropic so tiny tilt never magnifies into a diagonal.
  const sx=bw*3.8<bh?bh:Math.max(bw,bh*0.32,1),sy=bh*3.8<bw?bw:Math.max(bh,bw*0.32,1)
  const grid=new Float32Array(LOCAL_GRID*LOCAL_GRID)
  const splat=(gx,gy)=>{
    const ix=Math.round(gx),iy=Math.round(gy)
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const x=ix+dx,y=iy+dy
      if(x<0||x>=LOCAL_GRID||y<0||y>=LOCAL_GRID)continue
      const w=Math.exp(-((x-gx)*(x-gx)+(y-gy)*(y-gy))/1.15)
      const idx=y*LOCAL_GRID+x
      if(w>grid[idx])grid[idx]=w
    }
  }
  const span=LOCAL_GRID-4,half=(LOCAL_GRID-1)/2
  for(const pts of rawStrokes){
    for(let i=0;i<pts.length;i++){
      const x0=(pts[i][0]-cx)/sx*span+half
      const y0=(pts[i][1]-cy)/sy*span+half
      splat(x0,y0)
      if(i>0){
        const px=(pts[i-1][0]-cx)/sx*span+half
        const py=(pts[i-1][1]-cy)/sy*span+half
        const steps=Math.max(1,Math.ceil(Math.hypot(x0-px,y0-py)*2))
        for(let s=1;s<steps;s++)splat(px+(x0-px)*s/steps,py+(y0-py)*s/steps)
      }
    }
  }
  let mag=0
  for(let i=0;i<grid.length;i++)mag+=grid[i]*grid[i]
  mag=Math.sqrt(mag)||1
  for(let i=0;i<grid.length;i++)grid[i]/=mag
  return {grid,ar:bw/bh}
}
function buildLocalCharTemplates(){
  const raw=[
    // Digits 0-9
    ['0','0',0,[[[50,10],[26,50],[50,90],[74,50],[50,10]]]],
    ['1','1',0,[[[50,10],[50,90]]]],
    ['1','1',0,[[[32,26],[52,10],[52,90]]]],
    ['2','2',0,[[[24,30],[48,12],[74,28],[66,52],[22,86],[80,86]]]],
    ['3','3',0,[[[26,20],[58,12],[76,30],[44,48],[78,68],[56,88],[24,80]]]],
    ['4','4',0,[[[58,12],[20,62],[82,62]],[[64,14],[64,88]]]],
    ['4','4',0,[[[24,14],[24,58],[80,58]],[[66,14],[66,88]]]],
    ['5','5',0,[[[76,14],[30,14],[26,46],[62,44],[78,68],[52,88],[24,80]]]],
    ['6','6',0,[[[68,14],[34,36],[22,68],[48,88],[76,68],[54,48],[24,64]]]],
    ['7','7',0,[[[22,16],[78,16],[40,88]]]],
    ['7','7',0,[[[22,16],[78,16],[40,88]],[[36,52],[70,52]]]],
    ['8','8',0,[[[52,14],[26,30],[52,50],[78,70],[50,88],[24,70],[50,50],[74,30],[52,14]]]],
    ['9','9',0,[[[74,34],[48,14],[24,32],[46,54],[74,36],[64,88]]]],
    // Lowercase a-z (including print & cursive variants, 1-stroke & 2-stroke)
    ['a','a',0,[[[74,30],[46,20],[22,44],[42,78],[74,50],[74,24],[74,80]]]],
    ['a','a',0,[[[74,30],[46,20],[22,44],[42,78],[74,50],[74,24],[74,80],[86,82]]]],
    ['a','a',0,[[[30,22],[60,16],[72,40],[72,82]],[[72,48],[34,48],[22,68],[44,82],[72,72]]]],
    ['b','b',0,[[[24,8],[24,88],[28,50],[58,36],[80,58],[58,86],[26,84]]]],
    ['c','c',0,[[[78,24],[48,14],[22,48],[46,84],[78,74]]]],
    ['d','d',0,[[[72,42],[44,32],[22,56],[44,84],[74,64],[74,10],[74,86]]]],
    ['e','e',0,[[[24,52],[78,50],[72,26],[44,20],[22,48],[46,82],[80,74]]]],
    ['f','f',0,[[[74,16],[52,10],[40,34],[40,88]],[[22,46],[68,46]]]],
    ['g','g',0,[[[72,26],[42,16],[22,40],[46,62],[72,42],[72,22],[72,82],[44,94],[22,82]]]],
    ['h','h',0,[[[26,10],[26,86],[30,48],[58,38],[76,56],[76,86]]]],
    ['i','i',0,[[[50,36],[50,86]],[[50,16],[50,20]]]],
    ['j','j',0,[[[58,36],[58,78],[42,92],[24,82]],[[58,16],[58,20]]]],
    ['k','k',0,[[[26,10],[26,88]],[[76,34],[28,58],[78,86]]]],
    ['l','l',0.02,[[[48,10],[48,80],[64,86]]]],
    ['m','m',0,[[[14,82],[16,32],[32,26],[48,46],[48,82],[52,40],[68,26],[86,46],[86,82]]]],
    ['n','n',0,[[[24,84],[24,30],[48,22],[74,42],[74,84]]]],
    ['o','o',0,[[[50,18],[22,48],[50,82],[78,48],[50,18]]]],
    ['p','p',0,[[[26,22],[26,94],[28,36],[58,22],[78,44],[56,66],[28,62]]]],
    ['q','q',0,[[[74,34],[46,20],[22,44],[46,66],[74,44],[74,94]]]],
    ['r','r',0,[[[28,84],[28,30],[44,24],[74,28]]]],
    ['s','s',0,[[[76,22],[44,14],[24,30],[50,50],[78,68],[54,86],[22,78]]]],
    ['t','t',0,[[[46,12],[46,78],[64,86]],[[22,38],[72,38]]]],
    ['t','t',0,[[[50,12],[50,86]],[[22,34],[78,34]]]],
    ['u','u',0,[[[24,24],[24,72],[48,84],[74,66],[74,24],[74,84]]]],
    ['u','u',0,[[[24,24],[24,72],[48,84],[74,72],[74,24]]]],
    ['v','v',0,[[[22,22],[50,84],[78,22]]]],
    ['w','w',0,[[[12,24],[30,82],[50,36],[70,82],[88,24]]]],
    ['x','x',0,[[[22,22],[78,78]],[[78,22],[22,78]]]],
    ['y','y',0,[[[22,22],[52,60]],[[78,22],[30,92]]]],
    ['y','y',0,[[[20,20],[48,55],[76,20]],[[48,55],[48,90]]]],
    ['y','y',0,[[[24,22],[28,56],[52,62],[74,42],[74,22],[72,82],[44,94],[24,84]]]],
    ['z','z',0,[[[22,24],[78,24],[22,78],[78,78]]]],
    ['z','z',0,[[[22,24],[78,24],[22,78],[78,78]],[[34,52],[68,52]]]],
    // Common uppercase (tiny +0.025 tiebreak so math lowercase wins exact shape ties like c/C, p/P, x/X)
    ['A','A',0.01,[[[18,86],[50,12],[82,86]],[[30,60],[70,60]]]],
    ['B','B',0.01,[[[22,10],[22,86]],[[22,12],[64,16],[66,44],[24,48],[70,54],[70,82],[22,86]]]],
    ['C','C',0.025,[[[76,20],[42,12],[18,50],[42,88],[76,80]]]],
    ['D','D',0.01,[[[22,10],[22,86]],[[22,12],[68,26],[70,70],[22,86]]]],
    ['E','E',0.01,[[[26,14],[26,86],[78,86]],[[26,14],[76,14]],[[26,50],[68,50]]]],
    ['F','F',0.01,[[[28,14],[28,86]],[[28,14],[76,14]],[[28,48],[68,48]]]],
    ['G','G',0.01,[[[76,24],[44,12],[18,50],[44,88],[76,74],[76,52],[50,52]]]],
    ['H','H',0.01,[[[24,14],[24,86]],[[76,14],[76,86]],[[24,50],[76,50]]]],
    ['L','L',0.01,[[[26,14],[26,84],[78,84]]]],
    ['M','M',0.01,[[[16,84],[22,16],[50,62],[78,16],[84,84]]]],
    ['N','N',0.01,[[[22,84],[22,16],[78,84],[78,16]]]],
    ['P','P',0.025,[[[24,10],[24,88]],[[24,12],[68,14],[70,48],[24,52]]]],
    ['R','R',0.01,[[[24,10],[24,88]],[[24,12],[68,14],[68,46],[24,50],[74,88]]]],
    ['T','T',0.01,[[[18,18],[82,18]],[[50,18],[50,86]]]],
    // Operators, delimiters & common Greek letters
    ['-','−',0,[[[14,50],[86,50]]]],
    ['+','+',0,[[[50,16],[50,84]],[[16,50],[84,50]]]],
    ['=','=',0,[[[16,36],[84,36]],[[16,64],[84,64]]]],
    ['<','<',0,[[[74,20],[24,50],[74,80]]]],
    ['>','>',0,[[[26,20],[76,50],[26,80]]]],
    ['(','(',0,[[[64,12],[36,50],[64,88]]]],
    [')',')',0,[[[36,12],[64,50],[36,88]]]],
    ['/','/',0,[[[72,14],[28,86]]]],
    [',',',',0.02,[[[58,24],[54,58],[36,86]]]],
    ['\\times','×',0.015,[[[22,22],[78,78]],[[78,22],[22,78]]]],
    ['\\alpha','α',0.01,[[[78,24],[46,78],[22,52],[46,24],[78,78]]]],
    ['\\beta','β',0.01,[[[28,90],[32,20],[56,12],[72,28],[42,48],[76,66],[52,84],[30,78]]]],
    ['\\pi','π',0.01,[[[14,24],[86,24]],[[34,26],[30,84]],[[66,26],[68,84]]]],
    ['\\theta','θ',0.01,[[[50,12],[26,50],[50,88],[74,50],[50,12]],[[26,50],[74,50]]]],
    ['\\lambda','λ',0.01,[[[28,14],[74,86]],[[50,50],[24,86]]]],
    ['\\Delta','Δ',0.01,[[[50,14],[16,84],[84,84],[50,14]]]],
    ['\\infty','∞',0.01,[[[50,50],[26,26],[14,50],[26,74],[50,50],[74,26],[86,50],[74,74],[50,50]]]],
    ['\\pm','±',0.01,[[[50,12],[50,62]],[[20,37],[80,37]],[[20,82],[80,82]]]],
    ['\\le','≤',0.01,[[[74,16],[24,42],[74,66]],[[24,84],[76,84]]]],
    ['\\ge','≥',0.01,[[[26,16],[76,42],[26,66]],[[24,84],[76,84]]]],
    ['\\neq','≠',0.01,[[[16,36],[84,36]],[[16,64],[84,64]],[[72,14],[28,86]]]]
  ]
  return raw.map(([latex,label,bias,strokes])=>({latex,label,bias,...rasterizeCharStrokes(strokes)}))
}
function guessLocalMathChar(strokes){
  if(!strokes?.length||strokes.length>5)return []
  const valid=strokes.filter(l=>l.points?.length)
  if(!valid.length)return []
  // Drop accidental stray micro-dots unless positioned directly above a tall narrow stem (i / j).
  const real=valid.filter(l=>{const lb=bounds([l]);return Math.max(lb.right-lb.left,lb.bottom-lb.top)>=6})
  if(!real.length)return []
  const rb=bounds(real),rbW=rb.right-rb.left,rbH=Math.max(1,rb.bottom-rb.top)
  const kept=valid.filter(l=>{
    const lb=bounds([l])
    if(Math.max(lb.right-lb.left,lb.bottom-lb.top)>=6)return true
    const dotCx=(lb.left+lb.right)/2,stemCx=(rb.left+rb.right)/2
    return rbW<rbH*0.65&&lb.bottom<rb.top+12&&Math.abs(dotCx-stemCx)<Math.max(20,rbH*0.45)
  })
  if(kept.length>4)return []
  const b=bounds(kept)
  const bw=b.right-b.left,bh=b.bottom-b.top
  // Wide multi-stroke expressions (e.g. a+b or fractions) belong to AI recognition.
  if(kept.length>=3&&bw>Math.max(1,bh)*2.3)return []
  localCharTemplates??=buildLocalCharTemplates()
  const norm=rasterizeCharStrokes(kept.map(l=>l.points))
  const bestByLatex=new Map()
  for(const tpl of localCharTemplates){
    let dot=0
    for(let i=0;i<norm.grid.length;i++)dot+=norm.grid[i]*tpl.grid[i]
    const clampAr=v=>Math.min(5.5,Math.max(0.18,v))
    const arDiff=Math.abs(Math.log(clampAr(norm.ar)/clampAr(tpl.ar)))
    const score=(1-dot)+0.075*arDiff+tpl.bias
    const prev=bestByLatex.get(tpl.latex)
    if(!prev||score<prev.score)bestByLatex.set(tpl.latex,{latex:tpl.latex,label:tpl.label,score})
  }
  const ranked=[...bestByLatex.values()].sort((a,b)=>a.score-b.score)
  if(!ranked.length||ranked[0].score>0.52)return []
  return ranked.filter(c=>c.score<=Math.min(0.56,ranked[0].score+0.22)).slice(0,4)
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
      if(saved!=null&&[0,1,2,3,4].includes(Number(saved)))this.paper=Number(saved)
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
        if(this.tablet&&mode==='math'){
          const p=this.prefs
          this.moreOpen=false
          this.drawerMode=null
          this.selected.clear()
          this.shapePage=p.shapePage=false
          p.mode='math'
          this.draw()
          this.editMath(this.world(this.viewW/2,this.viewH/2),null,null,{scratchpad:true})
          return
        }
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
        const common=['erase','cut','pan','text','math'].includes(mode)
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
    tool('math',t('公式'),'sigma')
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
    tool('diamond',t('菱形'),'diamond',tr('菱形','Diamond'))
    tool('note',t('便签'),'sticky-note',tr('便签','Note'))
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
      this.closeContextMenu?.()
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
    // Top-center GoodNotes-style quick color & width slots for full-screen Pad mode.
    this.padSlots=bar.createDiv({cls:'ii-group ii-pad-slots',attr:{hidden:''}})
    this.slotStyle=this.padSlots.createDiv({cls:'ii-slot-style'})
    const setColorIndex=i=>{
      const p=this.prefs
      const isShape=shapes.includes(p.mode)||p.mode==='connect'||p.mode==='auto'
      if(p.mode==='marker')p.marker=i
      else if(this.tablet&&isShape)p.shapeInk=i
      else {p.ink=i;if(p.mode==='cut'||p.mode==='erase'||p.mode==='pan')p.mode=this.shapePage?p.lastShape||'line':p.lastInk||'pen'}
    }
    const setWidthValue=width=>{
      const p=this.prefs
      const isShape=shapes.includes(p.mode)||p.mode==='connect'||p.mode==='auto'
      if(p.mode==='marker')p.markerWidth=width
      else if(this.tablet&&isShape)p.shapeWidth=width
      else p.width=width
    }
    this.slotSwatches=colors.map((color,i)=>{
      const btn=this.slotStyle.createEl('button',{cls:'ii-slot-swatch',attr:{type:'button','aria-label':tr('快捷 · ','Quick · ')+pens[i]}})
      btn.createEl('span')
      btn.onclick=()=>{if(!this.active){setColorIndex(i);this.drawerMode=null;this.moreOpen=false;this.draw()}}
      return btn
    })
    this.slotStyle.createEl('i',{cls:'ii-slot-sep',attr:{'aria-hidden':'true'}})
    this.slotWidths=[2,4,8].map((width,i)=>{
      const title=[tr('快捷 · 细笔','Quick · Thin'),tr('快捷 · 中笔','Quick · Medium'),tr('快捷 · 粗笔','Quick · Thick')][i]
      const btn=this.slotStyle.createEl('button',{cls:'ii-slot-width',attr:{type:'button','aria-label':title,title}})
      const dot=btn.createEl('i')
      dot.style.width=dot.style.height=([6,10,14][i])+'px'
      btn.onclick=()=>{if(!this.active){setWidthValue(width);this.drawerMode=null;this.moreOpen=false;this.draw()}}
      return btn
    })
    this.slotPenStyle=this.slotStyle.createEl('button',{cls:'ii-slot-penstyle',attr:{type:'button','aria-label':tr('切换钢笔或圆珠笔','Toggle fountain or ballpoint pen')}})
    this.slotPenStyle.onclick=()=>{
      if(this.active)return
      const next=penStyleName(b.plugin)==='fountain'?'ballpoint':'fountain'
      setInput(b.plugin,penStyleKey,next)
      this.showToast(next==='ballpoint'?tr('圆珠笔 · 均匀顺滑','Ballpoint · Uniform stroke'):tr('钢笔 · 压感笔锋','Fountain pen · Pressure taper'))
    }
    this.slotEraser=this.padSlots.createDiv({cls:'ii-slot-eraser'})
    const quickErase=(mode,cn,en)=>{
      const btn=this.slotEraser.createEl('button',{attr:{type:'button','aria-label':tr('快捷 · ','Quick · ')+tr(cn,en)}})
      btn.textContent=tr(cn,en)
      btn.onclick=()=>{if(!this.active){this.prefs.lastEraser=mode;this.prefs.mode=mode;this.drawerMode=null;this.draw()}}
      return btn
    }
    this.slotStrokeErase=quickErase('erase','整笔','Stroke')
    this.slotPartialErase=quickErase('cut','局部','Partial')
    const toggleHlOnly=()=>{
      if(this.active)return
      const next=!eraserHlOnly(b.plugin)
      setInput(b.plugin,eraserHlKey,next?'yes':'no')
      this.showToast(next?tr('仅擦荧光笔已开启','Highlighter-only eraser on'):tr('已恢复擦除全部笔迹','Erasing all strokes'))
    }
    this.slotHlOnly=this.slotEraser.createEl('button',{cls:'ii-hl-opt',attr:{type:'button','aria-label':tr('快捷 · 仅擦荧光笔','Quick · Highlighter only')}})
    this.slotHlOnly.textContent=tr('仅荧光','HL only')
    this.slotHlOnly.onclick=toggleHlOnly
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
    this.penStyleSwitch=this.palette.createDiv({cls:'ii-group ii-pen-style'})
    const penStyleBtn=(style,cn,en)=>{
      const btn=this.penStyleSwitch.createEl('button',{attr:{type:'button','aria-label':tr(cn,en)}})
      btn.textContent=tr(cn,en)
      btn.onclick=()=>{
        if(this.active)return
        setInput(b.plugin,penStyleKey,style)
        this.showToast(style==='ballpoint'?tr('圆珠笔 · 均匀顺滑','Ballpoint · Uniform stroke'):tr('钢笔 · 压感笔锋','Fountain pen · Pressure taper'))
      }
      return btn
    }
    this.fountainOpt=penStyleBtn('fountain','钢笔','Fountain')
    this.ballpointOpt=penStyleBtn('ballpoint','圆珠笔','Ballpoint')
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
    this.hlOnlyBtn=this.radii.createEl('button',{cls:'ii-resume-opt ii-hl-opt',attr:{type:'button','aria-label':tr('仅擦荧光笔','Highlighter only'),title:tr('仅擦荧光笔（不伤黑字）','Erase highlighters only')}})
    this.hlOnlyBtn.textContent=tr('仅擦荧光笔','HL only')
    this.hlOnlyBtn.onclick=toggleHlOnly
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
      ['horizontal','┐ 横后竖','┐ Horizontal first'],['vertical','└ 竖后横','└ Vertical first'],
      ['step','横阶梯折线','Horizontal step'],['stepV','纵阶梯折线','Vertical step']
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
    this.fillDotsWrap=this.palette.createDiv({cls:'ii-fill-dots',attr:{hidden:''}})
    this.fillDotBtns=fillChoices.map(([val,cn,en])=>{
      const btn=this.fillDotsWrap.createEl('button',{cls:'ii-fill-dot',attr:{type:'button','aria-label':tr(cn,en),title:tr(cn,en),...(val?{}:{'data-none':'1'})}})
      const dot=btn.createEl('span')
      if(val)dot.style.backgroundColor=val
      btn.onclick=()=>{if(!this.active){this.prefs.fill=val;this.draw();if(!this.tablet)canvas.focus({preventScroll:true})}}
      return [val,btn,dot]
    })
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
        this.leaveEdit()
        if(root.isConnected)this.draw()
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
    this.padNav=this.hud.createDiv({cls:'ii-pad-nav',attr:{hidden:''}})
    this.padModeBtn=this.padNav.createEl('button',{cls:'ii-pad-mode',attr:{type:'button','aria-label':tr('切换画笔或选择模式','Toggle pen or select mode'),title:tr('一键在画笔与选择模式间切换','Toggle between pen and select')}})
    this.padModeBtn.onclick=()=>{
      if(this.active)return
      const p=this.prefs
      if(p.mode==='select'||p.mode==='lasso'){
        p.mode=p.lastInk||'pen'
        this.showToast(p.mode==='marker'?tr('已切回荧光笔','Switched to highlighter'):tr('已切回画笔','Switched to pen'))
      }else{
        p.mode='select'
        this.showToast(tr('选择模式 · 点选/拖动对象','Select mode · Tap or drag objects'))
      }
      this.drawerMode=null;this.moreOpen=false;this.draw()
    }
    this.padZoomBtn=this.padNav.createEl('button',{cls:'ii-pad-zoom',attr:{type:'button','aria-label':tr('切换适应或 100%','Toggle fit or 100%'),title:tr('点击在适应全部与 100% 间切换','Toggle fit all / 100%')}})
    this.padZoomBtn.textContent='100%'
    this.padZoomBtn.onclick=()=>{
      if(this.active)return
      if(Math.abs(this.zoom-1)<.06&&b.lines.length){
        this.fit()
        this.showToast(tr('已适应全部','Fit all'))
      }else{
        const center={x:this.viewW/2,y:this.viewH/2}
        this.zoomTo(1,center,center)
        this.showToast('100%')
      }
    }
    this.padExtendBtn=this.padNav.createEl('button',{cls:'ii-pad-extend',attr:{type:'button','aria-label':tr('向下延展书写区','Extend writing space down'),title:tr('向下延展书写区','Scroll down for more writing space')}})
    setIcon(this.padExtendBtn,'arrow-down-to-line')
    this.padExtendBtn.onclick=()=>{
      if(this.active)return
      this.y=clamp(this.y+Math.round(this.viewH*.55/this.zoom),-LIMIT,LIMIT)
      this.paint()
      this.showToast(tr('已向下延展书写区','Scrolled down for more space'))
    }
    for(const name of ['pointerdown','touchstart'])this.padNav.addEventListener(name,e=>e.stopPropagation())
    this.selBar=this.hud.createDiv({cls:'ii-selbar',attr:{hidden:''}})
    const selAct=(label,icon,act,cls='')=>{
      const btn=this.selBar.createEl('button',{cls,attr:{type:'button','aria-label':label,title:label}})
      if(icon)setIcon(btn,icon)
      btn.onclick=()=>{if(!this.active){act();this.draw()}}
      return btn
    }
    this.selEdit=selAct(tr('编辑内容','Edit content'),'pencil',()=>{
      const items=this.selection()
      if(!items.length||items.some(l=>l.locked))return
      const route=this.selectedRoute()
      if(route){this.editText(edgeLabelCenter(route),route.line);return}
      const hosts=items.filter(l=>ports(l).length===4),texts=items.filter(l=>l.text)
      if(hosts.length===1&&(items.length===1||(items.length===2&&texts.length===1))){
        const box=bounds([hosts[0]])
        this.editText([Math.round((box.left+box.right)/2),Math.round((box.top+box.bottom)/2)],hosts[0])
      }else if(items.length===1&&texts.length===1){
        if(texts[0].latex)this.editMath(texts[0].points[0],texts[0])
        else this.editText(texts[0].points[0])
      }
    })
    this.selSwatches=colors.map((color,i)=>{
      const btn=selAct(pens[i],null,()=>this.arrange('ink'+i),'ii-sel-swatch')
      const dot=btn.createEl('span')
      dot.style.backgroundColor=color
      return btn
    })
    this.selFillDots=this.selBar.createDiv({cls:'ii-sel-fills',attr:{hidden:''}})
    this.selFillDotBtns=fillChoices.map(([val,cn,en])=>{
      const btn=this.selFillDots.createEl('button',{cls:'ii-sel-fill-dot',attr:{type:'button','data-fill':val,'aria-label':tr(cn,en),title:tr(cn,en),...(val?{}:{'data-none':'1'})}})
      const dot=btn.createEl('span')
      if(val)dot.style.backgroundColor=val
      btn.onclick=()=>{if(!this.active){this.arrange('fill:'+val);this.draw()}}
      return [val,btn,dot]
    })
    this.selRxPills=this.selBar.createDiv({cls:'ii-sel-pills',attr:{hidden:''}})
    this.selRxPillBtns=[['0',tr('直','0'),tr('直角','Sharp')],['12',tr('圆','12'),tr('圆角','Rounded')],['24',tr('囊','24'),tr('胶囊','Pill')]].map(([val,shortLbl,fullLbl])=>{
      const btn=this.selRxPills.createEl('button',{attr:{type:'button','data-rx':val,'aria-label':fullLbl,title:fullLbl}})
      btn.textContent=shortLbl
      btn.onclick=()=>{if(!this.active){this.arrange('rx:'+val);this.draw()}}
      return [Number(val),btn]
    })
    this.selWidth=this.selBar.createEl('select',{cls:'ii-choice ii-sel-size',attr:{'aria-label':tr('边框粗细','Stroke width'),title:tr('边框粗细','Stroke width')}})
    for(const [val,label] of [['2',t('细')],['4',t('中')],['8',t('粗')]])this.selWidth.createEl('option',{attr:{value:val}}).textContent=label
    this.selWidth.onchange=()=>{if(!this.active){this.arrange('width:'+this.selWidth.value);this.draw()}}
    this.selWidthPills=this.selBar.createDiv({cls:'ii-sel-pills',attr:{hidden:''}})
    this.selWidthPillBtns=[['2',t('细')],['4',t('中')],['8',t('粗')]].map(([val,lbl])=>{
      const btn=this.selWidthPills.createEl('button',{attr:{type:'button','aria-label':tr('粗细 · ','Width · ')+lbl}})
      btn.textContent=lbl
      btn.onclick=()=>{if(!this.active){this.arrange('width:'+val);this.draw()}}
      return [Number(val),btn]
    })
    const applySelectedFontSize=size=>{
      const items=this.selection()
      const texts=items.filter(l=>l.text)
      if(texts.length!==1||this.board.waiting)return
      const old=texts[0]
      if(old.size===size)return
      const host=items.length===2?items.find(l=>ports(l).length===4):null
      let w,h
      if(old.latex){
        const m=measureMath(this.ctx,old.latex,size)
        w=m.w;h=m.h
      }else{
        const rows=old.text.split('\n'),c=this.ctx
        c.save();c.font=size+'px sans-serif'
        w=Math.ceil(Math.max(...rows.map(s=>c.measureText(s).width)))+4
        c.restore()
        h=Math.round(size*1.35)*rows.length
      }
      const box=host?bounds([host]):null
      const lx=box?Math.round((box.left+box.right-w)/2):old.points[0][0]
      const ly=box?Math.round((box.top+box.bottom-h)/2):old.points[0][1]
      const next={...old,id:memberId(groupKey(old)),size,points:[[lx,ly],[lx+w,ly+h]]}
      this.selected=new Set(host?[host.id,next.id]:[next.id])
      this.board.edit({remove:[old],add:[next]})
    }
    this.selFontSize=this.selBar.createEl('select',{cls:'ii-choice ii-sel-size',attr:{'aria-label':t('字号'),title:t('字号')}})
    for(const sz of [18,24,32,40,56,72])this.selFontSize.createEl('option',{attr:{value:String(sz)}}).textContent=sz+' px'
    this.selFontSize.onchange=()=>applySelectedFontSize(Number(this.selFontSize.value))
    this.selSizePills=this.selBar.createDiv({cls:'ii-sel-pills',attr:{hidden:''}})
    const fontSteps=[18,24,32,40,56,72]
    const stepFont=dir=>{
      const txt=this.selection().find(l=>l.text)
      if(!txt)return
      const idx=Math.max(0,fontSteps.indexOf(txt.size))
      const next=fontSteps[clamp(idx+dir,0,fontSteps.length-1)]
      applySelectedFontSize(next)
    }
    this.selSizeDown=this.selSizePills.createEl('button',{attr:{type:'button','aria-label':tr('缩小字号','Smaller text')}})
    this.selSizeDown.textContent='A−'
    this.selSizeDown.onclick=()=>{if(!this.active)stepFont(-1)}
    this.selSizeUp=this.selSizePills.createEl('button',{attr:{type:'button','aria-label':tr('放大字号','Larger text')}})
    this.selSizeUp.textContent='A+'
    this.selSizeUp.onclick=()=>{if(!this.active)stepFont(1)}
    this.selAlignLeft=selAct(tr('左对齐','Align left'),'align-start-vertical',()=>this.arrange('left'))
    this.selAlignCenter=selAct(tr('左右居中','Center horizontally'),'align-center-vertical',()=>this.arrange('cx'))
    this.selAlignTop=selAct(tr('顶端对齐','Align top'),'align-start-horizontal',()=>this.arrange('top'))
    this.selSpaceX=selAct(tr('水平等间距','Space horizontally'),'align-horizontal-space-around',()=>this.arrange('spaceX'))
    this.selCopy=selAct(t('复制选中笔迹'),'copy',()=>this.transform(24,24,true))
    this.selFront=selAct(tr('置于顶层','Bring to front'),'bring-to-front',()=>this.arrange('front'))
    this.selBack=selAct(tr('置于底层','Send to back'),'send-to-back',()=>this.arrange('back'))
    this.selGroup=selAct(tr('组合','Group'),'group',()=>this.arrange('group'))
    this.selUngroup=selAct(tr('取消组合','Ungroup'),'ungroup',()=>this.arrange('ungroup'))
    this.selMath=selAct(tr('AI 手写识别为 LaTeX 公式','Convert handwriting to LaTeX with AI'),'sigma',()=>this.convertSelectionToMath())
    this.selLock=selAct(tr('锁定或解锁','Lock or unlock'),'lock',()=>this.arrange('toggleLock'),'ii-lock-btn')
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
      if(hit?.locked){this.showToast(tr('对象已锁定，请先解锁','Object is locked. Unlock first.'));return}
      const hitRoute=hit&&routeInfo(hit)
      if(hit?.latex)this.editMath(hit.points[0],hit)
      else if(hit?.text)this.editText(at)
      else if(hitRoute)this.editText(edgeLabelCenter(hitRoute),hit)
      else if(hit&&ports(hit).length)this.editText(at,hit)
      else if(!hit&&!this.tablet)this.editText(at)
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
      if(!this.editing||b.waiting&&!resume||!b.ready || this.active || p.mode==='pan' || (e.pointerType==='touch'&&p.mode!=='text'&&p.mode!=='math'&&!(this.tablet&&p.mode==='select')) || (button!==0&&button!==5&&!barrelErase)) return
      if(e.cancelable)e.preventDefault()
      this.closeContextMenu?.()
      this.penHover=null
      if(this.tablet&&(this.parent||this.companion)&&(this.drawerMode||this.moreOpen)){
        this.drawerMode=null;this.moreOpen=false
        this.draw()
      }
      if(!this.tablet&&canvas.ownerDocument.activeElement!==canvas)canvas.focus({preventScroll:true})
      if(!fromTouch)captureCanvas(e.pointerId)
      const mode=barrelErase?'erase':p.mode
      const wasSelected=inkTool(mode)&&this.selected.size?new Set(this.selected):null
      if(wasSelected)this.selected.clear()
      const marker=mode==='marker'
      const isShape=shapes.includes(mode)||mode==='connect'||mode==='auto'
      const width=this.tablet&&marker?(p.markerWidth??b.plugin.options.width):this.tablet&&isShape?(p.shapeWidth??p.width):p.width
      const inkIdx=this.tablet&&isShape?(p.shapeInk??p.ink):p.ink
      this.active={startedAsInk:inkTool(mode),pen:e.pointerType==='pen',fromTouch,wasSelected,startedAt:Date.now(),duplicate:!this.tablet&&e.altKey&&['select','lasso'].includes(mode),touch:e.pointerType==='touch',pid:e.pointerId,mode,hidden:new Set(),line:{id:uid(),color:marker?markers[p.marker]:colors[inkIdx],width:marker?width*7:width,marker,points:[]}}
      if(p.dash&&(shapes.includes(mode)||mode==='connect'||mode==='auto'))this.active.line.dash=p.dash
      if(mode==='note'){
        const fill=p.fill||'#fef3c7'
        this.active.line.fill=fill
        this.active.line.rx=p.rx||12
        this.active.line.color=noteBorders[fill]||'#d97706'
        this.active.line.width=2
      }else{
        if(p.fill&&['rect','oval','diamond'].includes(mode))this.active.line.fill=p.fill
        if(p.rx&&mode==='rect')this.active.line.rx=p.rx
      }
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
        const qa=!rh&&this.quickAddAt(at)
        const hovered=this.hoverShape(at)
        const port=!rh&&!qa&&this.portAt(at,hovered)
        if(this.hoverNode!==hovered||this.hoverPort?.key!==port?.key||this.hoverQuickAdd?.key!==qa?.key){
          this.hoverNode=hovered
          this.hoverPort=port
          this.hoverQuickAdd=qa
          this.paintLive()
        }
        const cursors={nw:'nwse-resize',se:'nwse-resize',ne:'nesw-resize',sw:'nesw-resize',n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize'}
        canvas.style.setProperty('--ii-cursor',rh?cursors[rh.handle]:qa?'pointer':port?'crosshair':this.handleAt(at)?'grab':'default')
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
      if(this.hoverNode||this.hoverPort||this.hoverQuickAdd||this.penHover){this.hoverNode=this.hoverPort=this.hoverQuickAdd=this.penHover=null;this.paintLive()}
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
    const searchInput=d.createEl('input',{cls:'ii-lib-search',attr:{type:'search',placeholder:tr('搜索模板（如 链表、架构、思维导图、矩阵…）','Search templates (tree, arch, mindmap, cornell…)'),'aria-label':tr('搜索模板','Search templates')}})
    const tabs=d.createDiv({cls:'ii-lib-tabs'})
    const grid=d.createDiv({cls:'ii-cards'})
    const emptyHint=d.createEl('p',{cls:'ii-lib-empty',attr:{hidden:''}})
    emptyHint.textContent=tr('未找到匹配的内置模板','No matching built-in templates')
    const insert=lines=>{
      d.close()
      if(!this.board.waiting)this.pasteObjects({lines,index:0})
      if(!this.tablet)this.canvas.focus({preventScroll:true})
    }
    const items=templateCatalog().map(item=>{
      const lines=diagram(item.id,this.ctx)
      const card=grid.createEl('button',{attr:{type:'button'}})
      const img=card.createEl('img')
      img.alt=''
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(encode(lines))
      card.createEl('span').textContent=item.name
      card.onclick=()=>insert(lines)
      return {...item,hay:(item.name+' '+(item.kw||'')).toLowerCase(),card}
    })
    let activeCat='all',query='',renderSaved=null
    const applyFilter=()=>{
      let visible=0
      for(const item of items){
        const catOk=activeCat==='all'||item.cat===activeCat
        const qOk=!query||item.hay.includes(query)
        item.card.hidden=!(catOk&&qOk)
        if(!item.card.hidden)visible++
      }
      emptyHint.hidden=visible>0
      renderSaved?.()
    }
    searchInput.oninput=()=>{query=searchInput.value.trim().toLowerCase();applyFilter()}
    const catBtns=[
      ['all',tr('全部','All')],
      ['ds',tr('数据结构','Data structures')],
      ['sys',tr('系统与流程','Systems & flow')],
      ['note',tr('笔记与框架','Notes & frames')]
    ].map(([cat,label])=>{
      const btn=tabs.createEl('button',{attr:{type:'button','aria-pressed':String(cat==='all')}})
      btn.textContent=label
      btn.onclick=()=>{
        activeCat=cat
        catBtns.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
        applyFilter()
      }
      return btn
    })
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
          renderSaved=render
      render()
        }catch{message.textContent=tr('保存失败，请检查设备空间','Save failed. Check device storage.')}
      }
      const render=()=>{
        list.replaceChildren()
        for(const item of entries){
          if(query&&!item.name.toLowerCase().includes(query))continue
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
      renderSaved=render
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
    const edgeInfo=node?routeInfo(node):null
    const labels=node&&groupKey(node)?b.lines.filter(l=>l.text&&groupKey(l)===groupKey(node)):[]
    const old=this.findText(at)||(labels.length===1?labels[0]:null)
    if(node?.locked||old?.locked){this.showToast(tr('对象已锁定，请先解锁','Object is locked. Unlock first.'));return}
    const key=node?groupKey(node)||newGroup():old&&groupKey(old)
    const [x,y]=old?.points[0]||at
    const inline=!this.tablet&&!!this.hud&&!b.diagnostic
    const padModal=!inline&&!!this.tablet
    const d=this.textDialog=(inline?this.hud:this.root.ownerDocument.body).createEl('dialog',{cls:inline?'ii-inline-text ii-text':padModal?'ii-dialog ii-text ii-pad-text-dialog':'ii-dialog ii-text'})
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
    const padHead=padModal?d.createDiv({cls:'ii-pad-text-head'}):null
    const input=d.createEl('textarea',{attr:{'aria-label':t('文本框'),placeholder:t('输入文字'),rows:inline?1:padModal?3:4,maxlength:2000}})
    input.value=old?.text||''
    const row=d.createDiv({cls:'ii-text-row'})
    const sizes=row.createEl('select',{attr:{'aria-label':t('字号')}})
    for(const size of [18,24,32,40,56,72]){
      sizes.createEl('option',{attr:{value:String(size)}}).textContent=size+' px'
    }
    sizes.value=String(old?.size||(edgeInfo?24:this.textSize||32))
    const palette=row.createEl('select',{attr:{'aria-label':t('文字颜色')}})
    colors.forEach((c,i)=>{palette.createEl('option',{attr:{value:c}}).textContent=pens[i]})
    const defColor=old?.color||(edgeInfo&&colors.includes(node.color)?node.color:colors[this.prefs.ink])
    palette.value=defColor
    if(padModal){
      row.hidden=true
      const styleBar=d.createDiv({cls:'ii-pad-text-style'})
      const dots=styleBar.createDiv({cls:'ii-color-dots'})
      const dotBtns=colors.map((c,i)=>{
        const btn=dots.createEl('button',{attr:{type:'button','aria-label':pens[i],'aria-pressed':String(palette.value===c)}})
        btn.createEl('span').style.backgroundColor=displayColor(c,this.dark)
        btn.onclick=()=>{palette.value=c;dotBtns.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))}
        return btn
      })
      const szGroup=styleBar.createDiv({cls:'ii-pill-group'})
      const szBtns=[[18,'小'],[24,'中'],[32,'大'],[40,'特大'],[56,'标题']].map(([sz,lbl])=>{
        const btn=szGroup.createEl('button',{attr:{type:'button','aria-label':sz+' px','aria-pressed':String(Number(sizes.value)===sz)}})
        btn.textContent=chinese?lbl:String(sz)
        btn.onclick=()=>{sizes.value=String(sz);szBtns.forEach(([v,b])=>b.setAttribute('aria-pressed',String(v===sz)))}
        return [sz,btn]
      })
    }
    const actions=padModal?padHead:d.createDiv({cls:'ii-text-row'})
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
      const edgeMid=edgeInfo?edgeLabelCenter(edgeInfo):null
      const box=!edgeMid&&(node?bounds([node]):old&&key?bounds([old]):null)
      const left=edgeMid?Math.round(edgeMid[0]-w/2):box?Math.round((box.left+box.right-w)/2):x
      const top=edgeMid?Math.round(edgeMid[1]-h/2):box?Math.round((box.top+box.bottom-h)/2):y
      const points=[[left,top],[left+w,top+h]]
      if(!points.every(validPoint)){new Notice(t('坐标超出画板'));return}
      commit([{id:memberId(key),text,size,width:1,color:palette.value,points}])
    }
    if(padModal){
      button(t('取消'),dismiss)
      if(old)button(t('删除文字'),()=>commit([])).className='ii-delete'
      else padHead.createEl('strong').textContent=t('文本框')
      button(t('保存文字'),save).className='mod-cta'
    }else{
      if(old)button(t('删除文字'),()=>commit([])).className='ii-delete'
      button(t('取消'),dismiss)
      button(t('保存文字'),save).className='mod-cta'
    }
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
        const edgeMid=edgeInfo?edgeLabelCenter(edgeInfo):null
        const box=!edgeMid&&(node?bounds([node]):old?bounds([old]):null)
        const ax=edgeMid?edgeMid[0]:box?(box.left+box.right)/2:x,ay=edgeMid?edgeMid[1]:box?box.top:y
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
    dialog.oncancel=e=>{
      e.preventDefault()
      if(child.textDialog?.open||child.active)return
      if(child.selected.size){child.selected.clear();child.draw();return}
      child.leaveEdit()
    }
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
    if(!['select','lasso'].includes(this.prefs.mode)||!this.selected.size)return
    const lines=this.selection()
    if(lines.length===1)return routeInfo(lines[0])
    if(lines.length===2){
      const route=lines.map(routeInfo).find(Boolean)
      const label=lines.find(l=>l.text)
      if(route&&label&&groupKey(route.line)&&groupKey(route.line)===groupKey(label))return route
    }
  }
  handleAt(point){
    const info=this.selectedRoute()
    if(!info||info.line.locked)return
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
    const remove=[old],add=[line]
    const g=groupKey(old),nextInfo=routeInfo(line)
    if(g&&nextInfo){
      const center=edgeLabelCenter(nextInfo)
      for(const lbl of this.board.lines){
        if(lbl.text&&groupKey(lbl)===g){
          remove.push(lbl)
          add.push(centerTextAt(lbl,center,groupKey(line)))
        }
      }
    }
    this.selected=new Set(add.map(l=>l.id))
    this.board.edit({remove,add})
  }
  lineOption(key,value){
    const info=this.selectedRoute()
    if(!info){this.prefs[key]=value;return}
    const old=info.line,line={...old,id:memberId(groupKey(old))}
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
    if(action==='toggleLock'||action==='lock'||action==='unlock'){
      const lock=action==='lock'?true:action==='unlock'?false:lines.some(l=>!l.locked)
      const add=lines.map(l=>({...l,id:memberId(groupKey(l)),locked:lock?true:undefined}))
      this.selected=new Set(add.map(l=>l.id))
      lines.push(...follow(this.board.lines,lines,add,false,this.height,true))
      this.board.edit({remove:lines,add})
      this.showToast(lock?tr('已锁定选中对象','Locked selection'):tr('已解锁选中对象','Unlocked selection'))
      return
    }
    if(lines.some(l=>l.locked)){
      this.showToast(tr('对象已锁定，请先解锁','Selection is locked. Unlock first.'))
      return
    }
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
      }else if(isOvalShape(l)){
        const lb=bounds([l])
        next.points=geometry('oval',project([lb.left,lb.top]),project([lb.right,lb.bottom]))
      }else next.points=l.points.map(project)
      if(l.text&&factor!==1){
        const target=l.size*factor
        next.size=[18,24,32,40,56,72].reduce((a,b)=>Math.abs(a-target)<Math.abs(b-target)?a:b)
        if(l.latex){
          const m=measureMath(this.ctx,l.latex,next.size)
          next.points[1]=[next.points[0][0]+m.w,next.points[0][1]+m.h]
        }else{
          next.points[1]=next.points[0].map((v,k)=>v+Math.round((l.points[1][k]-l.points[0][k])*next.size/l.size))
        }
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
    if(!lines.length||lines.some(l=>l.locked))return null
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
  singleSelectedNode(){
    if(!this.editing||this.board.waiting||this.prefs.mode!=='select'||!this.selected.size||this.selectedRoute())return null
    const items=this.selection()
    if(!items.length||items.some(l=>l.locked))return null
    const hosts=items.filter(l=>ports(l).length===4)
    return hosts.length===1&&(items.length===1||(items.length===2&&items.some(l=>l.text)))?hosts[0]:null
  }
  quickAddTriggers(node){
    const pts=ports(node)
    if(pts.length!==4)return []
    const pad=(this.tablet?34:26)*this.pixelScale()
    const b=bounds([node]),mx=(b.left+b.right)/2,my=(b.top+b.bottom)/2
    return [
      [0,mx,b.top-pad,pts[0]],
      [1,b.right+pad,my,pts[1]],
      [2,mx,b.bottom+pad,pts[2]],
      [3,b.left-pad,my,pts[3]]
    ]
  }
  quickAddAt(point){
    const node=this.singleSelectedNode()
    if(!node)return null
    let best=(this.tablet?18:11)*this.pixelScale(),hit=null
    for(const [index,tx,ty,pt] of this.quickAddTriggers(node)){
      const d=Math.hypot(point[0]-tx,point[1]-ty)
      if(d<best){best=d;hit={line:node,index,point:pt,trigger:[tx,ty],key:node.id+'+'+index}}
    }
    return hit
  }
  spawnLinkedNode(src,dirIndex){
    if(!src||this.board.waiting)return
    const sb=bounds([src])
    const sw=Math.max(60,Math.round(sb.right-sb.left)),sh=Math.max(48,Math.round(sb.bottom-sb.top))
    const gap=88
    const kind=isOvalShape(src)?'oval':isDiamondShape(src)?'diamond':'rect'
    let nx1=sb.left,ny1=sb.top,entryPort=(dirIndex+2)%4
    if(dirIndex===0)ny1=Math.round(sb.top-gap-sh)
    else if(dirIndex===1)nx1=Math.round(sb.right+gap)
    else if(dirIndex===2)ny1=Math.round(sb.bottom+gap)
    else nx1=Math.round(sb.left-gap-sw)
    const nodePts=geometry(kind,[nx1,ny1],[nx1+sw,ny1+sh],this.height)
    if(!nodePts.every(validPoint)){new Notice(t('坐标超出画板'));return}
    const newNode={id:uid(),color:src.color,width:src.width,marker:false,points:nodePts}
    if(src.fill)newNode.fill=src.fill
    if(src.rx)newNode.rx=src.rx
    if(src.dash)newNode.dash=src.dash
    const fromPt=ports(src)[dirIndex],toPt=ports(newNode)[entryPort]
    const edge={
      id:uid(),color:colors[this.prefs.ink],width:this.prefs.width,marker:false,
      link:src.id+dirIndex+':'+newNode.id+entryPort,
      points:routed(fromPt,toPt,'direct','end')
    }
    this.hoverQuickAdd=null
    this.selected=new Set([newNode.id])
    this.board.edit({remove:[],add:[newNode,edge]})
    this.showToast(this.tablet?tr('已新建相连节点 · 点浮条编辑','Created linked node · Tap bar to label'):tr('已新建相连节点 · 按 Enter 输入标签','Created linked node · Press Enter to label'))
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
      }else if(isOvalShape(l)){
        const lb=bounds([l])
        next.points=geometry('oval',project([lb.left,lb.top]),project([lb.right,lb.bottom]))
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
          if(l.latex){
            const m=measureMath(this.ctx,l.latex,next.size)
            next.points[1]=[next.points[0][0]+m.w,next.points[0][1]+m.h]
          }else{
            next.points[1]=[next.points[0][0]+Math.round((l.points[1][0]-l.points[0][0])*next.size/l.size),next.points[0][1]+Math.round((l.points[1][1]-l.points[0][1])*next.size/l.size)]
          }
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
      const copy={...l,locked:undefined,id:ids.get(l.id),points:l.points.map(([u,v])=>[round1(u+dx),round1(v+dy)])}
      if(copy.link)copy.link=copy.link.split(':').map(key=>{
        const id=ids.get(key.slice(0,-1))
        return id?id+key.slice(-1):'_'
      }).join(':')
      return copy
    })
    clip.index++
    if(!this.tablet)this.tools.get('select').click()
    this.selected=new Set(ids.values())
    this.board.edit({remove:[],add})
  }
  transform(dx,dy,copy=false,remove=false){
    const lines=this.selection()
    if(!lines.length)return
    if(!copy&&lines.some(l=>l.locked)){
      this.showToast(tr('对象已锁定，请先解锁','Selection is locked. Unlock first.'))
      return
    }
    const [tx,ty]=offset(lines,dx,dy,this.height)
    if(!remove&&!tx&&!ty)return
    const groups=new Map()
    const add=remove?[]:lines.map(l=>({...l,locked:copy?undefined:l.locked,id:copy?duplicateId(l,groups):memberId(groupKey(l)),points:l.points.map(([x,y])=>[round1(x+tx),round1(y+ty)])}))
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
      if(!this.tablet&&!e.ctrlKey&&!e.metaKey&&['rect','oval','diamond','note'].includes(a.mode)){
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
        const quickAdd=!grab&&!resize&&!e.shiftKey&&!a.duplicate&&a.mode==='select'&&this.quickAddAt(p)
        const port=!grab&&!resize&&!quickAdd&&!e.shiftKey&&!a.duplicate&&a.mode==='select'&&this.portAt(p)
        if(grab){
          Object.assign(a,grab,{mode:'handle',line:{...grab.info.line,id:memberId(groupKey(grab.info.line))}})
          a.hidden.add(grab.info.line.id)
          const g=groupKey(grab.info.line)
          if(g){
            const lbl=this.board.lines.find(l=>l.text&&groupKey(l)===g)
            if(lbl){a.edgeLabel=lbl;a.hidden.add(lbl.id)}
          }
        }else if(resize){
          Object.assign(a,{mode:'resize',resizeHandle:resize.handle,origBox:resize.box,origLines:resize.lines})
          for(const l of resize.lines)a.hidden.add(l.id)
        }else if(quickAdd){
          Object.assign(a,{mode:'arrow',quickPort:quickAdd,quickClick:true,start:quickAdd.point})
          a.line={id:uid(),color:colors[this.prefs.ink],width:this.prefs.width,marker:false,points:[]}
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
        }else if(this.inSelection(p)){
          a.mode=this.selection().some(l=>l.locked)&&!a.duplicate?'toggle':'move'
        }else {
          this.selected.clear()
          const hit=a.mode==='select'&&this.hit(p,7)
          if(hit){
            this.selected.add(hit.id)
            a.mode=this.selection().some(l=>l.locked)&&!a.duplicate?'toggle':'move'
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
    if(a.mode==='text'||a.mode==='math'){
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
      const hlOnly=eraserHlOnly(this.board.plugin)
      const [x,y]=a.previous||p
      const n=clamp(Math.ceil(Math.hypot(p[0]-x,p[1]-y)/r),1,160)
      for(let i=1;i<=n;i++){
        const at=[x+(p[0]-x)*i/n,y+(p[1]-y)*i/n]
        for(const l of this.board.lines)if(!l.locked&&(!hlOnly||l.marker)&&!a.hidden.has(l.id)&&inside(strokeBounds(l),at,r+l.width/2)&&near(at,l,r))a.hidden.add(l.id)
      }
      a.previous=p
      if(count!==a.hidden.size)this.preview()
      return
    }
    if(a.mode==='connect'||paths.includes(a.mode)){
      if(a.quickClick&&a.quickPort){
        if(Math.hypot(p[0]-a.quickPort.trigger[0],p[1]-a.quickPort.trigger[1])<12*pxScale)return
        a.quickClick=false
      }
      const radius=(this.tablet?20:13)*pxScale
      const from=a.quickPort?{point:a.quickPort.point,key:a.quickPort.key}:a.noSnap?{point:a.start,key:'_'}:snap(this.board.lines,a.start,radius)
      let targetP=p
      a.guides=[];a.snapPorts=[];a.autoNode=null
      const to=a.noSnap?{point:targetP,key:'_'}:snap(this.board.lines,targetP,radius)
      if(a.quickPort&&to.key==='_'&&!e.altKey&&!a.noSnap){
        const dx=targetP[0]-from.point[0],dy=targetP[1]-from.point[1]
        if(Math.hypot(dx,dy)>=48){
          const src=a.quickPort.line,sb=bounds([src])
          const sw=Math.max(60,Math.round(sb.right-sb.left)),sh=Math.max(48,Math.round(sb.bottom-sb.top))
          const kind=src.points.length===81?'oval':isDiamondShape(src)?'diamond':'rect'
          const scx=Math.round((sb.left+sb.right)/2),scy=Math.round((sb.top+sb.bottom)/2)
          let nx1,ny1,nx2,ny2,entryPort,toPt
          if(Math.abs(dx)>=Math.abs(dy)){
            const ay=Math.abs(targetP[1]-scy)<=24?(a.guides[1]=scy,scy):targetP[1]
            ny1=Math.round(ay-sh/2);ny2=ny1+sh
            if(dx>=0){nx1=targetP[0];nx2=nx1+sw;entryPort=3;toPt=[nx1,Math.round(ny1+sh/2)]}
            else{nx2=targetP[0];nx1=nx2-sw;entryPort=1;toPt=[nx2,Math.round(ny1+sh/2)]}
          }else{
            const ax=Math.abs(targetP[0]-scx)<=24?(a.guides[0]=scx,scx):targetP[0]
            nx1=Math.round(ax-sw/2);nx2=nx1+sw
            if(dy>=0){ny1=targetP[1];ny2=ny1+sh;entryPort=0;toPt=[Math.round(nx1+sw/2),ny1]}
            else{ny2=targetP[1];ny1=ny2-sh;entryPort=2;toPt=[Math.round(nx1+sw/2),ny2]}
          }
          const nodePts=geometry(kind,[nx1,ny1],[nx2,ny2],this.height)
          if(nodePts.every(validPoint)){
            const newNode={id:uid(),color:src.color,width:src.width,marker:false,points:nodePts}
            if(src.fill)newNode.fill=src.fill
            if(src.rx)newNode.rx=src.rx
            if(src.dash)newNode.dash=src.dash
            a.autoNode={node:newNode,port:entryPort,point:toPt}
            to.point=toPt
            to.key=newNode.id+entryPort
          }
        }
      }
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
      let routeKind=this.prefs.route||'direct'
      if(routeKind==='step'&&a.quickPort&&(a.quickPort.index===0||a.quickPort.index===2))routeKind='stepV'
      a.line.points=a.mode==='connect'?geometry('arrow',from.point,to.point,this.height):
        routed(from.point,to.point,routeKind,a.quickPort?'end':this.prefs.heads??(a.mode==='arrow'?'end':'none'))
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
    if(this.board.plugin.options.pressure&&a.mode==='pen'&&a.pen&&penStyleName(this.board.plugin)==='fountain'){
      a.line.widths??=[]
      if(e.pressure>0){
        const pressure=clamp(e.pressure,0,1)
        // Smooth pressure, not the pointer location, to avoid pen-tip lag.
        a.pressure=this.tablet&&a.pressure!=null ? .55*pressure+.45*a.pressure:pressure
      }
      a.line.widths.push(a.pressure?clamp(Math.round(a.line.width*(.24+1.85*Math.pow(a.pressure,.88))),1,32):a.line.widths.at(-1)||a.line.width)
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
      const shaped=a.mode==='marker'?straightenHighlight(points):recognize(points,this.height)
      if(shaped===points)return
      delete a.line.widths; a.mode='snapped'
      a.line.points=shaped
      this.paintLive()
      if(this.tablet||a.line.marker)this.showToast(a.line.marker?tr('已拉直荧光笔','Straightened highlighter'):tr('已转为标准图形','Snapped to shape'))
    },a.mode==='marker'?380:460)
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
    if(a.mode==='math'){
      const hit=this.findText(a.start)
      if(hit?.latex)this.editMath(hit.points[0],hit)
      else this.editMath(a.start)
      return
    }
    if(a.mode==='lasso'){
      if(a.loop?.length>2){
        for(const l of this.board.lines){
          if(l.locked)continue
          const hits=l.points.filter(pt=>polygonContains(a.loop,pt)).length
          const ratio=l.points.length>=6&&!l.text&&!ports(l).length?.75:1
          if(hits/l.points.length>=ratio)this.selected.add(l.id)
        }
      }
      this.draw()
      return
    }
    if(a.mode==='select'){
      const box=bounds([{points:[a.start,a.end]}])
      const crossing=a.end[0]<a.start[0]
      for(const l of this.board.lines){
        if(l.locked)continue
        if(crossing?boxIntersectsLine(box,l):l.points.every(pt=>inside(box,pt,2)))this.selected.add(l.id)
      }
      this.draw()
      return
    }
    if(a.mode==='move'){
      if(!a.label&&a.end[0]===a.start[0]&&a.end[1]===a.start[1]){
        const hit=this.hit(a.start,a.touch?12:7)
        const now=Date.now()
        const hitRoute=hit&&routeInfo(hit)
        if(this.tablet&&a.pen&&hit&&this.lastTap?.id===hit.id&&now-this.lastTap.at<380&&(hit.text||ports(hit).length===4||!!hitRoute)){
          this.lastTap=null
          this.selected.clear()
          if(hit.latex)this.editMath(hit.points[0],hit)
          else this.editText(hitRoute?edgeLabelCenter(hitRoute):a.start.map(Math.round),hit.text?null:hit)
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
      const hlOnly=eraserHlOnly(this.board.plugin)
      for(const line of this.board.lines){
        if(line.text||line.locked||(hlOnly&&!line.marker))continue
        const pieces=cut(line,a.path,a.radius,box)
        if(pieces){remove.push(line);add.push(...pieces)}
      }
      if(remove.length){resumeInk();this.board.edit({remove,add})}
      else this.draw()
      return
    }
    if(a.mode==='note'){
      const dragDist=a.end?Math.hypot(a.end[0]-a.start[0],a.end[1]-a.start[1]):0
      if(dragDist<16){
        const cx=a.start[0],cy=a.start[1]
        const x1=clamp(Math.round(cx-100),-LIMIT,LIMIT-200),y1=clamp(Math.round(cy-80),-LIMIT,LIMIT-160)
        a.line.points=geometry('note',[x1,y1],[x1+200,y1+160],this.height)
      }
      if(a.line.points.length&&a.line.points.every(validPoint)){
        this.selected=new Set([a.line.id])
        this.board.edit({remove:[],add:[a.line]})
        this.draw()
        const nb=bounds([a.line])
        if(!this.board.diagnostic)this.editText([Math.round((nb.left+nb.right)/2),Math.round((nb.top+nb.bottom)/2)],a.line)
      }else this.draw()
      return
    }
    if(a.quickClick&&a.quickPort){
      this.spawnLinkedNode(a.quickPort.line,a.quickPort.index)
      return
    }
    if(a.autoNode?.node&&a.line.points.length){
      const added=[a.autoNode.node,a.line]
      this.selected=new Set([a.autoNode.node.id])
      this.board.edit({remove:[],add:added})
      this.showToast(tr('已新建相连节点 · 按 Enter 输入标签','Created linked node · Press Enter to label'))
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
    // Pad Apple Pencil smart tap: when tapping a structured object (formula/text/shape/connector)
    // or tapping blank canvas to dismiss an active selection, select/dismiss cleanly instead of dropping a stray dot.
    if(this.tablet&&a.pen&&(a.mode==='pen'||a.mode==='marker')&&a.line.points.length){
      const sb=bounds([a.line])
      const strokeSpan=Math.hypot(sb.right-sb.left,sb.bottom-sb.top)
      const now=Date.now()
      if(strokeSpan<6&&a.line.points.length<=5&&now-(a.startedAt||now)<320){
        const pt=a.line.points[0]
        const nearRecent=this.lastInkEnd&&now-this.lastInkEnd.at<1200&&Math.hypot(pt[0]-this.lastInkEnd.x,pt[1]-this.lastInkEnd.y)<48
        const r=10*this.pixelScale()
        let structured=null
        for(let i=this.board.lines.length-1;i>=0;i--){
          const l=this.board.lines[i]
          const ri=!l.text&&!ports(l).length?routeInfo(l):null
          if(!l.text&&ports(l).length!==4&&!l.link&&!(ri&&ri.heads&&ri.heads!=='none'))continue
          if(!inside(strokeBounds(l),pt,r+l.width/2))continue
          if(l.text||near(pt,l,r)||(ports(l).length&&polygonContains(l.points,pt))){structured=l;break}
        }
        if(structured&&!nearRecent){
          if(a.wasSelected?.has(structured.id)&&structured.text&&!structured.locked){
            this.selected.clear();this.draw()
            if(structured.latex)this.editMath(structured.points[0],structured)
            else this.editText(structured.points[0])
            return
          }
          this.selected=new Set([structured.id])
          this.draw()
          this.showToast(tr('已选中 · 点浮条编辑或直接续写','Selected · Tap bar to edit or keep writing'))
          return
        }
        if(!structured&&a.wasSelected?.size&&!nearRecent){
          this.draw()
          return
        }
      }
      const endPt=a.line.points.at(-1)
      this.lastInkEnd={at:now,x:endPt[0],y:endPt[1]}
    }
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
  showToast(text){
    if(!this.toastEl)return
    this.win.clearTimeout(this.toastTimer)
    this.toastEl.textContent=text
    this.toastEl.hidden=false
    this.toastTimer=this.win.setTimeout(()=>{if(this.toastEl)this.toastEl.hidden=true},1100)
  }
  closeContextMenu(){
    if(!this.ctxMenu)return
    if(this.ctxDismiss){
      this.root.ownerDocument.removeEventListener('pointerdown',this.ctxDismiss,true)
      this.root.ownerDocument.removeEventListener('keydown',this.ctxKey,true)
      this.ctxDismiss=this.ctxKey=null
    }
    this.ctxMenu.remove()
    this.ctxMenu=null
  }
  showContextMenu(clientX,clientY){
    if(!this.editing||this.tablet||!this.board.ready||this.active||this.textDialog?.open)return
    this.closeContextMenu()
    const rect=this.canvas.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const at=this.world((clientX-rect.left)*this.viewW/rect.width,(clientY-rect.top)*this.viewH/rect.height).map(Math.round)
    const hit=this.hit(at,7)
    if(hit){
      if(!this.selected.has(hit.id)){
        this.prefs.mode='select'
        this.selected=new Set([hit.id])
        this.draw()
      }
    }else if(!this.inSelection(at)){
      if(this.selected.size){this.selected.clear();this.draw()}
    }
    const items=this.selection(),hasSel=items.length>0,locked=hasSel&&items.some(l=>l.locked)
    const doc=this.root.ownerDocument
    const menu=this.ctxMenu=(this.hud||doc.body).createDiv({cls:'ii-ctx-menu',attr:{role:'menu'}})
    const add=(label,icon,hotkey,fn,cls='')=>{
      const btn=menu.createEl('button',{cls,attr:{type:'button',role:'menuitem'}})
      if(icon){const ic=btn.createEl('span',{cls:'ii-ctx-ic'});setIcon(ic,icon)}
      btn.createEl('span',{cls:'ii-ctx-lbl'}).textContent=label
      if(hotkey)btn.createEl('kbd').textContent=hotkey
      btn.onclick=()=>{this.closeContextMenu();fn();if(this.editing&&!this.tablet&&!this.textDialog&&!this.exportDialog&&this.root.isConnected)this.canvas.focus({preventScroll:true})}
    }
    const sep=()=>menu.createDiv({cls:'ii-ctx-sep'})
    const plugin=this.board.plugin
    if(hasSel){
      if(!locked){
        const route=this.selectedRoute()
        const hosts=items.filter(l=>ports(l).length===4),texts=items.filter(l=>l.text)
        const canEdit=!!route||(hosts.length===1&&(items.length===1||(items.length===2&&texts.length===1)))||(items.length===1&&texts.length===1)
        if(canEdit)add(tr('编辑标签','Edit label'),'type','Enter',()=>{
          if(route)this.editText(edgeLabelCenter(route),route.line)
          else if(hosts.length===1){const b=bounds([hosts[0]]);this.editText([Math.round((b.left+b.right)/2),Math.round((b.top+b.bottom)/2)],hosts[0])}
          else if(texts[0].latex)this.editMath(texts[0].points[0],texts[0])
          else this.editText(texts[0].points[0])
        })
        if(items.some(l=>!l.text&&!l.marker&&!ports(l).length))add(tr('AI 手写识别为 LaTeX 公式','Convert to LaTeX with AI'),'sigma','',()=>this.convertSelectionToMath())
      }
      add(tr('复制','Copy'),'copy','⌘C',()=>{
        plugin.objectClip={lines:structuredClone(this.selection()),path:this.board.path,index:0}
        this.showToast(tr('已复制 ','Copied ')+plugin.objectClip.lines.length)
      })
      if(!locked)add(tr('剪切','Cut'),'scissors','⌘X',()=>{
        plugin.objectClip={lines:structuredClone(this.selection()),path:this.board.path,index:0}
        this.transform(0,0,false,true)
      })
      add(tr('创建副本','Duplicate'),'copy-plus','⌘D',()=>this.transform(24,24,true))
      sep()
      if(!locked){
        const cnt=units(items).length
        if(cnt>=2)add(tr('组合','Group'),'group','⌘G',()=>this.arrange('group'))
        if(items.some(groupKey))add(tr('取消组合','Ungroup'),'ungroup','⇧⌘G',()=>this.arrange('ungroup'))
        if(this.board.lines.length>items.length){
          add(tr('置于顶层','Bring to front'),'bring-to-front','⇧]',()=>this.arrange('front'))
          add(tr('置于底层','Send to back'),'send-to-back','⇧[',()=>this.arrange('back'))
        }
      }
      add(locked?tr('解锁对象','Unlock'):tr('锁定对象','Lock'),locked?'unlock':'lock','⇧⌘L',()=>this.arrange('toggleLock'))
      add(tr('保存为模板','Save as template'),'bookmark-plus','',()=>this.library())
      add(tr('导出选区为图片','Export selection'),'download','',()=>this.exportBoard({selectionOnly:true}))
      if(!locked){
        sep()
        add(tr('删除','Delete'),'trash-2','Del',()=>this.transform(0,0,false,true),'ii-danger')
      }
    }else{
      if(plugin.objectClip?.lines?.length&&!this.board.waiting)add(tr('粘贴','Paste'),'clipboard-paste','⌘V',()=>this.pasteObjects())
      add(tr('新建便签','New sticky note'),'sticky-note','N',()=>{
        const x1=clamp(Math.round(at[0]-100),-LIMIT,LIMIT-200),y1=clamp(Math.round(at[1]-80),-LIMIT,LIMIT-160)
        const note={id:uid(),fill:'#fef3c7',rx:12,color:'#d97706',width:2,marker:false,points:geometry('note',[x1,y1],[x1+200,y1+160],this.height)}
        this.prefs.mode='select';this.selected=new Set([note.id])
        this.board.edit({remove:[],add:[note]});this.draw()
        this.editText([x1+100,y1+80],note)
      })
      add(tr('新建文本框','New text'),'type','T',()=>this.editText(at))
      add(tr('插入 LaTeX 公式','Insert LaTeX formula'),'sigma','M',()=>this.editMath(at))
      sep()
      add(tr('适应全部','Fit all'),'scan','⌘1',()=>this.fit())
      add(tr('重置缩放 100%','Zoom to 100%'),'maximize-2','⌘0',()=>{const c={x:this.viewW/2,y:this.viewH/2};this.zoomTo(1,c,c)})
      add(this.dark?tr('切换浅色纸张','Light paper'):tr('切换深色画布','Dark canvas'),this.dark?'sun':'moon','',()=>this.themeBtn.click())
      add(tr('导出或复制图片','Export or copy image'),'download','',()=>this.exportBoard())
    }
    const vp=this.viewport.getBoundingClientRect()
    const mw=menu.offsetWidth||204,mh=menu.offsetHeight||240
    const left=clamp(Math.round(clientX-vp.left),8,Math.max(8,vp.width-mw-8))
    const top=clamp(Math.round(clientY-vp.top),8,Math.max(8,vp.height-mh-8))
    menu.style.left=left+'px'
    menu.style.top=top+'px'
    for(const name of ['pointerdown','mousedown','click','contextmenu'])menu.addEventListener(name,e=>e.stopPropagation())
    this.ctxDismiss=e=>{if(!menu.contains(e.target))this.closeContextMenu()}
    this.ctxKey=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();this.closeContextMenu()}}
    doc.addEventListener('pointerdown',this.ctxDismiss,true)
    doc.addEventListener('keydown',this.ctxKey,true)
  }
  updateSelectionBar(selectedLines){
    if(!this.selBar)return
    const locked=selectedLines.some(l=>l.locked)
    const show=this.editing&&!this.active&&!this.board.waiting&&!this.textDialog?.open&&selectedLines.length>0&&(!this.selectedRoute()||locked)
    this.selBar.hidden=!show
    if(!show)return
    const count=units(selectedLines).length
    const fillables=selectedLines.filter(l=>ports(l).length===4)
    const rects=selectedLines.filter(isRectShape)
    const strokes=selectedLines.filter(l=>!l.text&&!l.marker)
    const texts=selectedLines.filter(l=>l.text)
    const hasEmbeddedText=texts.length===1&&(selectedLines.length===1||(selectedLines.length===2&&fillables.length===1))
    const canEditOne=!locked&&(!!this.selectedRoute()||(fillables.length===1&&(selectedLines.length===1||(selectedLines.length===2&&texts.length===1)))||(selectedLines.length===1&&texts.length===1))
    this.selEdit.hidden=!canEditOne
    this.selSwatches.forEach(btn=>{btn.hidden=locked})
    this.selFillDots.hidden=locked||!fillables.length
    if(fillables.length){
      const curFill=fillables[0].fill||''
      this.selFillDotBtns.forEach(([val,btn,dot])=>{
        btn.setAttribute('aria-pressed',String(curFill===val))
        if(val)dot.style.backgroundColor=displayFill(val,this.dark)
      })
    }
    this.selRxPills.hidden=locked||!rects.length
    if(rects.length){
      const curRx=rects[0].rx||0
      this.selRxPillBtns.forEach(([val,btn])=>btn.setAttribute('aria-pressed',String(curRx===val)))
    }
    const strokeWVal=strokes.length&&[2,4,8].includes(strokes[0].width)?strokes[0].width:4
    this.selWidth.hidden=locked||!strokes.length||this.tablet
    this.selWidthPills.hidden=locked||!strokes.length||!this.tablet
    if(strokes.length){
      this.selWidth.value=String(strokeWVal)
      this.selWidthPillBtns.forEach(([w,b])=>b.setAttribute('aria-pressed',String(w===strokeWVal)))
    }
    this.selFontSize.hidden=locked||!hasEmbeddedText||this.tablet
    this.selSizePills.hidden=locked||!hasEmbeddedText||!this.tablet
    if(hasEmbeddedText)this.selFontSize.value=String(texts[0].size)
    this.selAlignLeft.hidden=this.selAlignCenter.hidden=this.selAlignTop.hidden=locked||this.tablet||count<2
    this.selSpaceX.hidden=locked||this.tablet||count<3
    const canLayer=!locked&&!this.tablet&&this.board.lines.length>selectedLines.length
    this.selFront.hidden=this.selBack.hidden=!canLayer
    this.selGroup.hidden=locked||count<2
    this.selUngroup.hidden=locked||!selectedLines.some(groupKey)
    this.selMath.hidden=locked||!selectedLines.some(l=>!l.text&&!l.marker&&!ports(l).length)
    this.selDelete.hidden=locked
    this.selSave.hidden=locked||this.tablet
    this.selLock.setAttribute('aria-pressed',String(locked))
    this.selLock.title=locked?tr('解锁对象','Unlock'):tr('锁定对象','Lock')
    this.selLock.setAttribute('aria-label',this.selLock.title)
    if(this.lastLockIcon!==locked){
      this.lastLockIcon=locked
      setIcon(this.selLock,locked?'unlock':'lock')
    }
    const rect=this.viewport.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const box=bounds(selectedLines)
    const cx=((box.left+box.right)/2-this.x)*this.zoom*rect.width/this.viewW
    const topY=(box.top-this.y)*this.zoom*rect.height/this.viewH
    const botY=(box.bottom-this.y)*this.zoom*rect.height/this.viewH
    const full=!!(this.parent||this.companion||this.fullscreenDialog)
    const dock=this.tablet&&full?padDockPos(this.board.plugin):'bottom'
    const sidePad=this.drawerMode||this.moreOpen?330:76
    const leftSafe=this.tablet?(dock==='left'&&!this.zenMode?sidePad:12):60
    const rightSafe=this.tablet?(dock==='right'&&!this.zenMode?sidePad:12):10
    const topSafe=this.tablet?(full?72:8):54
    const botSafe=this.tablet?(full?(dock==='bottom'&&!this.zenMode?96:16):8):54
    this.selBar.style.maxWidth=Math.max(180,Math.round(rect.width-leftSafe-rightSafe))+'px'
    const bw=this.selBar.offsetWidth||280,bh=this.selBar.offsetHeight||44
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
    this.moreOpen=false
    if(tablet){
      this.shapeGroup.replaceChildren(...tools('rect','oval','diamond','note','line','curve','arrow','connect','auto'))
      this.common.replaceChildren(...tools('erase','cut','text','math'))
      this.inkGroup.replaceChildren(...tools('pen','marker'))
      this.extra.replaceChildren(...tools('pan'),this.paperBtn,this.zoomOutBtn,this.zoomBtn,this.zoomInBtn,this.minimapBtn,this.themeBtn,this.exportBtn,this.tabletBtn,this.templates)
      this.quick.replaceChildren(...tools('select','lasso'),this.inkGroup,...tools('erase'),this.shapeTab,...tools('text','math'),this.styleBtn,this.moreBtn)
      this.finishGroup.replaceChildren(this.fitBtn,this.palmBtn,this.dockPosBtn,this.zenBtn,...(this.expandBtn?[this.expandBtn]:[]),this.done)
      this.bar.replaceChildren(this.historyGroup,this.padSlots,this.finishGroup)
      if(this.parent||this.companion){
        this.popBody.replaceChildren(this.extra,this.shapeGroup,this.actions,this.radii,this.palette,this.widths)
        this.optionStrip.replaceChildren(this.padPopover,this.quick)
      }else{
        this.optionStrip.replaceChildren(this.extra,this.shapeGroup,this.actions,this.radii,this.palette,this.widths,this.quick)
      }
    }else{
      // Streamlined desktop left rail (14 core mouse/keyboard tools fit cleanly on 13" laptops; L hotkey still activates lasso).
      this.shapeGroup.replaceChildren(...tools('rect','oval','diamond','note','line','curve','arrow'))
      this.common.replaceChildren(...tools('erase','text','math'))
      this.viewGroup.replaceChildren(this.paperBtn,this.zoomOutBtn,this.zoomBtn,this.zoomInBtn,this.fitBtn,this.minimapBtn,this.themeBtn,this.exportBtn,this.tabletBtn,this.templates)
      this.tabs.appendChild(this.shapeTab)
      this.navigation.replaceChildren(...tools('select','pan'))
      this.inkGroup.replaceChildren(...tools('pen','marker'))
      this.toolStrip.replaceChildren(this.navigation,this.shapeGroup,this.common,this.inkGroup)
      this.finishGroup.replaceChildren(this.helpBtn,this.zenBtn,...(this.expandBtn?[this.expandBtn]:[]),this.done)
      this.bar.replaceChildren(this.toolStrip,this.finishGroup)
      this.palette.insertBefore(this.widths,this.favorites)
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
      if(!tablet&&p.mode==='cut')p.mode='erase'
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
    const shapeIconMap={rect:'square',oval:'circle',diamond:'diamond',note:'sticky-note',line:'minus',arrow:'move-up-right',curve:'spline',connect:'workflow',auto:'wand-2'}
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
    this.size.hidden=true
    this.zoomOutBtn.hidden=this.zoomInBtn.hidden=this.minimapBtn.hidden=tablet
    this.minimapBtn.setAttribute('aria-pressed',String(!!this.minimapEnabled))
    const showStyle=fullPad?popMode==='style':!this.moreOpen
    const showEraser=fullPad?popMode==='eraser':!this.moreOpen
    this.widths.hidden=tablet?(!showStyle||!['pen','marker','auto',...shapes,'connect'].includes(p.mode)):!['pen','marker',...shapes].includes(p.mode)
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
    const hlOnly=eraserHlOnly(b.plugin)
    const isEraserMode=p.mode==='erase'||p.mode==='cut'
    const penStyle=penStyleName(b.plugin)
    const showSlots=fullPad&&!this.zenMode&&this.pathsBar.hidden&&(inkTool(p.mode)||isShapeMode||isEraserMode)
    this.padSlots.hidden=!showSlots
    if(showSlots){
      this.slotStyle.hidden=isEraserMode
      this.slotEraser.hidden=!isEraserMode
      if(!isEraserMode){
        this.slotSwatches.forEach((btn,i)=>{
          const label=marker?[t('柠檬黄'),t('天蓝'),t('粉色'),t('薄荷绿')][i]:pens[i]
          btn.title=label
          btn.setAttribute('aria-label',tr('快捷 · ','Quick · ')+label)
          btn.firstElementChild.style.backgroundColor=marker?markers[i]:displayColor(colors[i],this.dark)
          mark(btn,(marker?p.marker:activeInk)===i)
        })
        this.slotWidths.forEach((btn,i)=>mark(btn,[2,4,8][i]===width))
        this.slotPenStyle.hidden=p.mode!=='pen'||!b.plugin.options.pressure
        if(!this.slotPenStyle.hidden){
          this.slotPenStyle.textContent=penStyle==='ballpoint'?tr('圆珠','Ball'):tr('钢笔','Fnt')
          this.slotPenStyle.title=penStyle==='ballpoint'?tr('当前：圆珠笔（点击切换钢笔）','Ballpoint (tap for Fountain)'):tr('当前：钢笔压感（点击切换圆珠笔）','Fountain (tap for Ballpoint)')
          mark(this.slotPenStyle,penStyle==='fountain')
        }
      }else{
        mark(this.slotStrokeErase,p.mode==='erase')
        mark(this.slotPartialErase,p.mode==='cut')
        mark(this.slotHlOnly,hlOnly)
      }
    }
    this.selSwatches.forEach((btn,i)=>{btn.firstElementChild.style.backgroundColor=displayColor(colors[i],this.dark)})
    for(const [mode,btn] of this.tools){
      const on=tablet
        ?(!this.moreOpen&&(p.mode===mode||(mode==='erase'&&p.mode==='cut')))
        :(p.mode===mode)
      mark(btn,on)
    }
    this.radii.hidden=tablet?(!isEraserMode||!showEraser):!isEraserMode
    this.radiiLabel.hidden=tablet||p.mode!=='cut'
    this.eraserSwitch.hidden=!tablet
    this.autoResumeBtn.hidden=!tablet
    this.hlOnlyBtn.hidden=false
    mark(this.autoResumeBtn,b.plugin.options.autoResume===true)
    mark(this.hlOnlyBtn,hlOnly)
    mark(this.strokeEraserOpt,p.mode==='erase')
    mark(this.partialEraserOpt,p.mode==='cut')
    this.radiusButtons.forEach((btn,i)=>{
      btn.hidden=p.mode!=='cut'
      mark(btn,b.plugin.eraserRadius===[7,14,24][i])
    })
    this.favorites.hidden=!tablet||!['pen','marker'].includes(p.mode)
    if(!this.favorites.hidden)this.showPens()
    this.penStyleSwitch.hidden=!tablet||p.mode!=='pen'||!b.plugin.options.pressure
    mark(this.fountainOpt,penStyle==='fountain')
    mark(this.ballpointOpt,penStyle==='ballpoint')
    if(this.padNav){
      this.padNav.hidden=!fullPad||!!this.zenMode||!!b.diagnostic
      if(!this.padNav.hidden&&this.padModeBtn){
        const selMode=p.mode==='select'||p.mode==='lasso'
        this.padModeBtn.textContent=selMode?tr('选择中','Select'):p.mode==='marker'?tr('荧光笔','Marker'):p.mode==='erase'||p.mode==='cut'?tr('橡皮','Erase'):p.mode==='math'?tr('公式','Math'):p.mode==='text'?tr('文字','Text'):tr('画笔中','Pen')
        mark(this.padModeBtn,selMode)
      }
    }
    this.palette.hidden=['select','lasso','cut','math'].includes(p.mode)||tablet&&(!showStyle||['erase','cut','pan','math'].includes(p.mode))
    this.dashBtn.hidden=!selected&&!shapes.includes(p.mode)&&!['connect','auto'].includes(p.mode)
    this.dashBtn.value=String((selected?selected.line.dash:p.dash)||0)
    const showFill=['rect','oval','diamond','note'].includes(p.mode)
    this.fillBtn.hidden=true
    this.fillBtn.value=p.fill||''
    this.fillDotsWrap.hidden=!showFill
    if(showFill){
      for(const [val,btn,dot] of this.fillDotBtns){
        if(val)dot.style.backgroundColor=displayFill(val,this.dark)
        mark(btn,(p.fill||'')===val)
      }
    }
    this.rxBtn.hidden=!['rect','note'].includes(p.mode)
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
    const cur=!this.editing?'default':p.mode==='pan'?'grab':p.mode==='text'?'text':p.mode==='select'||p.mode==='math'?'default':'crosshair'
    if(this.lastCursor!==cur){this.lastCursor=cur;this.canvas.style.setProperty('--ii-cursor',cur)}
  }
  onunload() {
    this.closeContextMenu?.()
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
    if(this.active?.mode==='text'||this.active?.mode==='math')this.abort();else this.finish()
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
// Formula Studio modal: infinite camera-panned formula canvas, AST circle-to-rewrite & local zero-AI char preview.
Object.assign(Panel.prototype, {
  convertSelectionToMath(){
    const items=this.selection().filter(l=>!l.text&&!l.marker&&!l.locked&&!ports(l).length)
    if(!items.length||this.board.waiting)return
    const box=bounds(items)
    const center=[Math.round((box.left+box.right)/2),Math.round((box.top+box.bottom)/2)]
    this.editMath(center,null,items)
  },
  editMath(at,old=null,sourceStrokes=null,opts={}){
    if(this.textDialog)return
    const b=this.board
    if(old?.locked){this.showToast(tr('对象已锁定，请先解锁','Object is locked. Unlock first.'));return}
    const ai=sourceStrokes?.length?loadMathAiConfig(b.plugin):null
    if(sourceStrokes?.length&&!ai){
      this.showToast(tr('请先在 Sketchleaf 设置 → LaTeX 手写识别中配置 AI 服务','Configure an AI service in Sketchleaf settings → LaTeX handwriting recognition first'))
      return
    }
    const isPad=!!this.tablet
    const d=this.textDialog=this.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog ii-text ii-math-dialog'+(isPad?' ii-math-tablet':'')})
    d.setAttribute('aria-label',tr('LaTeX 公式','LaTeX formula'))
    const cleanup=()=>{
      this.win.clearTimeout(localTimer);localTimer=null
      if(this.textDialog===d)this.textDialog=null
      d.remove()
      if(this.prefs.mode==='math'){this.prefs.mode='select';this.draw()}
    }
    const dismiss=()=>{if(d.open)d.close();cleanup()}
    d.onclose=cleanup
    let padOpen=!!opts?.scratchpad||(isPad&&!sourceStrokes?.length)
    let codeOpen=!isPad||!!sourceStrokes?.length
    const cfgNow=loadMathAiConfig(b.plugin)
    const head=d.createDiv({cls:'ii-math-head'})
    const headLeft=head.createDiv({cls:'ii-math-head-left'})
    headLeft.createEl('h3').textContent=sourceStrokes?.length?tr('手写公式识别','Handwritten Math'):isPad?tr('公式画板','Formula Studio'):tr('LaTeX 公式','LaTeX formula')
    const badge=headLeft.createEl('span',{cls:'ii-math-badge'})
    badge.textContent=cfgNow?(cfgNow.provider==='mathpix'?'Mathpix':cfgNow.model):tr('离线手写','Offline')
    const headRight=head.createDiv({cls:'ii-math-head-right'})
    let codeToggleBtn=null
    if(isPad&&!sourceStrokes?.length){
      codeToggleBtn=headRight.createEl('button',{cls:'ii-math-icon-btn',attr:{type:'button','aria-label':tr('切换键盘代码微调','Toggle LaTeX keyboard editor'),title:tr('键盘微调 LaTeX 代码','Keyboard LaTeX editor')}})
      setIcon(codeToggleBtn,'keyboard')
      if(!codeToggleBtn.querySelector('svg'))codeToggleBtn.textContent='⌨'
    }
    let padToggle=null
    if(!sourceStrokes?.length&&!isPad){
      padToggle=headRight.createEl('button',{cls:'ii-math-pad-toggle',attr:{type:'button'}})
    }
    const closeIconBtn=headRight.createEl('button',{cls:'ii-math-icon-btn',attr:{type:'button','aria-label':t('取消'),title:t('取消')}})
    setIcon(closeIconBtn,'x')
    closeIconBtn.onclick=dismiss
    // Stage 1: Interactive Formula Preview Card (shown once a formula exists; ONLY entry point for circle-to-rewrite).
    const stage=d.createDiv({cls:'ii-math-stage'})
    const previewWrap=stage.createDiv({cls:'ii-math-preview'})
    const PREV_W=720
    let prevH=108
    const previewCanvas=previewWrap.createEl('canvas',{cls:'ii-math-preview-canvas',attr:{width:String(PREV_W*2),height:String(prevH*2),'aria-label':tr('公式预览（用笔圈选局部可重写）','Formula preview (circle any part to rewrite)')}})
    const previewCtx=previewCanvas.getContext('2d')
    const prevStrip=stage.createDiv({cls:'ii-math-prev-strip',attr:{hidden:''}})
    prevStrip.createEl('span',{cls:'ii-math-prev-tag'}).textContent=tr('改前','Before')
    const PREV_MINI_W=460,PREV_MINI_H=34
    const prevMiniCanvas=prevStrip.createEl('canvas',{cls:'ii-math-prev-mini',attr:{width:String(PREV_MINI_W*2),height:String(PREV_MINI_H*2),'aria-label':tr('修改前公式预览','Previous formula preview')}})
    const prevMiniCtx=prevMiniCanvas.getContext('2d')
    const patchUndoBtn=prevStrip.createEl('button',{attr:{type:'button'}})
    patchUndoBtn.textContent=tr('撤销','Undo')
    const patchBar=stage.createDiv({cls:'ii-math-patch-bar',attr:{hidden:''}})
    const patchOps=patchBar.createDiv({cls:'ii-math-patch-ops',attr:{hidden:''}})
    const mkOpBtn=(op,zh,en)=>{
      const btn=patchOps.createEl('button',{attr:{type:'button','data-op':op}})
      btn.textContent=tr(zh,en)
      return btn
    }
    const opReplaceBtn=mkOpBtn('replace','替换','Replace')
    const opBeforeBtn=mkOpBtn('before','前插','Before')
    const opAfterBtn=mkOpBtn('after','后插','After')
    const patchLabel=patchBar.createEl('span',{cls:'ii-math-patch-label'})
    const patchDeleteBtn=patchBar.createEl('button',{cls:'ii-math-patch-del',attr:{type:'button',hidden:''}})
    patchDeleteBtn.textContent=tr('删除选中','Delete part')
    const patchCancelBtn=patchBar.createEl('button',{attr:{type:'button',hidden:''}})
    patchCancelBtn.textContent=tr('取消','Cancel')
    const statusRow=d.createDiv({cls:'ii-math-status',attr:{hidden:''}})
    // Stage 2: Camera-panned Infinite Handwriting / Local Rewrite Studio (Apple Pencil draws/erases, 1 finger pans smoothly).
    const VIEW_W=760,VIEW_H=isPad?248:200
    let padW=VIEW_W,padH=VIEW_H
    const padWrap=d.createDiv({cls:'ii-math-pad-wrap'})
    const studio=padWrap.createDiv({cls:'ii-math-studio'})
    const padCanvas=studio.createEl('canvas',{cls:'ii-math-pad',attr:{width:String(padW*2),height:String(padH*2),'aria-label':tr('手写公式画布','Handwriting formula canvas')}})
    padCanvas.classList.toggle('ii-dark-preview',!!this.dark)
    const padCtx=padCanvas.getContext('2d')
    const syncPadSize=()=>{
      const r=padCanvas.getBoundingClientRect()
      const nw=r.width>=60?Math.round(r.width):padW
      const nh=r.height>=60?Math.round(r.height):padH
      if(nw!==padW||nh!==padH){
        padW=nw;padH=nh
        padCanvas.width=padW*2;padCanvas.height=padH*2
        return true
      }
      return false
    }
    const padHud=studio.createDiv({cls:'ii-math-pad-hud'})
    const padHint=padHud.createEl('span')
    const padRestoreBtn=padHud.createEl('button',{attr:{type:'button',hidden:''}})
    padRestoreBtn.textContent=tr('原笔迹','Original ink')
    const padCenterBtn=padHud.createEl('button',{attr:{type:'button',hidden:''}})
    padCenterBtn.textContent=tr('回到笔迹','Center')
    // Live local character/symbol recognition preview strip (shown during local replace/insert for instant zero-AI adoption).
    const localBar=padWrap.createDiv({cls:'ii-math-local-bar',attr:{hidden:''}})
    const localTag=localBar.createEl('span',{cls:'ii-math-local-tag'})
    const localList=localBar.createDiv({cls:'ii-math-local-list'})
    const padBar=padWrap.createDiv({cls:'ii-math-pad-bar'})
    const segGroup=padBar.createDiv({cls:'ii-math-seg'})
    const segBtn=(icon,text)=>{
      const btn=segGroup.createEl('button',{attr:{type:'button','aria-label':text}})
      const ic=btn.createEl('span',{cls:'ii-btn-ic'});setIcon(ic,icon)
      btn.createEl('span').textContent=text
      return btn
    }
    const padPenBtn=segBtn('pen-tool',tr('画笔','Pen'))
    const padEraseBtn=segBtn('eraser',tr('橡皮','Erase'))
    const histGroup=padBar.createDiv({cls:'ii-math-hist'})
    const histBtn=(icon,title)=>{
      const btn=histGroup.createEl('button',{attr:{type:'button','aria-label':title,title}})
      setIcon(btn,icon)
      return btn
    }
    const padUndoBtn=histBtn('undo-2',tr('撤销','Undo'))
    const padRedoBtn=histBtn('redo-2',tr('重做','Redo'))
    const padClearBtn=histBtn('trash-2',tr('清空','Clear'))
    const padSendBtn=padBar.createEl('button',{cls:'ii-math-send',attr:{type:'button'}})
    // State: active strokes (handwriting or local rewrite), archived original ink, camera pan, AST hits & LaTeX undo.
    let padStrokes=[],padUndo=[],padRedo=[],savedInkStrokes=[]
    let patchStrokes=[],patchUndo=[],patchRedo=[]
    let padPanX=0,padPanY=0,padTool='pen',padActive=null,padFingerPan=null,padPenSeen=false,padLastPenAt=0,padBusy=false,padRecognized=false,reqSeq=0,padInsertInkBtn=null,patchEnteredAt=0,localTimer=null
    let previewHits=[],previewLasso=null,patchRange=null,patchOp='replace',latexUndo=[]
    const activeStrokes=()=>patchRange?patchStrokes:padStrokes
    const setActiveStrokes=next=>{if(patchRange)patchStrokes=next;else padStrokes=next}
    const activeUndo=()=>patchRange?patchUndo:padUndo
    const activeRedo=()=>patchRange?patchRedo:padRedo
    const clearActiveRedo=()=>{if(patchRange)patchRedo=[];else padRedo=[]}
    // Stage 3: Raw LaTeX keyboard editor (always visible on Desktop; toggleable via keyboard button on Pad).
    const codeBox=d.createDiv({cls:'ii-math-code'})
    const input=codeBox.createEl('textarea',{attr:{'aria-label':'LaTeX',placeholder:tr('输入或修改 LaTeX，例如 \\begin{cases} x & x\\ge 0 \\\\ -x & x<0 \\end{cases}','Enter or refine LaTeX, e.g. \\frac{a+b}{2}'),rows:isPad?2:3,maxlength:2000}})
    input.value=old?.latex||''
    let userEdited=false
    const markEdited=()=>{userEdited=true}
    const insertSnippet=snippet=>{
      markEdited()
      const s=input.selectionStart??input.value.length,e=input.selectionEnd??s
      input.value=input.value.slice(0,s)+snippet+input.value.slice(e)
      const pos=snippet.indexOf('{}')>=0?s+snippet.indexOf('{}')+1:s+snippet.length
      input.focus();input.setSelectionRange(pos,pos)
      patchRange=null
      renderPreview()
    }
    const mathGroups=[
      {id:'basic',zh:'常用',en:'Basic',items:[
        ['a/b','\\frac{}{}'],['√','\\sqrt{}'],['ⁿ√','\\sqrt[n]{}'],['x²','^{2}'],['xⁿ','^{}'],['xᵢ','_{}'],
        ['( )','\\left(  \\right)'],['{ }','\\left\\{  \\right\\}'],['±','\\pm '],['×','\\times '],['·','\\cdot '],['≠','\\neq '],['≤','\\le '],['≥','\\ge '],['≈','\\approx '],['→','\\to '],['∞','\\infty ']
      ]},
      {id:'calc',zh:'微积分与希腊',en:'Calculus & Greek',items:[
        ['∑','\\sum_{i=1}^{n} '],['∏','\\prod_{i=1}^{n} '],['∫','\\int_{a}^{b} '],['∮','\\oint '],['lim','\\lim_{x \\to \\infty} '],
        ['∂/∂x','\\frac{\\partial }{\\partial x}'],['d/dx','\\frac{d}{dx}'],['∇','\\nabla '],['α','\\alpha '],['β','\\beta '],['θ','\\theta '],['λ','\\lambda '],['π','\\pi '],['σ','\\sigma '],['Δ','\\Delta ']
      ]},
      {id:'it',zh:'IT 与逻辑',en:'CS & Logic',items:[
        ['O(n log n)','O(n \\log n)'],['O(n²)','O(n^{2})'],['O(1)','O(1)'],['log₂','\\log_{2} '],['mod','\\bmod '],
        ['⌊x⌋','\\lfloor x \\rfloor'],['⌈x⌉','\\lceil x \\rceil'],['∈','\\in '],['∉','\\notin '],['⊂','\\subset '],['∪','\\cup '],['∩','\\cap '],['∀','\\forall '],['∃','\\exists '],['⇒','\\Rightarrow '],['⇔','\\Leftrightarrow ']
      ]},
      {id:'tpl',zh:'常用模板',en:'Templates',items:[
        [tr('分段函数','Piecewise'),'f(x) = \\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}'],
        [tr('2×2 矩阵','Matrix'),'\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}'],
        [tr('求根公式','Quadratic'),'x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}'],
        [tr('勾股定理','Pythagorean'),'a^{2} + b^{2} = c^{2}'],
        [tr('等比求和','Geometric sum'),'\\sum_{i=0}^{n} q^{i} = \\frac{1 - q^{n+1}}{1 - q}'],
        [tr('欧拉公式','Euler'),'e^{i\\pi} + 1 = 0'],
        [tr('高斯积分','Gaussian'),'\\int_{-\\infty}^{\\infty} e^{-x^{2}} dx = \\sqrt{\\pi}'],
        [tr('贝叶斯','Bayes'),'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}'],
        [tr('主定理','Master thm'),'T(n) = aT\\left(\\frac{n}{b}\\right) + f(n)']
      ]}
    ]
    const chips=codeBox.createDiv({cls:'ii-math-chips'+(isPad?' ii-math-chips-pad':'')})
    if(!isPad){
      const tabs=codeBox.createDiv({cls:'ii-math-tabs'})
      codeBox.insertBefore(tabs,chips)
      let activeGroup=mathGroups[0].id
      const renderChips=()=>{
        const g=mathGroups.find(item=>item.id===activeGroup)||mathGroups[0]
        chips.replaceChildren()
        for(const [lbl,snippet] of g.items){
          const chip=chips.createEl('button',{attr:{type:'button'}})
          chip.textContent=lbl
          chip.onclick=()=>insertSnippet(snippet)
        }
      }
      const tabBtns=mathGroups.map(g=>{
        const btn=tabs.createEl('button',{attr:{type:'button','aria-pressed':String(g.id===activeGroup)}})
        btn.textContent=tr(g.zh,g.en)
        btn.onclick=()=>{
          activeGroup=g.id
          tabBtns.forEach((b,idx)=>b.setAttribute('aria-pressed',String(mathGroups[idx].id===activeGroup)))
          renderChips()
        }
        return btn
      })
      renderChips()
    }else{
      for(const [lbl,snippet] of [
        ['a/b','\\frac{}{}'],['√','\\sqrt{}'],['x²','^{2}'],['xᵢ','_{i}'],['{ }','\\left\\{  \\right\\}'],
        [tr('分段','Cases'),'\\begin{cases}  \\\\  \\end{cases}'],['∑','\\sum_{i=1}^{n} '],['∫','\\int_{a}^{b} '],['π','\\pi '],['→','\\to ']
      ]){
        const chip=chips.createEl('button',{attr:{type:'button'}})
        chip.textContent=lbl
        chip.onclick=()=>insertSnippet(snippet)
      }
    }
    let mathSize=old?.size||32
    let mathColor=old?.color||colors[this.prefs.ink]
    const footer=d.createDiv({cls:'ii-math-footer'})
    const styleBar=footer.createDiv({cls:'ii-math-style-bar'})
    const colorDots=styleBar.createDiv({cls:'ii-color-dots'})
    const colorBtns=colors.map((c,i)=>{
      const btn=colorDots.createEl('button',{attr:{type:'button','aria-label':pens[i],title:pens[i],'aria-pressed':String(mathColor===c)}})
      btn.createEl('span').style.backgroundColor=displayColor(c,this.dark)
      btn.onclick=()=>{
        mathColor=c
        colorBtns.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
        renderPreview()
        if(padOpen)drawPad()
      }
      return btn
    })
    const sizeGroup=styleBar.createDiv({cls:'ii-pill-group'})
    const mathSizes=isPad?[[24,tr('小','S')],[32,tr('中','M')],[40,tr('大','L')],[56,tr('特大','XL')]]:[[24,'24'],[32,'32'],[40,'40'],[56,'56'],[72,'72']]
    const sizeBtns=mathSizes.map(([sz,lbl])=>{
      const btn=sizeGroup.createEl('button',{attr:{type:'button','aria-label':sz+' px','aria-pressed':String(mathSize===sz)}})
      btn.textContent=lbl
      btn.onclick=()=>{
        mathSize=sz
        sizeBtns.forEach(([v,b])=>b.setAttribute('aria-pressed',String(v===sz)))
        renderPreview()
      }
      return [sz,btn]
    })
    const renderBeforePreview=()=>{
      const prevTex=latexUndo.at(-1)
      prevStrip.hidden=!prevTex
      if(!prevTex)return
      const col=displayColor(mathColor,this.dark)
      prevMiniCtx.setTransform(2,0,0,2,0,0)
      prevMiniCtx.clearRect(0,0,PREV_MINI_W,PREV_MINI_H)
      const pm=measureMath(prevMiniCtx,prevTex,20)
      const sc=Math.min(1,(PREV_MINI_W-12)/Math.max(1,pm.w),(PREV_MINI_H-6)/Math.max(1,pm.h))
      const dw=pm.w*sc,dh=pm.h*sc
      prevMiniCtx.save()
      prevMiniCtx.globalAlpha=0.72
      prevMiniCtx.translate(4,(PREV_MINI_H-dh)/2)
      prevMiniCtx.scale(sc,sc)
      paintMath(prevMiniCtx,{latex:prevTex,size:20,points:[[0,0],[pm.w,pm.h]]},col,()=>renderBeforePreview())
      prevMiniCtx.restore()
    }
    const renderPreview=()=>{
      const tex=input.value.trim(),sz=mathSize,col=displayColor(mathColor,this.dark),dark=!!this.dark
      const hideStage=!tex&&!latexUndo.length&&padOpen&&isPad
      stage.hidden=hideStage
      padCanvas.classList.toggle('ii-math-pad-tall',hideStage)
      previewWrap.classList.toggle('ii-dark-preview',dark)
      previewHits=[]
      if(hideStage){syncPatchBar();return}
      const m=tex?measureMath(previewCtx,tex,sz):{w:0,h:0}
      const nextH=tex&&m.h>88?152:108
      if(prevH!==nextH){
        prevH=nextH
        previewCanvas.height=prevH*2
        previewCanvas.style.height=prevH+'px'
      }
      previewCtx.setTransform(2,0,0,2,0,0)
      previewCtx.clearRect(0,0,PREV_W,prevH)
      if(!tex){
        previewCtx.fillStyle=dark?'rgba(226,232,240,0.36)':'rgba(71,85,105,0.44)'
        previewCtx.font='14px -apple-system, BlinkMacSystemFont, sans-serif'
        previewCtx.textAlign='center';previewCtx.textBaseline='middle'
        previewCtx.fillText(latexUndo.length?tr('公式已清空 · 可点下方「撤销」恢复，或在画布重写','Formula cleared · Tap Undo below or write a new formula'):tr('输入 LaTeX 公式将在此处实时预览','Live formula preview'),PREV_W/2,prevH/2)
        renderBeforePreview()
        syncPatchBar()
        return
      }
      const scale=Math.min(1.15,(PREV_W-40)/Math.max(1,m.w),(prevH-20)/Math.max(1,m.h))
      const dw=m.w*scale,dh=m.h*scale,ox=(PREV_W-dw)/2,oy=(prevH-dh)/2
      // Align dry-run AST hit boxes to the actual rendered rectangle (MathJax or native layout) — never paints onto previewCtx!
      const mj=getMathImage(tex,col,sz,()=>renderPreview())
      let rx=ox,ry=oy,rw=dw,rh=dh
      if(mj){
        const rScale=Math.min(m.w/mj.w,m.h/mj.h,1.2)
        rw=mj.w*rScale*scale;rh=mj.h*rScale*scale
        rx=ox+(dw-rw)/2;ry=oy+(dh-rh)/2
      }else{
        const lay0=layoutMathNode(previewCtx,parseLatexAst(tex),sz,false,null,0,true)
        rw=lay0.w*scale;rh=lay0.h*scale
        rx=ox+Math.max(4,(m.w-lay0.w)/2)*scale;ry=oy+Math.max(0,(m.h-lay0.h)/2)*scale
      }
      previewHits=collectMathHits(previewCtx,tex,sz,rx,ry,rw,rh)
      if(patchRange){
        const isEdgeCaret=patchRange.start===patchRange.end
        const vis=isEdgeCaret?[]:previewHits.filter(h=>h.start>=patchRange.start&&h.end<=patchRange.end)
        const bx=vis.length?Math.min(...vis.map(h=>h.x))-5:(patchRange.start===0?rx-6:rx+rw+2)
        const by=vis.length?Math.min(...vis.map(h=>h.y))-4:ry-4
        const br=vis.length?Math.max(...vis.map(h=>h.x+h.w))+5:bx+4
        const bb=vis.length?Math.max(...vis.map(h=>h.y+h.h))+4:ry+rh+4
        previewCtx.save()
        if(patchOp==='replace'&&!isEdgeCaret){
          previewCtx.fillStyle=dark?'rgba(96,165,250,0.22)':'rgba(37,99,235,0.14)'
          previewCtx.strokeStyle=dark?'#60a5fa':'#2563eb'
          previewCtx.lineWidth=1.6
          previewCtx.beginPath()
          if(previewCtx.roundRect)previewCtx.roundRect(bx,by,br-bx,bb-by,8)
          else previewCtx.rect(bx,by,br-bx,bb-by)
          previewCtx.fill();previewCtx.stroke()
        }else{
          // Subtle anchor outline + bright insertion caret (|) before or after target!
          if(vis.length){
            previewCtx.strokeStyle=dark?'rgba(96,165,250,0.55)':'rgba(37,99,235,0.45)'
            previewCtx.lineWidth=1.2;previewCtx.setLineDash([4,3])
            previewCtx.beginPath()
            if(previewCtx.roundRect)previewCtx.roundRect(bx,by,br-bx,bb-by,6)
            else previewCtx.rect(bx,by,br-bx,bb-by)
            previewCtx.stroke();previewCtx.setLineDash([])
          }
          const cx=patchOp==='before'?bx-1:br+1
          previewCtx.strokeStyle=dark?'#60a5fa':'#2563eb'
          previewCtx.fillStyle=dark?'#60a5fa':'#2563eb'
          previewCtx.lineWidth=2.6;previewCtx.lineCap='round'
          previewCtx.beginPath();previewCtx.moveTo(cx,by-2);previewCtx.lineTo(cx,bb+2);previewCtx.stroke()
          previewCtx.beginPath();previewCtx.arc(cx,by-2,3,0,Math.PI*2);previewCtx.arc(cx,bb+2,3,0,Math.PI*2);previewCtx.fill()
        }
        previewCtx.restore()
      }
      previewCtx.save()
      previewCtx.translate(ox,oy)
      previewCtx.scale(scale,scale)
      paintMath(previewCtx,{latex:tex,size:sz,points:[[0,0],[m.w,m.h]]},col,()=>renderPreview())
      previewCtx.restore()
      if(previewLasso?.points?.length>1){
        previewCtx.save()
        previewCtx.strokeStyle='#2563eb';previewCtx.fillStyle='rgba(37,99,235,0.10)'
        previewCtx.lineWidth=1.8;previewCtx.setLineDash([5,4]);previewCtx.lineCap=previewCtx.lineJoin='round'
        previewCtx.beginPath()
        previewLasso.points.forEach(([lx,ly],idx)=>{if(idx===0)previewCtx.moveTo(lx,ly);else previewCtx.lineTo(lx,ly)})
        previewCtx.fill();previewCtx.stroke()
        previewCtx.restore()
      }
      renderBeforePreview()
      syncPatchBar()
    }
    const syncPatchBar=()=>{
      const hasTex=!!input.value.trim()
      const showBar=!!patchRange||(hasTex&&padOpen)
      const isEdge=!!patchRange&&patchRange.start===patchRange.end
      patchBar.hidden=!showBar
      patchBar.classList.toggle('ii-math-patch-active',!!patchRange)
      patchOps.hidden=!patchRange
      opReplaceBtn.hidden=isEdge
      opBeforeBtn.hidden=isEdge&&patchOp!=='before'
      opAfterBtn.hidden=isEdge&&patchOp!=='after'
      opReplaceBtn.setAttribute('aria-pressed',String(patchOp==='replace'))
      opBeforeBtn.setAttribute('aria-pressed',String(patchOp==='before'))
      opAfterBtn.setAttribute('aria-pressed',String(patchOp==='after'))
      patchDeleteBtn.hidden=!patchRange||isEdge
      patchCancelBtn.hidden=!patchRange
      studio.classList.toggle('ii-math-patch-mode',!!patchRange)
      if(patchRange){
        patchLabel.textContent=patchOp==='before'?tr('在蓝色光标前手写插入','Write below to insert before caret'):
          patchOp==='after'?tr('在蓝色光标后手写插入','Write below to insert after caret'):
          tr('在下方重写替换，或直接删除','Rewrite below to replace, or delete')
      }else if(hasTex&&padOpen){
        patchLabel.textContent=tr('用笔圈选上方局部可替换 / 删除 / 插入 · 轻点首尾空白可直接插入','Circle any part above to replace, delete or insert · Tap edges to append')
      }else{
        patchLabel.textContent=''
      }
    }
    const enterPatchMode=(range,op='replace')=>{
      this.win.clearTimeout(localTimer);localTimer=null
      patchRange=range
      patchOp=op
      patchEnteredAt=Date.now()
      padActive=null;padFingerPan=null
      patchStrokes=[];patchUndo=[];patchRedo=[]
      padTool='pen'
      if(!padOpen)padOpen=true
      syncPadUI();renderPreview();drawPad()
    }
    const exitPatchMode=()=>{
      this.win.clearTimeout(localTimer);localTimer=null
      patchRange=null;patchOp='replace'
      padActive=null;padFingerPan=null
      patchStrokes=[];patchUndo=[];patchRedo=[]
      syncPadUI();renderPreview();drawPad()
    }
    const setPatchOp=op=>{if(!patchRange)return;patchOp=op;syncPadUI();renderPreview();drawPad()}
    opReplaceBtn.onclick=()=>setPatchOp('replace')
    opBeforeBtn.onclick=()=>setPatchOp('before')
    opAfterBtn.onclick=()=>setPatchOp('after')
    patchDeleteBtn.onclick=()=>{
      if(!patchRange||patchRange.start===patchRange.end)return
      const prev=input.value.trim()
      if(!prev)return
      latexUndo.push(prev)
      if(latexUndo.length>20)latexUndo.shift()
      input.value=deleteMathRange(prev,patchRange)
      exitPatchMode()
      statusRow.hidden=false
      statusRow.textContent=tr('已删除圈选局部，可点「撤销」恢复','Deleted selected part. Tap Undo to restore.')
    }
    patchCancelBtn.onclick=exitPatchMode
    patchUndoBtn.onclick=()=>{
      if(!latexUndo.length)return
      input.value=latexUndo.pop()
      exitPatchMode()
      statusRow.hidden=false
      statusRow.textContent=tr('已撤销上一次修改','Reverted last edit')
    }
    // Interactive circling directly on the rendered Formula Preview Card (replace / delete / insert before & after).
    const prevPoint=e=>{
      const r=previewCanvas.getBoundingClientRect()
      return [clamp((e.clientX-r.left)*PREV_W/Math.max(1,r.width),0,PREV_W),clamp((e.clientY-r.top)*prevH/Math.max(1,r.height),0,prevH)]
    }
    previewCanvas.onpointerdown=e=>{
      if(!input.value.trim()||(e.button!==0&&e.button!==-1))return
      if(isPad&&e.pointerType==='touch'&&padPenSeen)return
      if(e.cancelable)e.preventDefault()
      previewLasso={id:e.pointerId,points:[prevPoint(e)]}
      renderPreview()
    }
    previewCanvas.onpointermove=e=>{
      if(!previewLasso||previewLasso.id!==e.pointerId)return
      if(e.cancelable)e.preventDefault()
      const pt=prevPoint(e),last=previewLasso.points.at(-1)
      if(!last||Math.hypot(pt[0]-last[0],pt[1]-last[1])>=2){previewLasso.points.push(pt);renderPreview()}
    }
    const finishPreviewLasso=e=>{
      if(!previewLasso||previewLasso.id!==e.pointerId)return
      const pts=previewLasso.points;previewLasso=null
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
      const selBox={left:Math.min(...xs)-4,right:Math.max(...xs)+4,top:Math.min(...ys)-4,bottom:Math.max(...ys)+4}
      const tex=input.value.trim()
      const picked=pickMathPatchRange(tex,previewHits,selBox)
      if(picked){enterPatchMode(picked,'replace');return}
      // Tapping/circling cleanly to the left or right of the rendered formula places an insertion caret at the start or end!
      if(previewHits.length){
        const minX=Math.min(...previewHits.map(h=>h.x)),maxX=Math.max(...previewHits.map(h=>h.x+h.w))
        const midX=(selBox.left+selBox.right)/2
        if(midX>maxX+4){enterPatchMode({start:tex.length,end:tex.length},'after');return}
        if(midX<minX-4){enterPatchMode({start:0,end:0},'before');return}
      }
      renderPreview()
    }
    previewCanvas.onpointerup=finishPreviewLasso
    previewCanvas.onpointercancel=e=>{if(previewLasso?.id===e.pointerId){previewLasso=null;renderPreview()}}
    previewCanvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
    previewCanvas.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
    const applyPatchResult=(tex,sourceText)=>{
      const prev=input.value.trim()
      if(!patchRange||!tex)return
      this.win.clearTimeout(localTimer);localTimer=null
      padActive=null;padFingerPan=null
      latexUndo.push(prev)
      if(latexUndo.length>20)latexUndo.shift()
      const isIns=patchOp==='before'||patchOp==='after'
      input.value=isIns?insertMathRange(prev,patchRange,patchOp,tex):spliceMathLatex(prev,patchRange,tex)
      patchRange=null;patchOp='replace';patchStrokes=[];patchUndo=[];patchRedo=[]
      padRecognized=true
      syncPadUI();drawPad();renderPreview()
      statusRow.hidden=false
      statusRow.textContent=sourceText
    }
    const updateLocalPreview=()=>{
      if(!patchRange){localBar.hidden=true;return}
      const liveList=padActive?.stroke?[...patchStrokes,padActive.stroke]:patchStrokes
      if(!liveList.length){localBar.hidden=true;return}
      const real=liveList.filter(l=>{const lb=bounds([l]);return Math.max(lb.right-lb.left,lb.bottom-lb.top)>=6})
      if(!real.length){localBar.hidden=true;return}
      localBar.hidden=false
      localList.replaceChildren()
      const cands=guessLocalMathChar(liveList)
      if(!cands.length){
        localTag.textContent=tr('本地预览','Local')
        localList.createEl('span',{cls:'ii-math-local-hint'}).textContent=tr('复杂表达式 · 请点下方 AI 按钮识别','Complex expression · Tap AI button below')
        return
      }
      localTag.textContent=tr('本地识别（免 AI）','Local (no AI)')
      const verb=patchOp==='before'?tr('前插','Insert'):patchOp==='after'?tr('后插','Insert'):tr('采用','Use')
      cands.forEach((cand,idx)=>{
        const btn=localList.createEl('button',{cls:idx===0?'ii-local-top':'ii-local-cand',attr:{type:'button','data-latex':cand.latex,'aria-label':verb+' '+cand.label}})
        btn.createEl('span',{cls:'ii-local-glyph'}).textContent=cand.label
        if(idx===0)btn.createEl('small').textContent=verb
        btn.onclick=()=>applyPatchResult(cand.latex,tr('已采用本地识别「'+cand.label+'」（免 AI），可继续圈选或点击插入','Applied local match “'+cand.label+'” (no AI).'))
      })
    }
    const syncPadUI=()=>{
      padWrap.hidden=!padOpen
      codeBox.hidden=!codeOpen
      if(codeToggleBtn)codeToggleBtn.setAttribute('aria-pressed',String(codeOpen))
      d.classList.toggle('ii-math-has-pad',padOpen)
      if(padToggle)padToggle.textContent=padOpen?tr('收起手写','Hide pad'):old?tr('手写重写','Rewrite'):tr('手写板','Handwrite')
      padCanvas.dataset.tool=padTool
      padPenBtn.setAttribute('aria-pressed',String(padTool==='pen'))
      padEraseBtn.setAttribute('aria-pressed',String(padTool==='erase'))
      const curList=activeStrokes()
      const hasAnyInk=padStrokes.length>0||savedInkStrokes.length>0
      padUndoBtn.disabled=!activeUndo().length
      padRedoBtn.disabled=!activeRedo().length
      padClearBtn.disabled=!curList.length
      padSendBtn.disabled=padBusy||!curList.length
      const patchBtnText=patchOp==='before'?tr('✦ 在前插入','✦ Insert before'):patchOp==='after'?tr('✦ 在后插入','✦ Insert after'):tr('✦ 局部替换','✦ Replace part')
      padSendBtn.textContent=padBusy?tr('识别中…','Reading…'):patchRange?patchBtnText:padRecognized?tr('✦ 重新识别','✦ Re-read'):tr('✦ AI 识别','✦ AI to LaTeX')
      padCenterBtn.hidden=!!patchRange||(!padPanX&&!padPanY)
      padRestoreBtn.hidden=!!patchRange||!padRecognized||padStrokes.length>0||!savedInkStrokes.length
      padHint.textContent=patchRange?(patchOp==='replace'?tr('局部重写区 · 单字可直接点选免 AI 替换','Local rewrite · Tap local preview for instant single-char swap'):tr('局部插入区 · 单字可直接点选免 AI 插入','Insert pad · Tap local preview or AI button')):
        isPad?tr('笔书写 · 单指移画布','Pencil writes · 1 finger pans'):tr('鼠标书写 · 滚轮/右键移画布','Draw · Wheel/right-drag pans')
      if(padInsertInkBtn){
        padInsertInkBtn.hidden=!padOpen&&!hasAnyInk
        padInsertInkBtn.disabled=padBusy||!hasAnyInk
      }
      updateLocalPreview()
      syncPatchBar()
    }
    const pushPadHistory=()=>{
      const u=activeUndo()
      u.push(activeStrokes().slice())
      if(u.length>40)u.shift()
      clearActiveRedo()
    }
    const strokePathOnPad=(pts,ox=0,oy=0)=>{
      if(!pts.length)return
      if(pts.length===1){padCtx.beginPath();padCtx.arc(pts[0][0]-ox,pts[0][1]-oy,2,0,Math.PI*2);padCtx.fill();return}
      padCtx.beginPath();padCtx.moveTo(pts[0][0]-ox,pts[0][1]-oy)
      if(pts.length>=3){
        for(let i=1;i<pts.length-1;i++){
          const mx=(pts[i][0]+pts[i+1][0])/2-ox,my=(pts[i][1]+pts[i+1][1])/2-oy
          padCtx.quadraticCurveTo(pts[i][0]-ox,pts[i][1]-oy,mx,my)
        }
        padCtx.lineTo(pts.at(-1)[0]-ox,pts.at(-1)[1]-oy)
      }else padCtx.lineTo(pts[1][0]-ox,pts[1][1]-oy)
      padCtx.stroke()
    }
    const drawPad=()=>{
      syncPadSize()
      const dark=!!this.dark,ox=patchRange?0:padPanX,oy=patchRange?0:padPanY
      padCtx.setTransform(2,0,0,2,0,0)
      padCtx.clearRect(0,0,padW,padH)
      padCtx.fillStyle=dark?'#1c212b':'#fbfcfe'
      padCtx.fillRect(0,0,padW,padH)
      // Infinite camera-anchored dot grid (pure visual guide, never sent to AI).
      padCtx.fillStyle=dark?'rgba(226,232,240,0.12)':'rgba(15,23,42,0.12)'
      const step=24
      const startX=((-ox%step)+step)%step,startY=((-oy%step)+step)%step
      for(let gx=startX;gx<padW;gx+=step){
        for(let gy=startY;gy<padH;gy+=step)padCtx.fillRect(gx,gy,1.5,1.5)
      }
      const cur=activeStrokes()
      const list=padActive?.stroke?[...cur,padActive.stroke]:cur
      if(!list.length){
        padCtx.fillStyle=dark?'rgba(226,232,240,0.38)':'rgba(71,85,105,0.44)'
        padCtx.font='15px -apple-system, BlinkMacSystemFont, sans-serif'
        padCtx.textAlign='center';padCtx.textBaseline='middle'
        padCtx.fillText(
          patchRange?(patchOp==='before'?tr('在此写出要插入的内容，点「✦ 在前插入」','Write what to insert, then tap Insert before'):
            patchOp==='after'?tr('在此写出要插入的内容，点「✦ 在后插入」','Write what to insert, then tap Insert after'):
            tr('在此写出替换后的局部公式，点「✦ 局部替换」','Write the replacement part here, then tap Replace part')):
          input.value.trim()?tr('圈选上方局部可替换/删除/插入 · 或直接手写新公式','Circle a part above to replace, delete or insert · Or write a new formula'):
          tr('无限手写公式画布 · 笔书写，单指自由移动画布','Infinite formula canvas · Pencil writes, 1 finger pans'),
          padW/2,padH/2
        )
        return
      }
      const ink=displayColor(mathColor,dark)
      padCtx.strokeStyle=ink;padCtx.fillStyle=ink;padCtx.lineCap=padCtx.lineJoin='round';padCtx.lineWidth=3.6
      for(const l of list)strokePathOnPad(l.points,ox,oy)
    }
    const drawPadSegment=pts=>{
      const n=pts.length
      if(n<2)return
      const dark=!!this.dark,ink=displayColor(mathColor,dark),ox=patchRange?0:padPanX,oy=patchRange?0:padPanY
      padCtx.setTransform(2,0,0,2,0,0)
      padCtx.strokeStyle=ink;padCtx.lineCap=padCtx.lineJoin='round';padCtx.lineWidth=3.6
      padCtx.beginPath()
      if(n===2){
        padCtx.moveTo(pts[0][0]-ox,pts[0][1]-oy)
        padCtx.lineTo(pts[1][0]-ox,pts[1][1]-oy)
      }else{
        const p0=pts[n-3],p1=pts[n-2],p2=pts[n-1]
        padCtx.moveTo((p0[0]+p1[0])/2-ox,(p0[1]+p1[1])/2-oy)
        padCtx.quadraticCurveTo(p1[0]-ox,p1[1]-oy,(p1[0]+p2[0])/2-ox,(p1[1]+p2[1])/2-oy)
      }
      padCtx.stroke()
    }
    const padLocal=e=>{
      const r=padCanvas.getBoundingClientRect()
      const rw=Math.max(1,r.width),rh=Math.max(1,r.height)
      return [(e.clientX-r.left)*padW/rw,(e.clientY-r.top)*padH/rh]
    }
    const padWorld=e=>{
      const [lx,ly]=padLocal(e),ox=patchRange?0:padPanX,oy=patchRange?0:padPanY
      return [lx+ox,ly+oy]
    }
    const eraseAt=pt=>{
      const list=activeStrokes()
      const hit=list.findIndex(l=>near(pt,l,16))
      if(hit<0)return
      if(!padActive.erased){pushPadHistory();padActive.erased=true}
      setActiveStrokes(list.filter(l=>!near(pt,l,16)))
      syncPadUI();drawPad()
    }
    const commitPadActive=()=>{
      this.win.clearTimeout(localTimer);localTimer=null
      if(!padActive)return
      const a=padActive;padActive=null
      if(a.stroke?.points?.length){
        pushPadHistory()
        const next=[...activeStrokes(),a.stroke]
        setActiveStrokes(next)
        // Gently shift camera right when approaching the right viewport edge during continuous long formula writing.
        if(!patchRange){
          const sb=bounds([a.stroke])
          if(sb.right>padPanX+padW-60)padPanX+=180
          if(sb.bottom>padPanY+padH-36)padPanY+=80
        }
      }
      syncPadUI();drawPad()
    }
    const startPadStroke=(id,pt,mode,fromTouch=false,touchId=null)=>{
      if(mode==='erase'){
        padActive={id,erase:true,erased:false,fromTouch,touchId}
        eraseAt(pt)
      }else{
        const resized=syncPadSize()
        const wasEmpty=!activeStrokes().length
        padActive={id,stroke:{width:4,points:[pt]},fromTouch,touchId}
        if(wasEmpty||resized)drawPad()
        else{
          const ink=displayColor(mathColor,!!this.dark),ox=patchRange?0:padPanX,oy=patchRange?0:padPanY
          padCtx.setTransform(2,0,0,2,0,0)
          padCtx.fillStyle=ink
          padCtx.beginPath();padCtx.arc(pt[0]-ox,pt[1]-oy,1.8,0,Math.PI*2);padCtx.fill()
        }
      }
    }
    const appendPadPoint=pt=>{
      if(!padActive)return
      if(padActive.erase){eraseAt(pt);return}
      const pts=padActive.stroke.points,prev=pts.at(-1)
      if(!prev||Math.hypot(pt[0]-prev[0],pt[1]-prev[1])>=0.8){
        pts.push(pt)
        drawPadSegment(pts)
        // Live local preview refresh (also handles iPadOS dropped pointerup so recognized letters & actions stay ready).
        if(patchRange){
          this.win.clearTimeout(localTimer)
          localTimer=this.win.setTimeout(()=>{
            localTimer=null
            updateLocalPreview()
            if(padActive?.stroke){
              if(!padBusy)padSendBtn.disabled=false
              padClearBtn.disabled=false
            }
          },220)
        }else if(padActive.stroke.points.length>=2){
          if(!padBusy)padSendBtn.disabled=false
          padClearBtn.disabled=false
          if(padInsertInkBtn&&!padBusy)padInsertInkBtn.disabled=false
        }
      }
    }
    // Strict input separation:
    // - On Pad: 1 Finger (touch) ALWAYS pans the infinite canvas (never draws); Apple Pencil (pen/stylus) ALWAYS writes/erases (never moves canvas!).
    // - On Desktop: Mouse left draws/erases; right/middle drag or wheel pans.
    padCanvas.oncontextmenu=e=>e.preventDefault()
    padCanvas.onwheel=e=>{
      if(patchRange)return
      e.preventDefault()
      padPanX+=e.deltaX;padPanY+=e.deltaY
      syncPadUI();drawPad()
    }
    padCanvas.onpointerdown=e=>{
      if(previewLasso)return
      if(e.pointerType==='touch'){
        if(e.cancelable)e.preventDefault()
        if(patchRange||padActive)return
        const [lx,ly]=padLocal(e)
        padFingerPan={id:e.pointerId,x:lx,y:ly,panX:padPanX,panY:padPanY}
        try{padCanvas.setPointerCapture?.(e.pointerId)}catch{ /* ignore */ }
        return
      }
      if(e.pointerType==='mouse'&&(e.button===1||e.button===2)){
        if(e.cancelable)e.preventDefault()
        if(patchRange)return
        const [lx,ly]=padLocal(e)
        padFingerPan={id:e.pointerId,x:lx,y:ly,panX:padPanX,panY:padPanY}
        try{padCanvas.setPointerCapture?.(e.pointerId)}catch{ /* ignore */ }
        return
      }
      if(e.button!==0&&e.button!==-1&&e.button!==5)return
      if(e.pointerType==='pen'){padPenSeen=true;padLastPenAt=Date.now();padFingerPan=null}
      if(e.cancelable)e.preventDefault()
      const pt=padWorld(e)
      const mode=(e.button===5||!!(e.buttons&32))?'erase':padTool
      if(padActive){
        if(padActive.fromTouch&&e.pointerType==='pen'){
          padActive.fromTouch=false;padActive.touchId=null;padActive.id=e.pointerId
          appendPadPoint(pt)
          return
        }
        commitPadActive()
      }
      if(e.pointerType==='mouse'){
        try{padCanvas.setPointerCapture?.(e.pointerId)}catch{ /* ignore */ }
      }
      startPadStroke(e.pointerId,pt,mode,false,null)
    }
    padCanvas.onpointermove=e=>{
      if(previewLasso)return
      if(padFingerPan&&padFingerPan.id===e.pointerId){
        if(e.cancelable)e.preventDefault()
        const [lx,ly]=padLocal(e)
        padPanX=Math.round(padFingerPan.panX-(lx-padFingerPan.x))
        padPanY=Math.round(padFingerPan.panY-(ly-padFingerPan.y))
        syncPadUI();drawPad()
        return
      }
      const penContact=e.pointerType==='pen'&&((e.buttons&1)||!!(e.buttons&32)||(e.pressure>0.03&&(!patchRange||Date.now()-patchEnteredAt>140)))
      if(penContact){
        padPenSeen=true;padLastPenAt=Date.now();padFingerPan=null
        if(padActive?.fromTouch){
          padActive.fromTouch=false;padActive.touchId=null;padActive.id=e.pointerId
        }else if(padActive&&padActive.id!==e.pointerId){
          commitPadActive()
        }
        if(!padActive){
          const mode=!!(e.buttons&32)?'erase':padTool
          startPadStroke(e.pointerId,padWorld(e),mode,false,null)
        }
      }
      if(!padActive||padActive.id!==e.pointerId)return
      if(e.cancelable)e.preventDefault()
      const evts=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():null
      if(evts?.length)for(const ev of evts)appendPadPoint(padWorld(ev))
      appendPadPoint(padWorld(e))
    }
    padCanvas.onpointerup=e=>{
      if(padFingerPan?.id===e.pointerId){
        const [lx,ly]=padLocal(e)
        padPanX=Math.round(padFingerPan.panX-(lx-padFingerPan.x))
        padPanY=Math.round(padFingerPan.panY-(ly-padFingerPan.y))
        padFingerPan=null;syncPadUI();drawPad();return
      }
      if(!padActive||padActive.id!==e.pointerId)return
      if(e.pointerType==='pen')padLastPenAt=Date.now()
      appendPadPoint(padWorld(e))
      commitPadActive()
    }
    padCanvas.onpointercancel=e=>{
      if(padFingerPan?.id===e.pointerId){padFingerPan=null;return}
      if(padActive?.id===e.pointerId)commitPadActive()
    }
    padCanvas.onlostpointercapture=e=>{
      if(padFingerPan?.id===e.pointerId){padFingerPan=null;return}
      if(padActive?.id===e.pointerId)commitPadActive()
    }
    const padStylus=list=>Array.from(list||[]).find(item=>item.touchType==='stylus')
    padCanvas.addEventListener('touchstart',e=>{
      if(previewLasso)return
      if(e.cancelable)e.preventDefault()
      const st=padStylus(e.changedTouches)||padStylus(e.touches)
      if(!st)return
      padPenSeen=true;padLastPenAt=Date.now();padFingerPan=null
      if(padActive&&(!padActive.fromTouch||padActive.touchId!==st.identifier))commitPadActive()
      if(!padActive)startPadStroke('touch:'+st.identifier,padWorld(st),padTool,true,st.identifier)
    },{passive:false})
    padCanvas.addEventListener('touchmove',e=>{
      if(previewLasso)return
      if(e.cancelable)e.preventDefault()
      const st=padStylus(e.touches)
      if(!st)return
      padPenSeen=true;padLastPenAt=Date.now();padFingerPan=null
      if(!padActive)startPadStroke('touch:'+st.identifier,padWorld(st),padTool,true,st.identifier)
      if(padActive?.fromTouch&&padActive.touchId===st.identifier)appendPadPoint(padWorld(st))
    },{passive:false})
    const endPadTouch=e=>{
      if(!padActive?.fromTouch)return
      const ended=Array.from(e.changedTouches||[]).find(item=>item.identifier===padActive.touchId)
      if(!ended&&Array.from(e.touches||[]).some(item=>item.identifier===padActive.touchId))return
      if(ended)appendPadPoint(padWorld(ended))
      commitPadActive()
    }
    padCanvas.addEventListener('touchend',endPadTouch,{passive:false})
    padCanvas.addEventListener('touchcancel',endPadTouch,{passive:false})
    padPenBtn.onclick=()=>{padTool='pen';syncPadUI()}
    padEraseBtn.onclick=()=>{padTool='erase';syncPadUI()}
    padUndoBtn.onclick=()=>{
      const u=activeUndo();if(!u.length)return
      activeRedo().push(activeStrokes().slice())
      setActiveStrokes(u.pop())
      syncPadUI();drawPad()
    }
    padRedoBtn.onclick=()=>{
      const r=activeRedo();if(!r.length)return
      activeUndo().push(activeStrokes().slice())
      setActiveStrokes(r.pop())
      syncPadUI();drawPad()
    }
    padClearBtn.onclick=()=>{
      this.win.clearTimeout(localTimer);localTimer=null
      if(!activeStrokes().length&&!padActive)return
      padActive=null
      pushPadHistory();setActiveStrokes([])
      syncPadUI();drawPad()
    }
    padRestoreBtn.onclick=()=>{
      if(!savedInkStrokes.length||patchRange)return
      padStrokes=savedInkStrokes.slice();padUndo=[];padRedo=[]
      const b0=bounds(padStrokes)
      padPanX=Math.max(0,Math.round((b0.left+b0.right)/2-padW/2))
      padPanY=Math.max(0,Math.round((b0.top+b0.bottom)/2-padH/2))
      syncPadUI();drawPad()
    }
    padCenterBtn.onclick=()=>{
      if(padStrokes.length){
        const b0=bounds(padStrokes)
        padPanX=Math.round((b0.left+b0.right)/2-padW/2)
        padPanY=Math.round((b0.top+b0.bottom)/2-padH/2)
      }else{padPanX=0;padPanY=0}
      syncPadUI();drawPad()
    }
    if(codeToggleBtn)codeToggleBtn.onclick=()=>{codeOpen=!codeOpen;syncPadUI();if(codeOpen)input.focus()}
    if(padToggle)padToggle.onclick=()=>{padOpen=!padOpen;syncPadUI();if(padOpen)drawPad()}
    const runAi=async(cfg,strokes,fromPad,patchTarget=null)=>{
      const seq=++reqSeq
      const tag=cfg.provider==='mathpix'?'Mathpix':cfg.model
      statusRow.hidden=false
      statusRow.textContent=patchTarget?tr('AI 正在局部识别（'+tag+'）…','AI is reading selected part ('+tag+')…'):tr('AI 正在识别（'+tag+'）…','AI is reading ('+tag+')…')
      if(fromPad){padBusy=true;userEdited=false;syncPadUI()}
      const started=Date.now()
      let tex,errMsg=''
      try{tex=await recognizeMathWithAI(cfg,strokes)}
      catch(e){tex=null;errMsg=String(e?.message||'').replace(/[\r\n]+/g,' ').slice(0,120)}
      if(fromPad){padBusy=false;syncPadUI()}
      if(!d.open||seq!==reqSeq)return
      if(!tex){
        statusRow.textContent=errMsg?
          tr('识别失败（'+errMsg+'）。原笔迹已保留。','Recognition failed ('+errMsg+'). Original strokes are intact.'):
          tr('识别失败，模型未返回有效 LaTeX。原笔迹已保留。','Recognition failed: empty LaTeX result. Original strokes are intact.')
        const retry=statusRow.createEl('button',{attr:{type:'button'}})
        retry.textContent=tr('重试','Retry')
        retry.onclick=()=>runAi(cfg,fromPad?activeStrokes():strokes,fromPad,patchTarget)
      }else if(!fromPad&&userEdited){
        statusRow.textContent=tr('AI 已返回结果，已保留手动编辑','AI finished. Your edits were kept.')
      }else{
        const ms=Date.now()-started
        if(patchTarget){
          const prev=input.value.trim()
          latexUndo.push(prev)
          if(latexUndo.length>20)latexUndo.shift()
          const isIns=patchTarget.op==='before'||patchTarget.op==='after'
          input.value=isIns?insertMathRange(prev,patchTarget,patchTarget.op,tex):spliceMathLatex(prev,patchTarget,tex)
          patchRange=null;patchOp='replace';patchStrokes=[];patchUndo=[];patchRedo=[]
          padRecognized=true
          syncPadUI();drawPad();renderPreview()
          statusRow.textContent=isIns?
            tr('局部插入完成（'+tag+' · '+ms+' ms），可继续圈选微调或点击插入','Part inserted ('+tag+' · '+ms+' ms). Circle another part or insert.'):
            tr('局部替换完成（'+tag+' · '+ms+' ms），可继续圈选微调或点击插入','Part replaced ('+tag+' · '+ms+' ms). Circle another part or insert.')
        }else{
          input.value=tex
          if(fromPad){
            // Archive original handwriting & clear pad into a fresh Rewrite Pad so stale strokes never conflict with partial patches.
            savedInkStrokes=strokes.slice()
            padStrokes=[];padUndo=[];padRedo=[]
            padPanX=0;padPanY=0
            padRecognized=true
          }
          syncPadUI();if(fromPad)drawPad()
          statusRow.textContent=fromPad?
            tr('AI 识别完成（'+tag+' · '+ms+' ms），用笔圈选上方公式任意局部即可无键盘重写替换','Recognized ('+tag+' · '+ms+' ms). Circle any part above to rewrite without a keyboard.'):
            tr('AI 识别完成（'+tag+' · '+ms+' ms），请核对后再替换笔迹','Recognized ('+tag+' · '+ms+' ms). Review before replacing your strokes.')
          renderPreview()
        }
      }
    }
    padSendBtn.onclick=()=>{
      if(padActive)commitPadActive()
      const strokes=activeStrokes()
      if(!strokes.length||padBusy)return
      const cfg=loadMathAiConfig(b.plugin)
      if(!cfg){
        statusRow.hidden=false
        statusRow.textContent=tr('请先在 Sketchleaf 设置 → LaTeX 手写识别中配置 AI 服务，或直接点「插入手写」。','Configure an AI service in Sketchleaf settings → LaTeX handwriting recognition, or tap Insert handwriting.')
        return
      }
      void runAi(cfg,strokes.slice(),true,patchRange?{...patchRange,op:patchOp}:null)
    }
    input.oninput=()=>{markEdited();patchRange=null;renderPreview()}
    if(ai)void runAi(ai,sourceStrokes,false,null)
    const actions=footer.createDiv({cls:'ii-math-actions'})
    const actBtn=(title,fn)=>{const btn=actions.createEl('button',{attr:{type:'button'}});btn.textContent=title;btn.onclick=fn;return btn}
    const commit=add=>{
      if(!d.open)return
      const targets=old?[old]:(sourceStrokes||[])
      if(b.waiting||targets.some(item=>!b.lines.some(l=>l.id===item.id))){
        new Notice(t('画板已变化，请重新打开文本框'))
        return
      }
      if(!old||this.prefs.mode==='math'){this.prefs.mode='select';this.shapePage=this.prefs.shapePage=false}
      this.selected=new Set(add.map(l=>l.id))
      b.edit({remove:targets,add})
      dismiss()
      if(!this.tablet)this.canvas.focus({preventScroll:true})
    }
    if(old)actBtn(tr('删除公式','Delete formula'),()=>commit([])).className='ii-delete'
    const saveInk=()=>{
      if(padActive)commitPadActive()
      const inkSrc=padStrokes.length?padStrokes:savedInkStrokes
      if(!inkSrc.length)return
      const box=bounds(inkSrc)
      const cx=(box.left+box.right)/2,cy=(box.top+box.bottom)/2
      const targetBox=old?bounds([old]):null
      const destX=targetBox?(targetBox.left+targetBox.right)/2:at[0]
      const destY=targetBox?(targetBox.top+targetBox.bottom)/2:at[1]
      const scale=clamp(0.75/(this.zoom||1),0.35,1.25)
      const g=old?groupKey(old)||newGroup():(inkSrc.length>1?newGroup():null)
      const strokeW=Math.max(2,Math.min(8,this.prefs.width||4))
      const added=inkSrc.map(l=>({
        id:memberId(g),
        color:mathColor,
        width:strokeW,
        points:l.points.map(([px,py])=>[round1(destX+(px-cx)*scale),round1(destY+(py-cy)*scale)])
      }))
      if(!added.every(l=>l.points.every(validPoint))){new Notice(t('坐标超出画板'));return}
      commit(added)
    }
    if(!sourceStrokes?.length){
      padInsertInkBtn=actBtn(tr('插入手写','Insert ink'),saveInk)
      padInsertInkBtn.className='ii-math-insert-ink'
    }
    const save=()=>{
      const tex=input.value.trim()
      if(!tex||!cleanText(tex)){
        if(isPad&&!codeOpen){codeOpen=true;syncPadUI()}
        input.focus();return
      }
      const size=mathSize
      const {w,h}=measureMath(this.ctx,tex,size)
      const box=sourceStrokes?.length?bounds(sourceStrokes):old?bounds([old]):null
      const left=box?Math.round((box.left+box.right-w)/2):Math.round(at[0]-w/2)
      const top=box?Math.round((box.top+box.bottom-h)/2):Math.round(at[1]-h/2)
      const points=[[left,top],[left+w,top+h]]
      if(!points.every(validPoint)){new Notice(t('坐标超出画板'));return}
      commit([{id:memberId(old?groupKey(old):null),latex:tex,text:latexToPlain(tex),size,width:1,color:mathColor,points}])
    }
    const kbdHint=!isPad?(require('obsidian').Platform?.isMacOS?' (⌘↵)':' (Ctrl+↵)'):''
    actBtn((sourceStrokes?.length?tr('转为公式','Replace with LaTeX'):old?tr('保存公式','Save formula'):tr('插入公式','Insert formula'))+kbdHint,save).className='mod-cta'
    d.onkeydown=e=>{
      e.stopPropagation()
      if(!e.isComposing&&e.key==='Escape'){e.preventDefault();dismiss();if(!this.tablet)this.canvas.focus({preventScroll:true})}
      else if(!e.isComposing&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();save()}
    }
    d.showModal()
    syncPadUI()
    if(padOpen)drawPad()
    renderPreview()
    if(!padOpen&&codeOpen)input.focus()
  }
})
// Dual-layer canvas rendering, ink cache, live overlays, minimap & HD PNG/SVG export.
Object.assign(Panel.prototype, {
  commitLiveStroke(lines){
    if(lines.some(l=>l.marker)){this.inkLayer=null;this.paintStatic();this.paintLive();return}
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
  },
  collectEdgeLabels(lines){
    const routeGroups=new Set()
    for(const l of lines){const g=groupKey(l);if(g&&routeInfo(l))routeGroups.add(g)}
    if(!routeGroups.size)return null
    const ids=new Set()
    for(const l of lines)if(l.text&&routeGroups.has(groupKey(l)))ids.add(l.id)
    return ids.size?ids:null
  },
  orderedForPaint(content){
    if(!content.some(l=>l.marker))return content
    const fills=[],hl=[],fg=[]
    for(const l of content){
      if(l.marker)hl.push(l)
      else if(l.fill)fills.push(l)
      else fg.push(l)
    }
    return fills.concat(hl,fg)
  },
  stroke(line,points=line.points,c=this.ctx) {
    const color=line.marker?line.color:displayColor(line.color,this.dark)
    if(line.text){
      const [x,y]=line.points[0],[u,v]=line.points[1]
      c.save()
      if(this.edgeLabelIds?.has(line.id)){
        const padX=6,padY=3,rw=Math.max(4,u-x)+padX*2,rh=Math.max(4,v-y)+padY*2
        c.fillStyle=this.dark?'#1e232ceb':'#ffffffeb'
        c.beginPath()
        if(c.roundRect)c.roundRect(x-padX,y-padY,rw,rh,6)
        else c.rect(x-padX,y-padY,rw,rh)
        c.fill()
      }
      if(line.latex){
        paintMath(c,line,color,()=>{this.inkLayer=null;if(this.root?.isConnected)this.paintStatic()})
        c.restore()
        return
      }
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
    const oval=!rounded&&isOvalShape(line)
    const arcRoute=!rounded&&!oval&&routeInfo(line)
    const isArc=!!(arcRoute&&(arcRoute.route==='arc'||arcRoute.route==='reverse'))
    const curved=!rounded&&!oval&&!isArc&&points.length>=3&&!line.dash&&!line.link&&!ports(line).length&&!arcRoute
    if(rounded){
      const b=bounds([line]),rw=b.right-b.left,rh=b.bottom-b.top,r=Math.min(line.rx,rw/2,rh/2)
      if(c.roundRect)c.roundRect(b.left,b.top,rw,rh,r)
      else{
        c.moveTo(b.left+r,b.top);c.arcTo(b.right,b.top,b.right,b.bottom,r)
        c.arcTo(b.right,b.bottom,b.left,b.bottom,r);c.arcTo(b.left,b.bottom,b.left,b.top,r);c.arcTo(b.left,b.top,b.right,b.top,r);c.closePath()
      }
    }else if(oval){
      const b=bounds([line]),rx=(b.right-b.left)/2,ry=(b.bottom-b.top)/2
      if(rx>0&&ry>0)c.ellipse((b.left+b.right)/2,(b.top+b.bottom)/2,rx,ry,0,0,2*Math.PI)
    }else if(isArc){
      const i0=arcRoute.heads==='both'||arcRoute.heads==='start'?3:0
      const i1=points.length-1-(arcRoute.heads==='both'||arcRoute.heads==='end'?3:0)
      if(i0){c.moveTo(points[0][0],points[0][1]);c.lineTo(points[1][0],points[1][1]);c.lineTo(points[2][0],points[2][1])}
      c.moveTo(points[i0][0],points[i0][1])
      for(let i=i0+1;i<i1;i++){
        const m=midPoint(points[i],points[i+1])
        c.quadraticCurveTo(points[i][0],points[i][1],m[0],m[1])
      }
      c.lineTo(points[i1][0],points[i1][1])
      if(i1<points.length-1){c.moveTo(points[i1+1][0],points[i1+1][1]);c.lineTo(points[i1+2][0],points[i1+2][1]);c.lineTo(points[i1+3][0],points[i1+3][1])}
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
  },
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
      const appended=content.slice(lines.length)
      if(!appended.some(l=>l.marker))start=lines.length
    }
    if(!start){
      ctx.setTransform(this.scaleX,0,0,this.scaleY,0,0)
      ctx.clearRect(0,0,this.viewW,this.viewH)
      ctx.scale(this.zoom,this.zoom)
      ctx.translate(-this.x,-this.y)
      for(const line of this.orderedForPaint(content)){
        if(this.visibleStroke(line,viewport))this.stroke(line,line.points,ctx)
      }
    }else for(let i=start;i<content.length;i++){
      const line=content[i]
      if(this.visibleStroke(line,viewport))this.stroke(line,line.points,ctx)
    }
    Object.assign(cache,{x:this.x,y:this.y,zoom:this.zoom,viewW:this.viewW,viewH:this.viewH,dark:this.dark,lines:content})
    this.ctx.drawImage(ctx.canvas,0,0,this.viewW,this.viewH)
    return true
  },
  visibleStroke(line,viewport){
    return line.text||overlaps(strokeBounds(line),viewport,(line.widths?16:line.width/2)+1/this.zoom)
  },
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
    const zoomText=this.zoom<.005?'<1%':Math.round(this.zoom*100)+'%'
    this.zoomBtn.textContent=zoomText
    if(this.padZoomBtn)this.padZoomBtn.textContent=zoomText
    paintPaper(c,this.paper,this.x,this.y,this.zoom,this.viewW,this.viewH,this.dark)
    const viewport={left:this.x,top:this.y,right:this.x+this.viewW/this.zoom,bottom:this.y+this.viewH/this.zoom}
    const moving=a?.mode==='move'&&!a.duplicate
    this.staticHiddenCount=a?.hidden?.size||0
    this.staticMoving=moving
    this.edgeLabelIds=this.collectEdgeLabels(content)
    const cached=this.editing&&inkTool(this.prefs.mode)&&!this.staticHiddenCount&&!moving&&!this.editingTextId&&content.length>=24&&this.cachedInk(content,viewport)
    if(!this.editing)this.inkLayer=null
    c.scale(this.zoom,this.zoom)
    c.translate(-this.x,-this.y)
    if(!cached)for(const line of this.orderedForPaint(content)){
      if(a?.hidden.has(line.id)||line.id===this.editingTextId)continue
      if(moving&&this.selected.has(line.id))continue
      if(!this.editing||this.visibleStroke(line,viewport))this.stroke(line,line.points,c)
    }
  },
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
    const qNode=!a?this.singleSelectedNode():null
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
    }else if(!this.tablet&&this.editing&&this.prefs.mode==='select'&&!a&&this.hoverNode&&this.hoverNode!==qNode){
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
    if(a?.autoNode?.node){
      c.save()
      c.globalAlpha=.65
      c.setLineDash([7*scale,5*scale])
      this.stroke(a.autoNode.node,a.autoNode.node.points,c)
      c.restore()
    }
    if(a?.line.points.length)this.stroke(a.line,a.line.points,c)
    if(a?.mode==='handle'&&a.edgeLabel){
      const nextInfo=routeInfo(a.line)
      if(nextInfo){
        const previewLbl=centerTextAt(a.edgeLabel,edgeLabelCenter(nextInfo),groupKey(a.edgeLabel))
        const prevIds=this.edgeLabelIds
        this.edgeLabelIds=new Set([previewLbl.id])
        try{this.stroke(previewLbl,previewLbl.points,c)}
        finally{this.edgeLabelIds=prevIds}
      }
    }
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
      const crossing=a?.mode==='select'&&a.end[0]<a.start[0]
      const locked=lines.length>0&&lines.some(l=>l.locked)
      c.save()
      c.translate(dx,dy)
      if(a?.mode==='select'||locked)c.setLineDash([8*scale,5*scale])
      c.lineWidth=1.6*scale
      c.strokeStyle=crossing?'#05966c':locked?'#d97706':'#336edf'
      c.fillStyle=crossing?'#05966c14':locked?'#d9770610':a?.mode==='select'?'#336edf14':'#336edf08'
      const args=[box.left-pad,box.top-pad,box.right-box.left+2*pad,box.bottom-box.top+2*pad]
      c.fillRect(...args);c.strokeRect(...args)
      if(lines.length&&a?.mode!=='select'&&!locked){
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
      if(qNode){
        c.save()
        c.setLineDash([])
        for(const [idx,tx,ty] of this.quickAddTriggers(qNode)){
          const hot=this.hoverQuickAdd?.line===qNode&&this.hoverQuickAdd.index===idx
          const r=(this.tablet?11:hot?9.2:8)*scale
          c.beginPath()
          c.fillStyle=hot?'#2563eb':'#3b82f6d8'
          c.strokeStyle='white'
          c.lineWidth=1.8*scale
          c.arc(tx,ty,r,0,2*Math.PI)
          c.fill();c.stroke()
          const arm=r*0.44
          c.beginPath()
          c.strokeStyle='white'
          c.lineWidth=1.8*scale
          c.lineCap='round'
          c.moveTo(tx-arm,ty);c.lineTo(tx+arm,ty)
          c.moveTo(tx,ty-arm);c.lineTo(tx,ty+arm)
          c.stroke()
        }
        c.restore()
      }
      c.restore()
    }
    if(this.penHover&&this.editing&&!a){
      const p=this.prefs,hx=this.penHover.x,hy=this.penHover.y
      c.save()
      if(p.mode==='cut'||p.mode==='erase'){
        const r=(p.mode==='cut'?this.board.plugin.eraserRadius:12)*scale
        const hlOnly=eraserHlOnly(this.board.plugin)
        c.strokeStyle=hlOnly?'#d97706':'#3976d4';c.fillStyle=hlOnly?'#d9770618':'#3976d414';c.lineWidth=1.4*scale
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
  },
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
  },
  renderExportCanvas({bg='light',scale=2,paper=false,selectionOnly=false}={}){
    const sel=selectionOnly?this.selection():[]
    const lines=sel.length?sel:this.board.lines
    const b=lines.length?bounds(lines):{left:0,top:0,right:1200,bottom:640}
    const pad=32
    const x=lines.length?Math.floor(b.left-pad):0,y=lines.length?Math.floor(b.top-pad):0
    const w=Math.max(selectionOnly?120:320,(lines.length?Math.ceil(b.right+pad):1200)-x)
    const h=Math.max(selectionOnly?80:200,(lines.length?Math.ceil(b.bottom+pad):640)-y)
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
    const prevDark=this.dark,prevIds=this.edgeLabelIds
    this.dark=isDark
    this.edgeLabelIds=this.collectEdgeLabels(lines)
    try{for(const line of this.orderedForPaint(lines))this.stroke(line,line.points,ctx)}
    finally{this.dark=prevDark;this.edgeLabelIds=prevIds}
    ctx.restore()
    return {canvas:out,width:cw,height:ch}
  },
  exportBoard({selectionOnly=false}={}){
    if(this.exportDialog?.open||!this.board.ready)return
    if(this.exportDialog){this.exportDialog.remove();this.exportDialog=null}
    const doc=this.root.ownerDocument
    const d=this.exportDialog=doc.body.createEl('dialog',{cls:'ii-dialog ii-export'})
    d.onclose=()=>{if(this.exportDialog===d)this.exportDialog=null;d.remove();if(this.editing&&!this.tablet&&this.root.isConnected)this.canvas.focus({preventScroll:true})}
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
    const selLines=this.selection()
    let selBox=null
    if(selLines.length){
      const selLabel=opts.createEl('label',{cls:'ii-export-check'})
      selBox=selLabel.createEl('input',{attr:{type:'checkbox'}})
      selBox.checked=!!selectionOnly
      selLabel.createEl('span').textContent=tr('仅导出选区 ('+selLines.length+')','Selection only ('+selLines.length+')')
    }
    const exportLines=()=>selBox?.checked&&selLines.length?selLines:this.board.lines
    const state=()=>({bg:bgSelect.value,scale:Number(scaleSelect.value),paper:paperBox.checked,selectionOnly:!!selBox?.checked})
    const refresh=()=>{
      const {canvas:rendered,width,height}=this.renderExportCanvas(state())
      preview.width=rendered.width;preview.height=rendered.height
      preview.getContext('2d').drawImage(rendered,0,0)
      previewWrap.classList.toggle('ii-checker',bgSelect.value==='transparent')
      paperBox.disabled=bgSelect.value==='transparent'
      meta.textContent=width+' × '+height+' px · '+exportLines().length+tr(' 个对象',' objects')
    }
    bgSelect.onchange=scaleSelect.onchange=paperBox.onchange=refresh
    if(selBox)selBox.onchange=refresh
    const triggerDownload=(blob,ext)=>{
      const url=URL.createObjectURL(blob)
      const a=doc.createElement('a')
      a.href=url;a.download='sketchleaf-'+this.board.id.slice(0,8)+(selBox?.checked?'-selection':'')+'.'+ext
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
      const svg=encode(exportLines())
      try{await navigator.clipboard.writeText(svg);this.showToast(tr('已复制 SVG 代码','Copied SVG markup'));d.close()}
      catch{triggerDownload(new Blob([svg],{type:'image/svg+xml'}),'svg');d.close()}
    })
    act('下载 SVG','Download SVG',()=>{
      triggerDownload(new Blob([encode(exportLines())],{type:'image/svg+xml'}),'svg')
      this.showToast(tr('已下载 SVG','Downloaded SVG'))
      d.close()
    })
    const close=d.createEl('button',{cls:'ii-library-close',attr:{type:'button'}})
    close.textContent=tr('关闭','Close')
    close.onclick=()=>d.close()
    d.showModal()
    refresh()
  }
})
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
    if(l.text!==undefined&&(!cleanText(l.text)||![18,24,32,40,56,72].includes(l.size)||l.points?.length!==2||(l.latex!==undefined&&!cleanText(l.latex))))throw Error(t('画板数据无效'))
    if(l.dash!==undefined&&(![1,2].includes(l.dash)||l.widths||l.text))throw Error(t('笔迹无效'))
    if(l.fill!==undefined&&(typeof l.fill!=='string'||!/^#[a-f0-9]{6}$/.test(l.fill)||l.text||l.marker||l.widths))throw Error(t('笔迹无效'))
    if(l.rx!==undefined&&(![12,24].includes(l.rx)||l.text||l.marker||l.widths))throw Error(t('笔迹无效'))
    if(l.locked!==undefined&&typeof l.locked!=='boolean')throw Error(t('笔迹无效'))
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
  return {name,tablet,version:String(p?.manifest?.version||'0.30.0').replace(/[^\x20-\x7e]/g,'').slice(0,24),decimal:true,byeForget:true,styleV1:true,mathAiSync:true}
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
  }catch{new Notice(settingsLocale(p).tr('读取设备配对失败，请保留本机数据','Could not read the pairing. Keep local data intact.'))}
}
function remember(p,device){
  p.device=device
  try{p.app.saveLocalStorage(deviceKey,JSON.stringify(device||null))}
  catch{new Notice(settingsLocale(p).tr('无法保存设备，请重新配对','Device could not be saved. Pair again next time.'))}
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
  new Notice(settingsLocale({app}).tr('无法读取私有中继配置，请检查连接选项','Check the private relay in Connection options'))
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
    const label=settingsLocale(this.plugin).tr
    this.statusFor=format
    this.status=format(label)
    if(this.plugin.qrStatus)this.plugin.qrStatus.textContent=this.status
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
      new Notice(settingsLocale(p).tr('设备暂未上线，请稍后点「连接」','Device unavailable. Tap Connect to try again.'))
      return
    }
    if(this.until&&Date.now()>this.deadline){
      this.close()
      p.session?.stop()
      p.qr?.close()
      new Notice(settingsLocale(p).tr('配对超时，请重新扫码','Pairing expired. Scan again.'))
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
  const {tr:label}=settingsLocale(p)
  if(!window.crypto?.subtle||typeof RTCPeerConnection==='undefined')return new Notice(label('当前环境无法使用设备连接','Device connections unavailable'))
  window.clearTimeout(p.reconnect)
  if(device.cloud&&!device.sender&&p.owner?.origin!==device.cloud)return new Notice(label('未找到 Mac 信令配置，请检查服务设置','Missing desktop relay configuration'))
  if(device.lan!==undefined&&(!validLan(device.lan)||device.cloud))return new Notice(label('无效的局域网配对，请重新扫码','Invalid LAN pairing. Scan again.'))
  p.offline=false
  p.link=new DeviceLink(p,device,until)
  p.refreshSession?.()
  p.updateStatusBar?.()
  p.link.tick()
}
function disconnect(p,forget=false){
  if(forget&&[...p.boards.values()].some(b=>b.outbox.length||b.pending.length||b.localDraft||b.writing)){
    new Notice(settingsLocale(p).tr('请先提交草稿并等待保存确认，再移除配对','Submit drafts and wait for save confirmation before forgetting this device'))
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
function receiveMathAiConfig(session,packet,doc=currentDoc()){
  const p=session.plugin,{tr:label,t}=settingsLocale(p)
  if(p.mathAiDialog){p.mathAiDialog.replaced=true;p.mathAiDialog.close()}
  const d=p.mathAiDialog=doc.body.createEl('dialog',{cls:'ii-dialog ii-pair ii-math-sync-dialog'})
  const ack=status=>{
    if(!session.closed&&session.channel?.readyState==='open')try{session.channel.send('mathai-ack:'+status)}catch{ /* Peer may have disconnected. */ }
  }
  let handled=false
  d.onclose=()=>{
    d.remove()
    if(p.mathAiDialog===d)p.mathAiDialog=null
    if(!handled&&!d.replaced)ack('declined')
  }
  const peer=peerLabel(session,label)
  d.createEl('h3').textContent=label('接收 LaTeX 识别配置？','Save LaTeX recognition settings?')
  d.createEl('p').textContent=label(peer+' 发来外接 AI 配置：','Received AI settings from '+peer+': ')+
    describeMathAiConfig(packet.cfg)+' · '+(packet.key?label('含密钥','includes key'):label('无密钥','no key'))
  d.createEl('small').textContent=label('仅保存在本机（不写入仓库文件），确认后将替换本机现有的手写识别配置。','Saved on this device only (never written to vault files). Confirming replaces any existing local recognition settings.')
  if(isLocalMathEndpoint(packet.cfg)){
    d.createEl('small').textContent=label('注意：该地址指向 localhost，通常仅在发送端电脑本机可访问。','Note: this URL points to localhost and usually only works on the sending computer.')
  }
  const yes=d.createEl('button',{cls:'mod-cta'})
  yes.textContent=label('保存到本机','Save on this device')
  yes.onclick=()=>{
    handled=true
    try{
      saveMathAiConfig(p,packet.cfg,packet.key)
      p.refreshMathAi?.()
      new Notice(label('已保存来自 '+peer+' 的 LaTeX 识别配置','Saved LaTeX recognition settings from '+peer))
      ack('saved')
    }catch{
      new Notice(label('保存失败，请检查本机 Obsidian 密钥存储','Save failed. Check Obsidian secret storage on this device.'))
      ack('failed')
    }
    d.close()
  }
  const cancel=d.createEl('button')
  cancel.textContent=t('取消')
  cancel.onclick=()=>d.close()
  d.showModal()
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
    if(this.link)new Notice(settingsLocale(this.plugin).tr('设备已连接','Devices connected'))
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
      this.stop(forget?settingsLocale(p).tr('对端已移除配对','Peer removed pairing'):settingsLocale(p).tr('对端已断开连接','Peer disconnected'))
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
    if(data.startsWith('mathai:')){
      try{
        const packet=validateMathAiPacket(JSON.parse(data.slice(7)))
        receiveMathAiConfig(this,packet)
      }catch{
        try{this.channel.send('mathai-ack:failed')}catch{ /* Peer may have disconnected. */ }
      }
      return true
    }
    if(data.startsWith('mathai-ack:')){
      const {tr:label}=settingsLocale(this.plugin),status=data.slice(11),peer=peerLabel(this,label)
      if(status==='saved')new Notice(label(peer+' 已保存 LaTeX 识别配置',peer+' saved LaTeX recognition settings'))
      else if(status==='declined')new Notice(label(peer+' 已取消保存配置',peer+' declined the recognition settings'))
      else if(status==='failed')new Notice(label(peer+' 保存失败，请检查对方设备的 Obsidian 密钥存储',peer+' could not save settings. Check secret storage on that device.'))
      return true
    }
    return false
  }
  pushMathAiConfig(cfg){
    const {tr:label}=settingsLocale(this.plugin)
    if(!this.paired||!this.live||this.closed||this.channel?.readyState!=='open'){
      new Notice(label('请先连接已配对设备','Connect a paired device first'))
      return false
    }
    if(!this.peerInfo?.mathAiSync){
      new Notice(label('对端设备需要升级至 0.48.0 或更高版本才能接收配置','Update the other device to 0.48.0 or later to receive recognition settings'))
      return false
    }
    const packet=validateMathAiPacket(cfg)
    try{
      this.channel.send('mathai:'+JSON.stringify({...packet.cfg,key:packet.key}))
      new Notice(label('已发送到 '+peerLabel(this,label)+'，请在对方设备确认保存','Sent to '+peerLabel(this,label)+'. Confirm on that device to save.'))
      return true
    }catch{
      new Notice(label('发送配置失败，请重试','Could not send settings. Try again.'))
      return false
    }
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
    exit.onclick=()=>{if(!this.pad||this.pad.board.submit())d.close()}
    this.host=d.createDiv({cls:'ii-host'})
    this.bindCompanion(d)
    d.showModal()
    this.plugin.refreshSession?.()
    this.channel.send('follow:on')
  }
  bindCompanion(d){
    d.oncancel=e=>{
      if(this.pad?.textDialog?.open||this.pad?.active){e.preventDefault();return}
      if(this.pad&&!this.pad.board.submit())e.preventDefault()
    }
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
      this.peerInfo={name:clean(peer.name),tablet:!!peer.tablet,version:clean(peer.version),decimal:peer.decimal===true,byeForget:peer.byeForget===true,mathAiSync:peer.mathAiSync===true}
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
          if(b.applied.size>2048)b.applied.delete(b.applied.values().next().value)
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
    for(let i=0;i<papers.length*2;i++){
      panel.paperBtn.click()
      const pixels=panel.ctx.getImageData(0,0,100,100).data
      check(panel.paper===(i+1)%papers.length&&pixels.some(v=>v!==0)===(panel.paper!==3),chinese?'纸张循环':'Paper cycle')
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
    panel.lineOption('route','stepV')
    check(routeInfo(board.lines.at(-1))?.route==='stepV',tr('纵阶梯折线','Vertical step route'))
    panel.history(false)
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
    for(const {id:type} of templateCatalog()){
      const sample=decode(encode(diagram(type,panel.ctx)))
      check(sample.length>=4&&(type!=='tree'||sample.filter(l=>l.link).length===6),tr('图形模板','Templates'))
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
    // Verify LaTeX multi-line/braces layout, dry-run AST hits, local patch delete/insert & zero-AI char matcher.
    const casesTex='f(x) = \\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}'
    const multiTex='a + b = c \\\\ x + y = z'
    const singleM=measureMath(panel.ctx,'a + b = c',32),multiM=measureMath(panel.ctx,multiTex,32)
    check(parseLatexAst(casesTex).items.at(-1).type==='matrix'&&multiM.h>singleM.h*1.5,tr('LaTeX 公式排版','LaTeX layout'))
    check(deleteMathRange('x^{2} + 1',{start:3,end:4})==='x + 1'&&insertMathRange('a + b',{start:4,end:5},'before','2')==='a + 2 b',tr('局部圈改','Local patch'))
    check(guessLocalMathChar([{points:[[50,15],[50,85]]},{points:[[15,50],[85,50]]}])[0]?.latex==='+',tr('本地单字识别','Local char match'))
    panel.editMath([240,240])
    check(panel.textDialog?.open,tr('公式画板','Formula Studio'))
    panel.textDialog.querySelector('textarea').value='a^{2} + b^{2} = c^{2}'
    panel.textDialog.querySelector('.mod-cta').click()
    check(decode(encode(board.lines)).some(l=>l.latex==='a^{2} + b^{2} = c^{2}')&&panel.prefs.mode==='select',tr('公式插入与回指针','Formula insert & pointer'))
    panel.history(false)
    result+=tr('、常用笔与橡皮大小',' · Pens and eraser size')
    result+=tr('、点选、复制、删除、线型',' · Select, duplicate, delete, dash')
    result+=tr('、公式排版、局部圈改与本地识别',' · Math layout, local patch & char match')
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
    if(typeof defaults[k]==='boolean' ? typeof value==='boolean' : (k==='width'?[2,4,8]:k==='paper'?[0,1,2,3,4]:[0,1,2,3]).includes(value))data[k]=value
  }
  return data
}
class SketchleafSettings extends PluginSettingTab {
  constructor(plugin){super(plugin.app,plugin);this.plugin=plugin}
  hide(){this.plugin.refreshSession=null;this.plugin.refreshMathAi=null;this.plugin.refreshMathAiStatus=null;this.plugin.refreshOverview=null}
  refreshControls(){
    if(typeof this.update==='function')this.update()
    else this.display()
  }
  renderOverview(el){
    const p=this.plugin,{tr:label}=settingsLocale(p)
    const draw=()=>{
      el.replaceChildren()
      const cfg=loadMathAiConfig(p)
      const vendorId=matchMathVendor(cfg),vendor=mathAiVendors.find(v=>v.id===vendorId)
      const head=el.createDiv({cls:'ii-ov-head'})
      head.createEl('strong').textContent='Sketchleaf'
      head.createEl('span',{cls:'ii-ov-ver'}).textContent='v'+(p.manifest?.version||'')
      head.createEl('span',{cls:'ii-ov-chip'}).textContent=p.inputTablet?label('平板模式','Tablet mode'):label('电脑模式','Desktop mode')
      const pills=el.createDiv({cls:'ii-ov-pills'})
      const aiPill=pills.createEl('span',{cls:'ii-ov-pill',attr:{'data-ok':String(!!cfg&&!!cfg.key)}})
      aiPill.textContent=cfg?
        (vendor?label(vendor.zh,vendor.en):cfg.provider==='mathpix'?'Mathpix':label('自定义 AI','Custom AI'))+' · '+(cfg.model||cfg.appId||''):
        label('公式 AI 未配置','Formula AI not set')
      const syncPill=pills.createEl('span',{cls:'ii-ov-pill',attr:{'data-ok':String(!!p.session?.paired)}})
      syncPill.textContent=p.session?.paired?label('已连接 '+peerLabel(p.session,label),'Connected · '+peerLabel(p.session,label)):
        p.device?label('已配对 · 待连接','Paired · Offline'):label('单机模式','Single device')
    }
    p.refreshOverview=draw
    draw()
  }
  // Both the legacy tab and the searchable settings renderer use the same rows.
  display(){
    const el=this.containerEl
    el.empty()
    const ov=el.createDiv({cls:'ii-settings-overview'})
    this.renderOverview(ov)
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
        addDropdown:fn=>{row.render=setting=>{setting.addDropdown(fn)}},
        addButton:fn=>{row.render=setting=>{setting.addButton(fn)}}
      }
    }
    const toggle=(key,...args)=>item(...args).addToggle(c=>c.setValue(p.options[key]).onChange(value=>p.update({[key]:value})))
    const pick=(key,choices,...args)=>item(...args).addDropdown(c=>{
      for(const [value,title] of Object.entries(choices))c.addOption(value,title)
      c.setValue(String(p.options[key])).onChange(value=>p.update({[key]:Number(value)}))
    })
    heading('LaTeX 手写识别','LaTeX handwriting recognition')
    groups.at(-1).items.push({
      name:label('外接 AI 服务','External AI service'),aliases:['OCR','OpenAI','Gemini','Qwen','千问','通义','公式','API Key'],
      render:setting=>{
        setting.settingEl.classList.add('ii-settings-host')
        setting.settingEl.querySelector(':scope > .ii-math-settings')?.remove()
        const box=setting.settingEl.createDiv({cls:'ii-math-settings ii-settings-card'})
        const refresh=()=>{
          const cfg=loadMathAiConfig(p)
          box.replaceChildren()
          p.refreshMathAiStatus=null
          this.renderMathAI(box,cfg)
          p.refreshOverview?.()
        }
        p.refreshMathAi=refresh
        refresh()
        return ()=>{
          box.remove()
          if(p.refreshMathAi===refresh){p.refreshMathAi=null;p.refreshMathAiStatus=null}
        }
      }
    })
    heading('本机操作与外观','This device')
    item('设置语言','Settings language','仅影响本机的设置、配对和自检，不改变画板工具栏语言。','Applies to settings, pairing and diagnostics on this device. Board tools follow Obsidian.').addDropdown(c=>{
      c.addOption('auto',label('跟随 Obsidian','Follow Obsidian')).addOption('zh','简体中文').addOption('en','English')
      c.setValue(language).onChange(value=>{
        try{p.app.saveLocalStorage(settingsLanguageKey,value)}
        catch{new Notice(label('设置语言未保存','Could not save settings language'))}
        this.refreshControls()
        p.updateStatusBar?.()
      })
    })
    item('操作模式','Input mode','仅保存在本机。电脑支持快捷键与鼠标；平板专注 Apple Pencil 手写与单指漫游。','Local only. Desktop uses mouse & shortcuts; tablet focuses on stylus writing and touch pan.').addDropdown(c=>{
      c.addOption('auto',label('自动识别','Automatic')).addOption('desktop',label('电脑 · 鼠标和键盘','Desktop · Mouse and keyboard')).addOption('tablet',label('平板 · 手指和笔','Tablet · Touch and pen'))
      c.setValue(profileName(p)).onChange(mode=>{setInput(p,profileKey,mode);this.refreshControls()})
    })
    item('画布外观','Canvas appearance','仅保存在本机。深色画布只调整屏幕显示，SVG 文件仍保持浅色纸张，便于导出打印。','Local only. Dark canvas adapts on-screen display while keeping saved SVGs print-friendly.').addDropdown(c=>{
      c.addOption('auto',label('跟随 Obsidian 主题','Follow Obsidian theme')).addOption('light',label('浅色纸张','Light paper')).addOption('dark',label('深色画布','Dark canvas'))
      c.setValue(canvasThemeName(p)).onChange(mode=>setInput(p,canvasThemeKey,mode))
    })
    if(p.inputTablet){
      item('平板工具栏位置','Tablet dock position','仅保存在本机。右手持笔推荐左侧，便于左手拇指切工具并防手掌误触。','Local only. Left dock is ideal for right-handed Apple Pencil use.').addDropdown(c=>{
        c.addOption('bottom',label('底部居中','Bottom')).addOption('left',label('左侧悬浮（右手持笔推荐）','Left side (right-handed)')).addOption('right',label('右侧悬浮（左手持笔推荐）','Right side (left-handed)'))
        c.setValue(padDockPos(p)).onChange(pos=>setInput(p,dockPosKey,pos))
      })
      item('加强防误触','Enhanced palm rejection','画笔和荧光笔模式下画布仅响应触控笔，切到抓手工具后可用手指平移。','Ignore finger touches on the canvas while in pen or highlighter mode.').addToggle(c=>{
        c.setValue(localInput(p,palmKey)==='yes').onChange(on=>setInput(p,palmKey,on?'yes':'no'))
      })
    }
    heading('画板与书写','Board & drawing')
    pick('paper',paperNames.map(t),'纸张','Paper','已单独换过纸张的画板保留原选择。','Boards with a local paper override keep it.')
    pick('ink',penNames.map(t),'画笔颜色','Pen color','重新打开画板后生效。','Applies when reopening a board.')
    pick('width',{2:t('细'),4:t('中'),8:t('粗')},'笔画粗细','Stroke width','只影响之后绘制的新笔迹。','Applies to new strokes.')
    toggle('openNew','插入后直接编辑','Edit new boards immediately','关闭后需点击画板右下角的编辑按钮。','Turn off to start in viewing mode.')
    toggle('pressure','触控笔压感','Pen pressure','根据笔压调整钢笔笔锋，需设备支持。','Vary pen stroke taper with stylus pressure.')
    toggle('straighten','停笔拉直','Hold to straighten','画直线或荧光笔时停笔约半秒自动拉直。','Pause briefly at the end of a stroke to straighten it.')
    if(p.inputTablet)toggle('autoResume','擦完自动返回','Resume after erasing','触控笔擦除后自动回到上一个工具。','Return to the previous tool after erasing.')
    heading('跨设备','Devices')
    toggle('live','双向实时编辑','Live editing','点完成后发送本机草稿，由扫码设备保存。关闭保留配对。','Tap Done to send local edits. Turning this off keeps the pairing.')
    groups.at(-1).items.push({
      name:label('配对与连接','Pairing and connection'),
      aliases:['Cloudflare','QR','WebRTC','配对','自动重连'],
      render:setting=>{
        setting.settingEl.classList.add('ii-settings-host')
        // Obsidian can reuse the row when update() refreshes the search index.
        setting.settingEl.querySelector(':scope > .ii-device-settings')?.remove()
        const el=setting.settingEl.createDiv({cls:'ii-device-settings ii-settings-card'})
        this.renderDevices(el)
        const refresh=p.refreshSession
        return ()=>{
          el.remove()
          if(p.refreshSession===refresh)p.refreshSession=null
        }
      }
    })
    heading('维护与自检','Maintenance & diagnostics')
    item('画板功能自检','Run diagnostics','使用临时画板验证绘图、模板与本机双向加密同步。','Tests a temporary board, templates, and local encrypted sync.').addButton(c=>c.setButtonText(label('运行自检','Run checks')).onClick(async()=>{
      c.setDisabled(true)
      try{await p.runDiagnostics()}finally{c.setDisabled(false)}
    }))
    item('恢复默认设置','Restore defaults','重置画板与书写偏好，保留笔迹、单张画板纸张、配对与 AI 密钥。','Resets drawing defaults while keeping drawings, pairing and AI key.').addButton(c=>c.setButtonText(label('恢复默认','Reset')).onClick(async()=>{
      await p.update({...defaults,live:p.options.live})
      this.refreshControls()
    }))
    return groups
  }
  renderMathAI(el,cfg){
    const p=this.plugin,{tr:label}=settingsLocale(p)
    let vendorId=matchMathVendor(cfg)||'gemini'
    const vendorOf=id=>mathAiVendors.find(v=>v.id===id)||mathAiVendors[0]
    const initialVendor=vendorOf(vendorId)
    let modelId=initialVendor.models.some(m=>m.id===cfg?.model)?cfg.model:initialVendor.models[0].id
    const form=el.createDiv({cls:'ii-ai-form'})
    const render=()=>{
      form.replaceChildren()
      const vendor=vendorOf(vendorId)
      if(!vendor.models.some(m=>m.id===modelId))modelId=vendor.models[0].id
      const sameVendor=cfg?.provider==='vision'&&(cfg.url===vendor.url||matchMathVendor(cfg)===vendor.id)
      const hasSavedKey=sameVendor&&!!cfg?.key
      const topBar=form.createDiv({cls:'ii-ai-card-head'})
      topBar.createEl('span',{cls:'ii-ai-card-title'}).textContent=label('公式视觉模型服务','Formula vision AI')
      const stateBadge=topBar.createEl('span',{cls:'ii-ai-state',attr:{'data-saved':String(hasSavedKey)}})
      stateBadge.textContent=hasSavedKey?label('已配置 API Key','API Key saved'):
        cfg&&!sameVendor?label('切换服务需重新填 Key','Enter key for '+vendor.id):
        label('未配置 API Key','API Key needed')
      // 1. Provider selector (Gemini / Qwen / OpenAI) — endpoint switches automatically.
      new Setting(form).setName(label('AI 服务商','AI provider'))
        .setDesc(label('自动切换接口：'+vendor.host+'（支持 Gemini、通义千问 Qwen、OpenAI）','Auto endpoint: '+vendor.host))
        .addDropdown(c=>{
          for(const v of mathAiVendors)c.addOption(v.id,label(v.zh,v.en))
          c.setValue(vendorId).onChange(id=>{
            vendorId=id
            modelId=vendorOf(id).models[0].id
            render()
          })
        })
      // 2. Cost-effective vision model selector for the selected provider (single source of truth, no duplicate text box).
      new Setting(form).setName(label('选择模型','Model'))
        .setDesc(label('精选适合手写公式识别的高性价比视觉模型。','Curated cost-effective vision models for handwritten math.'))
        .addDropdown(c=>{
          for(const m of vendor.models)c.addOption(m.id,label(m.zh,m.en))
          c.setValue(modelId).onChange(id=>{modelId=id})
        })
      // 3. API Key input with unmistakable filled placeholder & saved state.
      let secret
      const keySetting=new Setting(form).setName('API Key')
        .setDesc(hasSavedKey?
          label('已填充并安全存于本机密钥存储 · 留空保存将保留原密钥，粘贴新密钥即可覆盖。','Saved securely on this device · Leave blank to keep existing key, or paste a new one.'):
          label('仅保存在本机 Obsidian 密钥存储，绝不写入笔记或仓库。','Stored locally in Obsidian secret storage; never written to your vault.'))
        .addText(c=>{
          secret=c
          c.setPlaceholder(hasSavedKey?
            label('••••••••••••••••（已填充，留空保留）','•••••••••••••••• (Saved, blank keeps key)'):
            label(vendor.keyHintZh,vendor.keyHintEn))
          c.inputEl.type='password'
          c.inputEl.autocomplete='off'
          c.inputEl.setAttribute('aria-label','API Key')
          c.inputEl.classList.toggle('ii-key-saved',hasSavedKey)
        })
      if(hasSavedKey){
        const badge=(keySetting.controlEl||keySetting.settingEl).createEl('span',{cls:'ii-key-badge'})
        badge.textContent=label('已填充','Filled')
      }
      // 4. Unified sleek action row: Save, Test, Sync to paired device, Clear.
      const actions=new Setting(form).setName(label('操作与同步','Actions & sync'))
      actions.settingEl.classList.add('ii-ai-actions-row')
      const save=clear=>{
        if(!clear&&!sameVendor&&!secret.getValue().trim()){
          new Notice(label('请先填入 '+vendor.zh+' 的 API Key','Please enter your '+vendor.en+' API key first'))
          secret.inputEl.focus()
          return
        }
        try{
          saveMathAiConfig(p,clear?null:{provider:'vision',url:vendor.url,model:modelId},secret.getValue())
          cfg=loadMathAiConfig(p)
          new Notice(clear?label('已清除识别配置','Recognition settings cleared'):label('已保存：'+vendor.zh+' · '+modelId,'Saved: '+vendor.en+' · '+modelId))
          p.refreshMathAi?.()
        }catch{new Notice(label('保存失败，请检查密钥和 Obsidian 密钥存储','Save failed. Check your key and Obsidian secret storage.'))}
      }
      actions.addButton(c=>{c.setButtonText(label('保存','Save'));c.setCta?.();c.onClick(()=>save(false))})
      actions.addButton(c=>c.setButtonText(label('测试连接','Test')).onClick(async()=>{
        c.buttonEl.disabled=true
        try{
          const key=secret.getValue().trim()||(hasSavedKey?cfg.key:'')
          if(!key)throw Error(label('请先填写 API Key','Please enter an API key first'))
          const packet=validateMathAiPacket({provider:'vision',url:vendor.url,model:modelId,key})
          const {tex,ms}=await testMathAiConfig({...packet.cfg,key:packet.key})
          new Notice(label('连接正常 · 识别结果：'+tex+'（'+ms+' ms）','Connected · Result: '+tex+' ('+ms+' ms)'),6000)
        }catch(e){
          const msg=String(e?.message||'').replace(/[\r\n]+/g,' ').slice(0,120)
          new Notice(label('测试失败 · '+(msg||'请检查 API Key 或网络代理'),'Test failed · '+(msg||'Check API key or network.')),8000)
        }finally{c.buttonEl.disabled=false}
      }))
      let pushBtn
      actions.addButton(c=>{
        pushBtn=c.onClick(()=>{
          const saved=loadMathAiConfig(p)
          if(saved)p.session?.pushMathAiConfig(saved)
        })
      })
      if(cfg)actions.addButton(c=>c.setButtonText(label('清除','Clear')).onClick(()=>save(true)))
      const updatePush=()=>{
        const saved=loadMathAiConfig(p),paired=!!p.session?.paired
        const peer=paired?peerLabel(p.session,label):''
        pushBtn.setButtonText(paired?label('同步到 '+peer,'Sync to '+peer):label('同步到对端','Sync to device'))
        pushBtn.buttonEl.disabled=!saved||!paired
        actions.setDesc(paired&&saved?
          label('已连接 '+peer+'，点击「同步到 '+peer+'」即可加密推送配置与密钥（不写入仓库）。','Connected to '+peer+'. Tap Sync to send settings over the encrypted link.'):
          label('保存后点「测试连接」验证；连接已配对设备后可一键加密推送配置。','Test after saving; connect a paired device to sync settings securely.'))
      }
      p.refreshMathAiStatus=updatePush
      updatePush()
    }
    render()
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
      p.refreshMathAiStatus?.()
      p.refreshOverview?.()
    }
    p.refreshSession()
  }
}
module.exports=class Sketchleaf extends Plugin {
  runDiagnostics(){return diagnose(this)}
  updateStatusBar(){
    const el=this.statusBarEl
    if(!el)return
    const {tr:label}=settingsLocale(this)
    const session=this.session,active=!!session||!!this.link,paired=!!this.device
    const show=!!this.options?.live&&(active||paired)
    el.hidden=!show
    if(!show)return
    const state=session?.paired?'connected':active?'connecting':'offline'
    el.dataset.conn=state
    const peer=peerLabel(session,label)
    const text=state==='connected'?label('Sketchleaf · 已连接 '+peer,'Sketchleaf · '+peer):
      state==='connecting'?label('Sketchleaf · 连接中…','Sketchleaf · Connecting…'):
      label('Sketchleaf · 未连接','Sketchleaf · Offline')
    el.textContent=''
    el.createEl('span',{cls:'ii-status-dot'})
    el.createEl('span').textContent=text
    el.title=retiredPair(this.device)?retiredHelp(label):state==='connected'?label('已连接 '+peerDetail(session,label)+' · 点击管理或断开','Connected to '+peerDetail(session,label)+' · Click to manage'):
      state==='connecting'?(this.link?.statusFor?.(label)||this.link?.status||label('正在连接…','Connecting…')):
      label('已配对（未连接）· 点击重连或管理','Paired (offline) · Click to reconnect')
  }
  showConnectionMenu(e){
    const Menu=require('obsidian').Menu
    if(!Menu){
      if(this.session||this.link)disconnect(this)
      else if(this.device)connectDevice(this,this.device)
      return
    }
    const {tr:label}=settingsLocale(this)
    const menu=new Menu()
    const session=this.session,active=!!session||!!this.link,paired=!!this.device
    const summary=retiredPair(this.device)?label('旧配对方式已停用','Pairing method retired'):session?.paired?label('已连接：'+peerDetail(session,label),'Connected: '+peerDetail(session,label)):
      active?(this.link?.statusFor?.(label)||this.link?.status||label('正在连接…','Connecting…')):
      paired?label('已配对 · 当前未连接','Paired · Offline'):label('未配对设备','Not paired')
    menu.addItem(item=>item.setTitle(summary).setDisabled(true))
    menu.addSeparator()
    if(session?.paired){
      if(session.sender&&!this.companion)menu.addItem(item=>item.setTitle(label('进入伴随模式','Start companion')).setIcon('tablet').onClick(()=>session.accompany()))
      menu.addItem(item=>item.setTitle(label('断开连接（两端同时断开）','Disconnect both devices')).setIcon('unplug').onClick(()=>disconnect(this)))
    }else if(active){
      menu.addItem(item=>item.setTitle(label('取消连接','Cancel connection')).setIcon('x').onClick(()=>disconnect(this)))
    }else if(paired){
      if(!retiredPair(this.device))menu.addItem(item=>item.setTitle(label('重新连接','Reconnect')).setIcon('link').onClick(()=>connectDevice(this,this.device)))
    }else{
      menu.addItem(item=>item.setTitle(label('显示配对二维码','Show pairing QR')).setIcon('qr-code').onClick(()=>deviceDialog(this)))
    }
    if(paired)menu.addItem(item=>item.setTitle(label('移除配对','Forget device')).setIcon('trash-2').onClick(()=>disconnect(this,true)))
    menu.addItem(item=>item.setTitle(label('打开 Sketchleaf 设置','Open Sketchleaf settings')).setIcon('settings').onClick(()=>{
      const settings=this.app.setting
      if(!settings?.open||!settings.openTabById)return new Notice(label('请打开设置 → Sketchleaf','Go to Settings → Sketchleaf'))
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
    this.mathAiDialog?.close()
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
      else new Notice(settingsLocale(this).tr('无效的局域网二维码','Invalid LAN QR code'))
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
