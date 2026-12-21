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
