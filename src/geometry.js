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
