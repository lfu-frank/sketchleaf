const {Plugin, PluginSettingTab, Setting, getLanguage, MarkdownRenderChild, Notice, TFile, setIcon} = require('obsidian')
const chinese=(getLanguage?.()||document.documentElement.lang||navigator.language).toLowerCase().startsWith('zh')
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
  "允许手指绘图": "Draw with a finger",
  "切换笔粗": "Change stroke width",
  "复制选中笔迹": "Duplicate selection",
  "删除选中笔迹": "Delete selection",
  "切换纸张": "Change paper",
  "缩放画布": "Zoom",
  "向下加长画布": "Extend board",
  "实时预览": "Live preview",
  "重新读取或重试保存": "Reload or retry saving",
  "编辑画板": "Edit board",
  "编辑": "Edit",
  "手写画板": "Drawing board",
  "断开实时预览": "Disconnect preview",
  "实时预览 · 只读": "Preview · Read only",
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
  "画板超出实时预览容量，仍可使用文件同步": "Board too large for live preview. Use file sync instead",
  "实时发送中断": "Preview interrupted",
  "会话已关闭": "Session closed",
  "请粘贴完整配对码": "Paste the complete code",
  "请在两端打开同一张画板": "Open the same board on both devices",
  "配对码不匹配": "Incorrect pairing code",
  "已退出实时预览，显示本机 SVG": "Preview ended. Showing local SVG",
  "当前设备不支持 WebRTC": "WebRTC unavailable",
  "实时预览 · 单张画板": "Live preview · One board",
  "两端打开同一张图，连接同一 Wi-Fi。只与自己的设备交换临时码。书写端保存 SVG，预览端只显示笔迹。断开后显示本机的 SVG 文件。": "Open the same board on both devices on the same Wi-Fi. Only exchange codes with your own devices. The writer saves the SVG. The viewer shows a read-only preview until disconnected.",
  "配对码": "Pairing code",
  "接收端在这里粘贴书写端的邀请码": "Viewer: paste the invitation from the writer",
  "配对失败，请关闭后重试。": "Pairing failed. Close and try again. ",
  "正在生成临时码…": "Generating a temporary code…",
  "会话结束，请关闭后重试": "Session ended. Close and try again",
  "把邀请码复制到预览端，收到应答码后点下一步。": "Copy the invitation to the viewer. When you have its reply, select Next.",
  "把应答码复制回书写端，保持本窗口打开。": "Send this reply to the writer and keep this dialog open.",
  "复制配对码": "Copy code",
  "下一步": "Next",
  "粘贴预览端的应答码": "Paste the reply from the viewer",
  "粘贴应答码，点击连接。": "Paste the reply and select Connect.",
  "连接": "Connect",
  "书写端 · 生成邀请": "Writer · Create invitation",
  "预览端 · 接受邀请": "Viewer · Accept invitation",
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
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2,'0')).join('')
const pathOf = (id,legacy=false) => (legacy?'Inline Ink':folder) + '/' + id + '.svg'
const header = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640" width="1200" height="640" fill="none" stroke-linecap="round" stroke-linejoin="round">\n<rect width="1200" height="640" fill="white"/>\n'
function svgLine(l){
  const base='<polyline id="s'+l.id+'"'+(l.link?' data-link="'+l.link+'"':'')+' stroke="'+l.color+'" stroke-width="'+l.width+'"'+(l.marker?' stroke-opacity="0.42"':'')+' points="'+l.points.join(' ')+'"/>\n'
  if(!l.widths)return base
  return '<g visibility="hidden" data-widths="'+l.widths.join(',')+'">'+base+'</g>\n'+
    l.points.slice(1).map((pt,i)=>'<path stroke="'+l.color+'" stroke-width="'+l.widths[i+1]+'" d="M'+l.points[i]+' L'+pt+'"/>\n').join('')
}
// Keep a fixed-size display surface. Only content bounds affect the SVG extent.
const LIMIT=10000000
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&Math.abs(n)<=LIMIT)
const cleanText=s=>typeof s==='string'&&s.length>0&&s.length<=2000&&!/[\u0000-\u0008\u000b-\u001f\ufffe\uffff]/u.test(s)
function esc(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function svgText(l){
  const [[x,y],[u,v]]=l.points
  const spans=l.text.split('\n').map((row,i)=>'<tspan x="'+x+'" y="'+(y+l.size+i*Math.round(l.size*1.35))+'">'+esc(row)+'</tspan>').join('')
  return '<text id="s'+l.id+'" data-box="'+[x,y,u,v].join(',')+'" fill="'+l.color+'" font-size="'+l.size+'" font-family="sans-serif" xml:space="preserve">'+spans+'</text>\n'
}
function extent(lines){
  const {left,top,right,bottom}=bounds(lines)
  const x=left<0?left-32:0,y=top<0?top-32:0
  const width=(right>1200?right+32:1200)-x
  const h=lines.height||640
  return {x,y,width,height:(bottom>h?bottom+32:h)-y}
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
  line.points=points.map((p,i)=>i===0||i===points.length-1?p:p.map((v,k)=>Math.round((points[i-1][k]+v*4+points[i+1][k])/6)))
}
// Subdivide sparse segments, including straight lines, before cutting the stroke.
function cut(line,path,radius){
  const parts=[]
  let part=null,hit=false
  const r=radius+line.width/2
  const box=bounds([{points:path}])
  function point(p,w){
    if(inside(box,p,r)&&near(p,{points:path,width:0},r)){
      hit=true;part=null;return
    }
    if(!part){
      part={...line,link:undefined,id:uid(),points:[],widths:line.widths?[]:undefined}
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
  for (const match of data.matchAll(/(?:<g visibility="hidden" data-widths="([0-9,]+)">)?<polyline id="s([a-f0-9]{24})"(?: data-link="((?:_|[a-f0-9]{24}[0-3]):(?:_|[a-f0-9]{24}[0-3]))")? stroke="(#[a-f0-9]{6})" stroke-width="(\d+)"( stroke-opacity="0\.42")? points="([-0-9., ]+)"\/>/g)) {
    const [,pressure,id,link,color,width,opacity,points]=match
    order.set(id,match.index)
    const pairs = points.split(' ').map(p => p.split(',').map(Number))
    if (pairs.some(p=>p.length!==2 || !p.every(Number.isFinite))) throw Error(t('坐标异常'))
    const widths=pressure?.split(',').map(Number)
    if(widths&&(widths.length!==pairs.length||widths.some(w=>!Number.isInteger(w)||w<1||w>32)))throw Error(t('压感异常'))
    if(!pairs.every(validPoint))throw Error(t('坐标超出画板'))
    lines.push({id,link,widths,color,width:Number(width),marker:!!opacity,points:pairs})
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
    this.path=pathOf(id,legacy)
    this.views=new Set()
    this.lines=[]
    this.pending=[]
    this.undo=[]
    this.redo=[]
    this.status=t('正在读取')
    this.ready=false
  }
  render() { this.mirror?.publish(); for(const view of this.views) view.draw() }
  change(delta,history=true) {
    if(this.mirror&&!this.mirror.sender)return
    if(history) {
      this.undo.push(delta)
      if(this.undo.length>80) this.undo.shift()
      this.redo=[]
    }
    this.lines=apply(this.lines,delta)
    this.pending.push(delta)
    this.status=t('保存中')
    this.render()
    this.sync()
  }
  async sync() {
    if(this.busy) { this.again=true; return }
    this.busy=true
    do {
      this.again=false
      const batch=this.pending.slice()
      try {
        const file=this.vault.getAbstractFileByPath(this.path)
        if(!(file instanceof TFile)) throw Error(t('等待画板文件同步'))
        let data
        if(batch.length) {
          data=await this.vault.process(file,old=>encode(batch.reduce(apply,decode(old))))
        } else data=await this.vault.read(file)
        const saved=decode(data)
        this.pending.splice(0,batch.length)
        this.lines=this.pending.reduce(apply,saved)
        this.ready=true
        this.status=this.pending.length?t('保存中'):t('已存本地')
        this.error=false
      } catch(e) {
        this.status=(this.pending.length?t('未保存 · '):'')+e.message+t(' · 重试')
        this.error=true
        this.again=false
        console.warn('Sketchleaf',e)
      }
      this.render()
    } while(this.again || (!this.error && this.pending.length))
    this.busy=false
    this.release()
  }
  release() {
    if(!this.views.size && !this.busy && !this.pending.length) this.plugin.boards.delete(this.path)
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
const shapes=['line','arrow','rect','oval']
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
function inside({left,top,right,bottom},[x,y],pad=0){
  return x>=left-pad&&x<=right+pad&&y>=top-pad&&y<=bottom+pad
}
function offset(lines,dx,dy,height=640){
  const {left,top,right,bottom}=bounds(lines)
  return [clamp(dx,-LIMIT-left,LIMIT-right),clamp(dy,-LIMIT-top,LIMIT-bottom)]
}
const pens=[t('墨黑'),t('蓝色'),t('红色'),t('绿色')]
const markers=['#ffd426','#51cefc','#ff7aaf','#58de93']
const papers=[t('点阵'),t('方格'),t('横线'),t('白纸')]
function recognize(points,height){
  const {left,top,right,bottom}=bounds([{points}])
  const w=right-left,h=bottom-top
  const start=points[0],end=points.at(-1)
  if(Math.min(w,h)>=24&&points.length>=5&&Math.hypot(start[0]-end[0],start[1]-end[1])<Math.min(w,h)*.38){
    const norm=points.map(([x,y])=>[2*(x-left)/w-1,2*(y-top)/h-1])
    const corners=norm.filter(([x,y])=>Math.min(Math.abs(x),Math.abs(y))>.79)
    const hits=new Set(corners.map(([x,y])=>Math.sign(x)+','+Math.sign(y)))
    const mode=hits.size>=3?'rect':norm.every(p=>Math.abs(Math.hypot(...p)-1)<.3)?'oval':null
    if(mode)return geometry(mode,[left,top],[right,bottom],height)
  }
  if(Math.hypot(start[0]-end[0],start[1]-end[1])>25&&points.every(p=>near(p,{points:[start,end],width:0},Math.max(10,Math.max(w,h)*.1)))){
    const [x,y]=start,[u,v]=end
    return [start,[w<h*.12?x:u,h<w*.12?y:v]]
  }
  return points
}
function ports(line){
  const pts=line.points
  if(![5,81].includes(pts.length)||pts[0].join()!==pts.at(-1).join())return []
  const {left,top,right,bottom}=bounds([line])
  const x=Math.round((left+right)/2),y=Math.round((top+bottom)/2)
  return [[x,top],[right,y],[x,bottom],[left,y]]
}
function snap(lines,point){
  let best={point,key:'_'},dist=34
  for(const line of lines)ports(line).forEach((pt,i)=>{
    const d=Math.hypot(point[0]-pt[0],point[1]-pt[1])
    if(d<dist){best={point:pt,key:line.id+i};dist=d}
  })
  return best
}
function follow(lines,remove,add,copy,height){
  const moved=new Map(remove.map((l,i)=>[l.id,add[i]]))
  const retired=[]
  for(const l of lines){
    if(!l.link)continue
    const refs=l.link.split(':')
    const nodes=refs.map(key=>moved.get(key.slice(0,-1)))
    const own=moved.get(l.id)
    if(!own&&(copy||!nodes.some(Boolean)))continue
    const keys=refs.map((key,i)=>nodes[i]?nodes[i].id+key.slice(-1):own?'_':key)
    const endpoints=refs.map((key,i)=>nodes[i]?ports(nodes[i])[+key.slice(-1)]:(own||l).points[i])
    if(!endpoints.every(Boolean))continue
    const next=own||{...l,id:uid()}
    next.points=geometry('arrow',...endpoints,height)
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
function installZoom(panel){
  const {canvas,root}=panel
  const fingers=new Map()
  let last,drag,owner
  panel.zoom=1
  panel.x=panel.y=0
  panel.world=(x,y)=>[panel.x+x/panel.zoom,panel.y+y/panel.zoom]
  panel.zoomTo=(z,from,to)=>{
    const [x,y]=panel.world(from.x,from.y)
    panel.zoom=clamp(z,.05,6)
    panel.x=clamp(x-to.x/panel.zoom,-LIMIT,LIMIT)
    panel.y=clamp(y-to.y/panel.zoom,-LIMIT,LIMIT)
    panel.zoomBtn.textContent=Math.round(panel.zoom*100)+'%'
    panel.paint()
  }
  panel.fit=()=>{
    const items=panel.board.mirror?.lines||panel.board.lines
    const {x,y,width,height}=extent(items)
    panel.zoom=Math.min(1200/width,640/height)
    panel.x=x+(width-1200/panel.zoom)/2
    panel.y=y+(height-640/panel.zoom)/2
    panel.zoomBtn.textContent=Math.round(panel.zoom*100)+'%'
    panel.paint()
  }
  function local(e){
    const r=canvas.getBoundingClientRect()
    return {x:(e.clientX-r.left)*1200/r.width,y:(e.clientY-r.top)*640/r.height}
  }
  function metrics(){
    const [a,b]=fingers.values()
    return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}
  }
  // A toolbar press owns its entire gesture. Never turn its second contact into a click.
  const rejected=new Set()
  const stop=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}
  root.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('button')
    if(owner!==undefined||btn&&(panel.active||fingers.size||drag)){
      rejected.add(e.pointerId)
      stop(e)
      return
    }
    rejected.delete(e.pointerId)
    if(btn){
      owner=e.pointerId
      btn.setPointerCapture?.(owner)
    }
  },true)
  root.addEventListener('click',e=>{
    if(rejected.has(e.pointerId)||panel.active||drag||fingers.size||owner!==undefined)stop(e)
  },true)
  function end(e){
    if(owner===e.pointerId)owner=undefined
    if(drag?.id===e.pointerId)drag=null
    if(fingers.delete(e.pointerId))last=null
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,end,true)
  panel.clearGesture=()=>{fingers.clear();last=drag=null;owner=undefined;rejected.clear()}
  canvas.addEventListener('pointerdown',e=>{
    if(!panel.editing)return
    const touch=e.pointerType==='touch'
    if(panel.active&&!panel.active.touch||drag&&!drag.touch){stop(e);return}
    if(!touch&&last){stop(e);return}
    if(!touch&&e.pointerType==='pen'){
      if(panel.active?.touch)panel.abort()
      fingers.clear()
      drag=null
    }
    if(touch){
      if(fingers.size>=2){stop(e);return}
      fingers.set(e.pointerId,local(e))
      canvas.setPointerCapture(e.pointerId)
      if(fingers.size===2){
        panel.abort()
        drag=null
        last=metrics()
        stop(e)
        return
      }
    }
    if(panel.prefs.mode==='pan'){
      drag={id:e.pointerId,touch,at:local(e)}
      canvas.setPointerCapture(e.pointerId)
      stop(e)
    }
  },true)
  canvas.addEventListener('pointermove',e=>{
    if(panel.active&&!panel.active.touch)return
    if(fingers.has(e.pointerId))fingers.set(e.pointerId,local(e))
    if(last&&fingers.size===2){
      const next=metrics()
      panel.zoomTo(panel.zoom*next.dist/last.dist,last,next)
      last=next
      stop(e)
    }else if(drag?.id===e.pointerId){
      const next=local(e)
      panel.zoomTo(panel.zoom,drag.at,next)
      drag.at=next
      stop(e)
    }
  },true)
  canvas.addEventListener('wheel',e=>{
    if(!panel.editing||panel.active||panel.prefs.mode!=='pan'&&!e.ctrlKey)return
    e.preventDefault();e.stopPropagation()
    const pos=local(e)
    if(e.ctrlKey)panel.zoomTo(panel.zoom*Math.exp(-e.deltaY/200),pos,pos)
    else panel.zoomTo(panel.zoom,pos,{x:pos.x-e.deltaX,y:pos.y-e.deltaY})
  },{passive:false})
}
class Panel extends MarkdownRenderChild {
  constructor(el,board,parent=null) { super(el); this.board=board;this.parent=parent }
  onload() {
    const b=this.board
    b.views.add(this)
    const root=this.containerEl.createDiv({cls:'ii-board sketchleaf-board'})
    this.root=root
    root.contentEditable='false'
    const prefsDefault=b.plugin.options
    this.prefs=this.parent?.prefs||{mode:'pen',ink:prefsDefault.ink,marker:0,width:prefsDefault.width,finger:prefsDefault.finger}
    this.selected=new Set()
    this.paperKey='sketchleaf:paper:'+b.path
    this.paper=prefsDefault.paper
    try{
      const saved=b.plugin.app.loadLocalStorage(this.paperKey)
      if(saved!=null&&[0,1,2,3].includes(Number(saved)))this.paper=Number(saved)
    }catch{}
    this.editing=!!this.parent||b.plugin.fresh===b.path
    if(b.plugin.fresh===b.path)b.plugin.fresh=null
    const bar=this.bar=root.createDiv({cls:'ii-tools'})
    const strip=bar.createDiv({cls:'ii-strip'})
    let group=strip.createDiv({cls:'ii-group ii-tabs'})
    const button=(label,icon,act)=>{
      const btn=group.createEl('button',{attr:{type:'button','aria-label':label,title:label}})
      if(icon) setIcon(btn,icon)
      btn.onclick=()=>{if(!this.active) {act(); this.draw()}}
      return btn
    }
    this.shapePage=this.prefs.shapePage||false
    const tab=(title,icon,shape)=>{const btn=button(title,icon,()=>{
      this.shapePage=this.prefs.shapePage=shape
      this.selected.clear()
      this.prefs.mode=shape?this.prefs.lastShape||'line':this.prefs.lastInk||'pen'
    })
      btn.createEl('span').textContent=title
      return btn
    }
    this.inkTab=tab(t('书写'),'pencil',false)
    this.shapeTab=tab(t('图形'),'shapes',true)
    group=strip.createDiv({cls:'ii-group ii-common'})
    this.tools=new Map()
    const tool=(mode,label,icon)=>{
      this.tools.set(mode,button(label,icon,()=>{
        this.selected.clear()
        const p=this.prefs
        const common=['erase','cut','pan','text'].includes(mode)
        if(!common)p[this.shapePage?'lastShape':'lastInk']=mode
        p.mode=common&&p.mode===mode?(this.shapePage?p.lastShape||'line':p.lastInk||'pen'):mode
      }))
    }
    tool('erase',t('整笔擦除'),'eraser')
    tool('cut',t('局部擦除'),'scissors')
    tool('text',t('文本框'),'type')
    group=this.inkGroup=strip.createDiv({cls:'ii-group'})
    tool('pen',t('画笔'),'pen-tool')
    tool('marker',t('荧光笔'),'highlighter')
    tool('select',t('框选笔迹'),'square-dashed')
    tool('lasso',t('套索选择'),'lasso')
    group=this.shapeGroup=strip.createDiv({cls:'ii-group'})
    tool('auto',t('手绘识别'),'wand-2')
    tool('connect',t('吸附连接箭头'),'workflow')
    tool('line',t('直线'),'minus')
    tool('arrow',t('箭头'),'move-up-right')
    tool('rect',t('矩形'),'square')
    tool('oval',t('椭圆'),'circle')
    group=strip.createDiv({cls:'ii-group ii-history'})
    this.back=button(t('撤销'),'undo-2',()=>this.history(false))
    this.forward=button(t('重做'),'redo-2',()=>this.history(true))
    group=bar.createDiv({cls:'ii-group ii-end'})

    if(!this.parent)button(t('放大书写'),'maximize-2',()=>this.expand())
    const leave=()=>{
      if(this.parent){this.parent.dialog.close();return}
      this.editing=false
      this.selected.clear()
      this.clearGesture()
    }
    this.done=button(this.parent?t('退出大画板'):t('完成编辑'),'check',leave)
    this.done.className='ii-done'
    this.done.createEl('span').textContent=t('完成')
    const row=this.row=root.createDiv({cls:'ii-tools ii-options'})
    const options=row.createDiv({cls:'ii-strip'})
    group=options.createDiv({cls:'ii-group'})
    tool('pan',t('平移画布'),'hand')
    this.touch=button(t('允许手指绘图'),'fingerprint',()=>{this.prefs.finger=!this.prefs.finger})
    group=this.palette=options.createDiv({cls:'ii-group'})
    this.swatches=colors.map((color,i)=>{
      const btn=button(pens[i],null,()=>{
        const p=this.prefs
        if(p.mode==='marker')p.marker=i
        else {p.ink=i;if(p.mode==='cut'||p.mode==='erase'||p.mode==='pan')p.mode=this.shapePage?p.lastShape||'line':p.lastInk||'pen'}
      })
      btn.createEl('span')
      return btn
    })
    this.size=button(t('切换笔粗'),null,()=>{this.prefs.width=({2:4,4:8,8:2})[this.prefs.width]})
    group=this.actions=options.createDiv({cls:'ii-group'})
    this.hint=group.createEl('small')
    this.copy=button(t('复制选中笔迹'),'copy',()=>this.transform(24,24,true))
    this.remove=button(t('删除选中笔迹'),'trash-2',()=>this.transform(0,0,false,true))
    group=options.createDiv({cls:'ii-group ii-end'})
    this.paperBtn=button(t('切换纸张'),null,()=>{
      this.paper=(this.paper+1)%papers.length
      try{b.plugin.app.saveLocalStorage(this.paperKey,String(this.paper))}catch{}
      for(const v of b.views){v.paper=this.paper;v.draw()}
    })
    this.zoomBtn=button(t('缩放画布'),null,()=>{
      const center={x:600,y:320}
      this.zoomTo(this.zoom>=3?1:Math.floor(this.zoom)+1,center,center)
    })
    this.zoomBtn.textContent='100%'
    this.fitBtn=button(t('适应全部'),'scan',()=>this.fit())
    this.liveBtn=button(t('实时预览'),'radio',()=>pair(this))
    this.liveBtn.disabled=!b.ready
    group=this.statusBox=root.createDiv({cls:'ii-status'})
    this.info=button(t('重新读取或重试保存'),null,()=>b.sync())
    this.info.className='ii-info'
    group=this.launcher=root.createDiv({cls:'ii-launcher'})
    this.edit=button(t('编辑画板'),'pencil',()=>{this.editing=true})
    this.edit.createEl('span').textContent=t('编辑')
    this.edit.className='ii-edit'
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.editing&&!this.active){
        e.stopPropagation();e.preventDefault();leave();this.draw()
      }
    })
    this.viewport=root.createDiv({cls:'ii-viewport'})
    const canvas=this.viewport.createEl('canvas',{attr:{width:'2400',height:'1280','aria-label':t('手写画板')}})
    this.canvas=canvas
    canvas.tabIndex=-1
    this.ctx=canvas.getContext('2d')
    installZoom(this)
    if(this.parent){this.x=this.parent.x;this.y=this.parent.y;this.zoom=this.parent.zoom}
    for(const name of ['mousedown','click','dblclick','pointerdown','touchstart']) root.addEventListener(name,e=>e.stopPropagation())
    canvas.onpointerdown=e=>{
      const p=this.prefs
      if(!this.editing||(b.mirror&&!b.mirror.sender)||!b.ready || this.active || p.mode==='pan' || (e.pointerType==='touch'&&!p.finger&&p.mode!=='text') || (e.button!==0&&e.button!==5)) return
      e.preventDefault()
      canvas.focus({preventScroll:true})
      canvas.setPointerCapture(e.pointerId)
      const mode=e.button===5?'erase':p.mode
      const marker=mode==='marker'
      this.active={touch:e.pointerType==='touch',pid:e.pointerId,mode,hidden:new Set(),line:{id:uid(),color:marker?markers[p.marker]:colors[p.ink],width:marker?p.width*7:p.width,marker,points:[]}}
      this.sample(e)
    }
    canvas.onpointermove=e=>{
      if(this.active?.pid!==e.pointerId) return
      const events=e.getCoalescedEvents?.()
      if(events?.length && ['pen','marker','erase'].includes(this.active.mode)){
        for(const event of events)this.sample(event)
      } else this.sample(e)
    }
    canvas.onpointerup=e=>{if(this.active?.pid===e.pointerId){this.sample(e);this.finish()}}
    canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(this.active?.pid===e.pointerId)this.abort()}
    this.draw()
    b.sync()
  }
  abort(){
    clearTimeout(this.active?.timer)
    this.active=null
    if(this.prefs.mode==='text')this.selected.clear()
    this.paint()
    this.board.mirror?.publish()
  }
  findText(at){
    return this.board.lines.slice().reverse().find(l=>l.text&&inside(bounds([l]),at,6/this.zoom))
  }
  editText(at){
    if(this.textDialog)return
    const b=this.board
    const old=this.findText(at)
    const [x,y]=old?.points[0]||at
    const d=this.textDialog=this.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog ii-text'})
    d.setAttribute('aria-label',t('文本框'))
    d.onclose=()=>{d.remove();this.textDialog=null}
    const input=d.createEl('textarea',{attr:{'aria-label':t('文本框'),placeholder:t('输入文字'),rows:4,maxlength:2000}})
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
      if((b.mirror&&!b.mirror.sender)||old&&!b.lines.some(l=>l.id===old.id)){
        new Notice(t('画板已变化，请重新打开文本框'))
        return
      }
      b.change({remove:old?[old]:[],add})
      d.close()
    }
    if(old)button(t('删除文字'),()=>commit([])).className='ii-delete'
    button(t('取消'),()=>d.close())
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
      const points=[[x,y],[x+w,y+h]]
      if(!points.every(validPoint)){new Notice(t('坐标超出画板'));return}
      commit([{id:uid(),text,size,width:1,color:palette.value,points}])
    }
    button(t('保存文字'),save).className='mod-cta'
    d.onkeydown=e=>{
      e.stopPropagation()
      if(!e.isComposing&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();save()}
    }
    d.showModal()
    input.focus()
  }
  expand(){
    const dialog=this.dialog=this.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog'})
    dialog.setAttribute('aria-label',t('放大书写'))
    const child=this.child=new Panel(dialog,this.board,this)
    dialog.onclose=()=>this.collapse()
    dialog.showModal()
    child.load()
  }
  collapse(){
    if(!this.dialog)return
    this.dialog.onclose=null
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
    if(d){this.selected.clear();to.push(d);b.change(redo?d:reverse(d),false)}
  }
  selection(){return this.board.lines.filter(l=>this.selected.has(l.id))}
  transform(dx,dy,copy=false,remove=false){
    const lines=this.selection()
    if(!lines.length)return
    const [tx,ty]=offset(lines,dx,dy,this.height)
    if(!remove&&!tx&&!ty)return
    const add=remove?[]:lines.map(l=>({...l,id:uid(),points:l.points.map(([x,y])=>[x+tx,y+ty])}))
    if(!remove)lines.push(...follow(this.board.lines,lines,add,copy,this.height))
    this.selected=new Set(add.map(l=>l.id))
    this.board.change({remove:copy?[]:lines,add})
  }
  preview(){
    if(this.frame)return
    this.frame=requestAnimationFrame(()=>{this.frame=null;this.paint()})
  }
  sample(e) {
    const rect=this.canvas.getBoundingClientRect()
    if(!rect.width||!rect.height)return
    const p=this.world(clamp((e.clientX-rect.left)*1200/rect.width,0,1200),clamp((e.clientY-rect.top)*640/rect.height,0,640)).map(n=>clamp(Math.round(n),-LIMIT,LIMIT))
    const a=this.active
    if(!a.start){
      a.start=p
      if(a.mode==='select'||a.mode==='lasso'){
        const lines=this.selection()
        if(lines.length&&inside(bounds(lines),p,15))a.mode='move'
        else this.selected.clear()
      }
    }
    if(a.end&&a.end[0]===p[0]&&a.end[1]===p[1])return
    this.board.mirror?.publish()
    a.end=p
    if(a.mode==='text'){
      a.label??=this.findText(a.start)
      if(a.label&&Math.hypot(p[0]-a.start[0],p[1]-a.start[1])*this.zoom*rect.width/1200>6){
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
    if(a.mode==='select'||a.mode==='move'){this.preview();return}
    if(a.mode==='cut'){
      a.path??=[]
      a.path.push(p)
      a.radius=14*1200/rect.width/this.zoom
      this.preview()
      return
    }
    if(a.mode==='erase'){
      const count=a.hidden.size
      const r=12*1200/rect.width/this.zoom
      const [x,y]=a.previous||p
      const n=clamp(Math.ceil(Math.hypot(p[0]-x,p[1]-y)/r),1,160)
      for(let i=1;i<=n;i++){
        const at=[x+(p[0]-x)*i/n,y+(p[1]-y)*i/n]
        for(const l of this.board.lines)if(!a.hidden.has(l.id)&&near(at,l,r))a.hidden.add(l.id)
      }
      a.previous=p
      if(count!==a.hidden.size)this.preview()
      return
    }
    if(a.mode==='connect'){
      const from=snap(this.board.lines,a.start),to=snap(this.board.lines,p)
      a.line.link=from.key+':'+to.key
      a.line.points=geometry('arrow',from.point,to.point,this.height)
      this.preview()
      return
    }
    if(shapes.includes(a.mode)){
      a.line.points=geometry(a.mode,a.start,p,this.height)
      this.preview()
      return
    }
    const points=a.line.points,last=points[points.length-1]
    points.push(p)
    if(this.board.plugin.options.pressure&&a.mode==='pen'&&e.pointerType==='pen'){
      a.line.widths??=[]
      a.line.widths.push(e.pressure>0?Math.max(1,Math.round(a.line.width*(.3+1.5*e.pressure))):a.line.widths.at(-1)||a.line.width)
    }
    if(a.line.marker)this.preview()
    else this.stroke(a.line,[last||p,p])
    // Straighten a mostly straight gesture after holding still.
    if(a.anchor&&Math.hypot(p[0]-a.anchor[0],p[1]-a.anchor[1])<5)return
    a.anchor=p
    clearTimeout(a.timer)
    const distance=Math.hypot(p[0]-a.start[0],p[1]-a.start[1])
    if(this.board.plugin.options.straighten&&distance>45)a.timer=setTimeout(()=>{
      if(this.active!==a||points.some(pt=>!near(pt,{points:[a.start,a.end],width:0},Math.max(10,distance*.1))))return
      delete a.line.widths; a.mode='line'
      a.line.points=[a.start,a.end]
      this.paint()
    },480)
  }
  finish() {
    const a=this.active
    if(!a)return
    clearTimeout(a.timer)
    this.active=null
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
      this.transform(a.end[0]-a.start[0],a.end[1]-a.start[1])
      if(a.label)this.selected.clear()
      this.draw()
      return
    }
    if(a.mode==='cut'){
      const remove=[],add=[]
      for(const line of this.board.lines){
        if(line.text)continue
        const pieces=cut(line,a.path,a.radius)
        if(pieces){remove.push(line);add.push(...pieces)}
      }
      if(remove.length)this.board.change({remove,add})
      else this.draw()
      return
    }
    if((shapes.includes(a.mode)||a.mode==='connect')&&a.start[0]===a.end[0]&&a.start[1]===a.end[1]){
      this.draw()
      return
    }
    if(a.mode==='auto')a.line.points=recognize(a.line.points,this.height)
    if(a.mode==='pen')smooth(a.line)
    if(a.line.points.length===1&&a.line.widths)a.line.widths.push(a.line.widths[0])
    const remove=this.board.lines.filter(l=>a.hidden.has(l.id))
    if(a.line.points.length===1)a.line.points.push(a.line.points[0])
    const add=a.line.points.length?[a.line]:[]
    if(remove.length||add.length)this.board.change({add,remove})
    else this.draw()
  }
  stroke(line,points=line.points) {
    const c=this.ctx
    if(line.text){
      const [x,y]=line.points[0]
      c.save()
      c.font=line.size+'px sans-serif'
      c.fillStyle=line.color
      c.textBaseline='alphabetic'
      line.text.split('\n').forEach((text,i)=>c.fillText(text,x,y+line.size+i*Math.round(line.size*1.35)))
      c.restore()
      return
    }
    c.strokeStyle=line.color
    c.globalAlpha=line.marker ? .42 : 1
    c.lineWidth=line.width
    c.lineCap=c.lineJoin='round'
    if(line.widths){
      for(let i=1;i<points.length;i++){
        c.lineWidth=line.widths[points===line.points?i:line.widths.length-1]
        c.beginPath();c.moveTo(...points[i-1]);c.lineTo(...points[i]);c.stroke()
      }
      return
    }
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.stroke()
    c.globalAlpha=1
  }
  paint(){
    const c=this.ctx,a=this.active
    const mirror=this.board.mirror
    const content=mirror?.lines||this.board.lines
    this.height=640
    c.setTransform(2,0,0,2,0,0)
    c.clearRect(0,0,1200,640)
    if(!this.editing){
      const {x,y,width,height}=extent(content)
      this.zoom=Math.min(1200/width,640/height)
      this.x=x+(width-1200/this.zoom)/2
      this.y=y+(height-640/this.zoom)/2
    }
    this.zoomBtn.textContent=Math.round(this.zoom*100)+'%'
    c.scale(this.zoom,this.zoom)
    c.translate(-this.x,-this.y)
    const grid=(this.paper===0?32:40)*this.zoom
    const step=grid<16?grid*Math.ceil(16/grid):grid
    this.canvas.style.backgroundSize=step/12+'% '+step/6.4+'%'
    this.canvas.style.backgroundPosition=(-this.x*this.zoom%step)/(1200-step)*100+'% '+(-this.y*this.zoom%step)/(640-step)*100+'%'
    const selecting=a?.mode==='move'||['select','lasso'].includes(this.prefs.mode)
    const lines=selecting?this.selection():[]
    const [dx,dy]=a?.mode==='move'?offset(lines,a.end[0]-a.start[0],a.end[1]-a.start[1],this.height):[0,0]
    for(const line of content){
      if(a?.hidden.has(line.id))continue
      if(selecting&&this.selected.has(line.id)){
        c.save();c.translate(dx,dy);this.stroke(line);c.restore()
      }else this.stroke(line)
    }
    if(this.editing&&!mirror?.lines&&this.prefs.mode==='connect'){
      c.save()
      c.fillStyle='#3170df'
      for(const line of this.board.lines)for(const pt of ports(line)){
        c.beginPath();c.arc(...pt,6,0,2*Math.PI);c.fill()
      }
      c.restore()
    }
    if(a?.loop){
      c.save();c.setLineDash([8,5])
      this.stroke({points:[...a.loop,a.loop[0]],width:2,color:'#336edf'})
      c.restore()
    }
    if(a?.path){
      c.save();c.globalCompositeOperation='destination-out'
      this.stroke({points:[a.path[0],...a.path],color:'#000',width:2*a.radius})
      c.restore()
    }
    if(a?.line.points.length)this.stroke(a.line)
    if(lines.length||a?.mode==='select'){
      const box=lines.length?bounds(lines):bounds([{points:[a.start,a.end]}])
      const pad=lines.length?10:0
      c.save()
      c.translate(dx,dy)
      c.setLineDash([9,6])
      c.lineWidth=2
      c.strokeStyle='#336edf'
      c.fillStyle='#336edf12'
      const args=[box.left-pad,box.top-pad,box.right-box.left+2*pad,box.bottom-box.top+2*pad]
      c.fillRect(...args);c.strokeRect(...args)
      c.restore()
    }
  }
  draw() {
    const b=this.board,p=this.prefs
    this.paint()
    this.root.classList.toggle('ii-editing',this.editing)
    this.bar.hidden=this.row.hidden=!this.editing
    this.launcher.hidden=this.editing
    this.inkGroup.hidden=this.shapePage
    this.shapeGroup.hidden=!this.shapePage
    this.inkTab.setAttribute('aria-pressed',String(!this.shapePage))
    this.shapeTab.setAttribute('aria-pressed',String(this.shapePage))
    this.statusBox.hidden=!b.error&&!b.mirror?.live&&b.ready&&!b.pending.length
    const receiving=b.mirror&&!b.mirror.sender
    this.back.disabled=!!receiving||!b.undo.length
    this.forward.disabled=!!receiving||!b.redo.length
    this.liveBtn.hidden=!b.plugin.options.live
    this.liveBtn.disabled=!b.mirror&&(!b.ready||b.error||b.pending.length>0)
    this.liveBtn.setAttribute('aria-pressed',String(!!b.mirror?.live))
    this.liveBtn.title=b.mirror?t('断开实时预览'):t('实时预览')
    this.info.textContent=b.mirror?.live?(receiving?t('实时预览 · 只读'):t('发送中 · ')+b.status):b.status
    this.info.classList.toggle('ii-error',!!b.error)
    this.size.textContent=({2:t('细'),4:t('中'),8:t('粗')})[p.width]
    const mark=(el,on)=>el.setAttribute('aria-pressed',String(!!on))
    const marker=p.mode==='marker'
    this.swatches.forEach((btn,i)=>{
      const label=marker?[t('柠檬黄'),t('天蓝'),t('粉色'),t('薄荷绿')][i]:pens[i]
      btn.title=label
      btn.setAttribute('aria-label',label)
      btn.firstElementChild.style.backgroundColor=(marker?markers:colors)[i]
      mark(btn,(marker?p.marker:p.ink)===i)
    })
    for(const [mode,btn] of this.tools)mark(btn,p.mode===mode)
    mark(this.touch,p.finger)
    this.palette.hidden=['select','lasso'].includes(p.mode)
    this.actions.hidden=!this.palette.hidden
    const n=this.selection().length
    this.hint.textContent=n?t('拖动选区 · ')+n+t(' 笔'):p.mode==='lasso'?t('圈住整笔'):t('框住整笔')
    this.copy.disabled=this.remove.disabled=!!receiving||!n
    this.paperBtn.textContent=papers[this.paper]
    this.canvas.dataset.paper=this.paper
    this.canvas.style.touchAction=this.editing?'none':'auto'
    this.canvas.style.cursor=!this.editing?'default':p.mode==='pan'?'grab':p.mode==='text'?'text':'crosshair'
  }
  onunload() {
    this.textDialog?.close()
    this.clearGesture()
    this.pairDialog?.close()
    this.collapse()
    if(this.active?.mode==='text')this.abort();else this.finish()
    cancelAnimationFrame(this.frame)
    this.board.views.delete(this)
    if(!this.board.views.size)this.board.mirror?.stop()
    this.board.release()
    this.root.remove()
  }
}
// A session mirrors one board. Only the sender writes the vault.
// Never render peer-supplied markup or interpret filenames from peers.
const wireLimit=4000000
function parseFrame(data){
  const {height,lines}=JSON.parse(data)
  if(![640,1280,1920,2560].includes(height)||!Array.isArray(lines)||lines.length>25000)throw Error(t('画板数据无效'))
  for(const l of lines){
    if(l.text!==undefined&&(!cleanText(l.text)||![18,24,32,40,56,72].includes(l.size)||l.points?.length!==2))throw Error(t('画板数据无效'))
    if(typeof l.color!=='string'||!/^#[a-f0-9]{6}$/.test(l.color)||!Number.isInteger(l.width)||l.width<1||l.width>64||
      !Array.isArray(l.points)||!l.points.length||!l.points.every(validPoint)||
      (l.widths!==undefined&&(!Array.isArray(l.widths)||l.widths.length!==l.points.length||l.widths.some(w=>!Number.isInteger(w)||w<1||w>32))))throw Error(t('笔迹无效'))
  }
  return Object.assign(lines,{height})
}
class Mirror {
  constructor(board,sender){
    this.board=board
    this.sender=sender
    this.pc=new RTCPeerConnection({iceServers:[]})
    this.pc.onconnectionstatechange=()=>{
      if(['failed','closed'].includes(this.pc.connectionState))this.stop(t('连接已结束'))
    }
    this.pc.ondatachannel=e=>{
      if(sender||this.channel||e.channel.label!=='ink-v1')return e.channel.close()
      this.attach(e.channel)
    }
    if(sender)this.attach(this.pc.createDataChannel('ink-v1'))
    this.timer=setTimeout(()=>this.stop(t('配对超时，请重新发起')),180000)
    board.mirror=this
  }
  attach(channel){
    this.channel=channel
    channel.onclose=channel.onerror=()=>this.stop(t('连接已断开'))
    channel.onopen=()=>{
      if(this.closed)return
      clearTimeout(this.timer)
      this.live=true
      this.board.render()
      this.publish()
      this.onlive?.()
    }
    let buffer=''
    channel.onmessage=e=>{
      if(this.closed)return
      try{
        if(this.sender||typeof e.data!=='string'||e.data.length>16384||buffer.length+e.data.length>wireLimit)throw Error()
        if(e.data==='!'){
          this.lines=parseFrame(buffer)
          buffer=''
          this.board.render()
        }else buffer+=e.data
      }catch{this.stop(t('无效的画板数据，已断开'))}
    }
  }
  publish(){
    if(!this.live||!this.sender||this.flush||this.closed)return
    this.flush=setTimeout(()=>{
      this.flush=null
      if(this.closed)return
      if(this.channel.bufferedAmount>128000){this.publish();return}
      try{
        const b=this.board
        const lines=b.lines.slice()
        for(const v of b.views)if(v.active?.line.points.length)lines.push(v.active.line)
        const frame=JSON.stringify({height:b.lines.height||640,lines}).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
        if(frame.length>wireLimit)return this.stop(t('画板超出实时预览容量，仍可使用文件同步'))
        for(let i=0;i<frame.length;i+=12000)this.channel.send(frame.slice(i,i+12000))
        this.channel.send('!')
      }catch{this.stop(t('实时发送中断'))}
    },65)
  }
  async local(){
    const pc=this.pc
    await pc.setLocalDescription(this.sender?await pc.createOffer():await pc.createAnswer())
    if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
      const timer=setTimeout(done,3500)
      function done(){
        clearTimeout(timer)
        pc.removeEventListener('icegatheringstatechange',onchange)
        resolve()
      }
      function onchange(){if(pc.iceGatheringState==='complete')done()}
      pc.addEventListener('icegatheringstatechange',onchange)
    })
    if(this.closed||!pc.localDescription)throw Error(t('会话已关闭'))
    return btoa(JSON.stringify({path:this.board.path,type:pc.localDescription.type,sdp:pc.localDescription.sdp}))
  }
  async remote(code){
    if(!code||code.length>64000)throw Error(t('请粘贴完整配对码'))
    const {path,type,sdp}=JSON.parse(atob(code.trim()))
    if(path!==this.board.path)throw Error(t('请在两端打开同一张画板'))
    if(type!==(this.sender?'answer':'offer')||typeof sdp!=='string'||!sdp.includes('m=application ')||/^m=(audio|video) /m.test(sdp))throw Error(t('配对码不匹配'))
    await this.pc.setRemoteDescription({type,sdp})
  }
  stop(reason){
    if(this.closed)return
    this.closed=true
    clearTimeout(this.timer);clearTimeout(this.flush)
    this.live=false
    this.pc.close()
    if(this.board.mirror===this)this.board.mirror=null
    this.board.render()
    this.onstop?.()
    if(reason)new Notice(reason)
  }
}
function pair(panel){
  const board=panel.board
  if(board.mirror){board.mirror.stop(t('已退出实时预览，显示本机 SVG'));return}
  if(typeof RTCPeerConnection==='undefined')return new Notice(t('当前设备不支持 WebRTC'))
  const d=panel.pairDialog=panel.root.ownerDocument.body.createEl('dialog',{cls:'ii-dialog ii-pair'})
  let session
  d.onclose=()=>{
    if(!session?.live)session?.stop()
    d.remove()
    panel.pairDialog=null
  }
  d.createEl('h3').textContent=t('实时预览 · 单张画板')
  d.createEl('p').textContent=t('两端打开同一张图，连接同一 Wi-Fi。只与自己的设备交换临时码。书写端保存 SVG，预览端只显示笔迹。断开后显示本机的 SVG 文件。')
  const status=d.createEl('p')
  const field=d.createEl('textarea',{attr:{'aria-label':t('配对码'),placeholder:t('接收端在这里粘贴书写端的邀请码')}})
  const controls=d.createDiv({cls:'ii-group'})
  const action=(title,fn)=>{
    const btn=controls.createEl('button')
    btn.textContent=title
    btn.onclick=async()=>{
      btn.disabled=true
      try{await fn()}catch(e){session?.stop();status.textContent=t('配对失败，请关闭后重试。')+e.message}
    }
    return btn
  }
  const start=async sender=>{
    controls.replaceChildren()
    status.textContent=t('正在生成临时码…')
    session=new Mirror(board,sender)
    session.onlive=()=>d.close()
    session.onstop=()=>{status.textContent=t('会话结束，请关闭后重试')}
    if(!sender)await session.remote(field.value)
    field.value=await session.local()
    field.readOnly=true
    status.textContent=sender?t('把邀请码复制到预览端，收到应答码后点下一步。'):t('把应答码复制回书写端，保持本窗口打开。')
    field.select()
    action(t('复制配对码'),async()=>{
      try{await navigator.clipboard.writeText(field.value)}catch{field.select()}finally{controls.querySelector("button").disabled=false}
    })
    if(sender)action(t('下一步'),()=>{
      field.value='';field.readOnly=false;field.placeholder=t('粘贴预览端的应答码');field.focus()
      status.textContent=t('粘贴应答码，点击连接。')
      controls.replaceChildren()
      action(t('连接'),()=>session.remote(field.value))
    })
  }
  action(t('书写端 · 生成邀请'),()=>start(true))
  action(t('预览端 · 接受邀请'),()=>start(false))
  const close=d.createEl('button')
  close.textContent=t('取消')
  close.onclick=()=>d.close()
  d.showModal()
}
async function mirrorTest(plugin){
  const a=new Board(plugin,uid()),b=new Board(plugin,uid())
  b.path=a.path
  a.lines=[{id:uid(),color:colors[0],points:[[20,20],[90,80]],width:4}]
  const tx=new Mirror(a,true),rx=new Mirror(b,false)
  let timer
  try{
    await rx.remote(await tx.local())
    await tx.remote(await rx.local())
    await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error(t('本机双端连接超时'))),10000)
      let step=0
      b.render=()=>{
        if(rx.closed||!rx.lines)return
        if(step===0&&rx.lines[0]?.points[1][0]===90){
          step++
          a.lines=[]
          tx.publish()
        }else if(step===1&&!rx.lines.length&&!b.lines.length)resolve()
      }
      b.render()
    })
  }finally{clearTimeout(timer);tx.stop();rx.stop()}
}
async function diagnose(plugin){
  const el=document.body.createDiv()
  el.style.cssText='position:fixed;left:-3000px;width:800px;top:0'
  const board=new Board(Object.assign(Object.create(plugin),{options:{...defaults,live:plugin.options.live}}),uid())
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
    check(!panel.bar.hidden&&panel.launcher.hidden,t('展开菜单'))
    panel.shapeTab.click()
    check(!panel.shapeGroup.hidden&&panel.inkGroup.hidden,t('图形分组'))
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
    let result=t('收起、编辑、完成、压感、平滑、局部擦除')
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
    panel.zoomBtn.click()
    check(panel.zoom===2&&panel.canvas.width===2400,t('缩放'))
    panel.fitBtn.click()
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
    if(plugin.options.live&&typeof RTCPeerConnection!=='undefined'){
      await mirrorTest(plugin)
      result+=t('、WebRTC 双端收发')
    }
    new Notice('Sketchleaf '+plugin.manifest.version+t(' 自检通过 · ')+result,12000)
  }catch(e){new Notice(t('Sketchleaf 自检失败 · ')+e.message,15000);console.error(e)}
  finally{panel.unload();el.remove()}
}
const defaults=Object.freeze({paper:0,ink:0,width:4,finger:false,pressure:true,straighten:true,openNew:true,live:true})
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
  display(){
    const el=this.containerEl,p=this.plugin
    el.empty()
    const label=(cn,en)=>chinese?cn:en
    const heading=(cn,en)=>new Setting(el).setName(label(cn,en)).setHeading()
    const item=(cn,en,desc,help)=>new Setting(el).setName(label(cn,en)).setDesc(label(desc,help))
    const toggle=(key,...args)=>item(...args).addToggle(c=>c.setValue(p.options[key]).onChange(value=>p.update({[key]:value})))
    const pick=(key,choices,...args)=>item(...args).addDropdown(c=>{
      for(const [value,title] of Object.entries(choices))c.addOption(value,title)
      c.setValue(String(p.options[key])).onChange(value=>p.update({[key]:Number(value)}))
    })
    heading('画板默认值','Board defaults')
    pick('paper',papers,'纸张','Paper','单独换过纸张的画板会保留原来的选择。','Boards with a local paper override keep it.')
    pick('ink',pens,'画笔颜色','Pen color','重新打开画板后生效。','Applies when you reopen a board.')
    pick('width',{2:t('细'),4:t('中'),8:t('粗')},'笔画粗细','Stroke width','只影响之后绘制的笔迹。','Applies to new strokes after reopening a board.')
    toggle('openNew','插入后直接编辑','Edit new boards immediately','关闭后需点击画板右下角的编辑按钮。','Turn off to start in viewing mode.')
    heading('书写','Drawing')
    toggle('finger','默认允许手指绘图','Draw with a finger by default','使用触控笔时建议关闭，以减少手掌误触。重新打开画板生效。','Leave off to reduce accidental touches. Reopen the board to apply.')
    toggle('pressure','触控笔压感','Pen pressure','根据笔压调整线宽，需设备支持。','Vary the width of new pen strokes on supported devices.')
    toggle('straighten','停笔拉直','Hold to straighten','直线附近停笔约半秒后自动拉直。','Pause at the end of a nearly straight stroke for half a second.')
    heading('设备与维护','Devices and maintenance')
    toggle('live','显示实时预览入口','Show live preview','配对后通过 WebRTC 发送当前画板。关闭会断开现有连接，不影响文件同步。','Pair manually to share one board over WebRTC. Turning this off ends live sessions without changing file sync.')
    item('恢复默认设置','Restore defaults','保留所有笔迹和单张画板的纸张选择。','Keep drawings and individual paper choices.').addButton(c=>c.setButtonText(label('恢复默认','Reset')).onClick(async()=>{
      await p.update(defaults)
      this.display()
    }))
    item('画板功能自检','Run diagnostics','使用临时画布，不改写笔记。启用实时预览时会测试本机两个 WebRTC 端点。','Uses a temporary board. Tests two local WebRTC peers when live preview is enabled.').addButton(c=>c.setButtonText(label('运行自检','Run checks')).onClick(async()=>{
      c.setDisabled(true)
      try{await diagnose(p)}finally{c.setDisabled(false)}
    }))
  }
}
module.exports=class Sketchleaf extends Plugin {
  async update(patch){
    this.options=readOptions({...this.options,...patch})
    for(const b of this.boards.values()){
      if(!this.options.live){
        for(const v of b.views)v.pairDialog?.close()
        b.mirror?.stop()
      }
      b.render()
    }
    const snapshot={...this.options}
    this.saving=Promise.resolve(this.saving).then(()=>this.saveData(snapshot)).catch(()=>{
      new Notice(chinese?'设置未保存，请检查仓库写入权限。':'Could not save settings. Check vault write access.')
    })
    await this.saving
  }
  onunload(){for(const b of this.boards.values())b.mirror?.stop()}
  async onload() {
    this.boards=new Map()
    this.options=readOptions(await this.loadData())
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
        if(this.options.openNew)this.fresh=pathOf(id)
        editor.replaceRange(block,cursor)
        editor.setCursor({line:cursor.line+6,ch:0})
      } catch(e){new Notice(t('画板插入失败 · ')+e.message)}
    }
    this.addCommand({id:'insert',name:t('插入画板'),editorCallback:insert})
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
    this.registerDomEvent(document,'visibilitychange',()=>{
      for(const board of this.boards.values()){
        if(document.hidden) for(const view of board.views){
          view.clearGesture()
          if(view.active?.mode==='pen'||view.active?.mode==='marker')view.finish()
          else view.abort()
        }
        else board.sync()
      }
    })
  }
}
