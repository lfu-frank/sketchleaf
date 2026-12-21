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
