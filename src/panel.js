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
