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
