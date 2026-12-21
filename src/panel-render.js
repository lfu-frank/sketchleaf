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
