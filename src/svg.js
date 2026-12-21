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
