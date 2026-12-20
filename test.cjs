const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const build=process.env.SKETCHLEAF_TEST_BUILD||__dirname
const asset=name=>require('node:path').join(build,name)
for(const name of ['manifest.json','main.js','styles.css']){
  assert.deepEqual(fs.readFileSync(asset(name)),fs.readFileSync(require('node:path').join(__dirname,name)))
}
console.log('Testing Sketchleaf '+JSON.parse(fs.readFileSync(asset('manifest.json'))).version)
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
  try{
    const page=await browser.newPage({hasTouch:true,viewport:{width:768,height:960}})
    await page.route('https://sketchleaf.test/',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
    await page.goto('https://sketchleaf.test/')
    page.setDefaultTimeout(4500)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addStyleTag({path:asset('styles.css')})
    await page.evaluate(()=>{
      const block=document.createElement('div')
      block.className='cm-preview-code-block cm-lang-inline-ink'
      block.innerHTML='<div class="ii-board sketchleaf-board"></div><div class="embed-actions"><button class="edit-block-button"></button></div>'
      document.body.appendChild(block)
      const visible=()=>!!block.querySelector('button').getClientRects().length
      if(visible()||block.lastElementChild.getClientRects().length)throw Error('画板右上角仍有遮挡')
      block.classList.replace('cm-lang-inline-ink','cm-lang-mermaid')
      if(!visible())throw Error('其他代码块按钮被隐藏')
      block.classList.replace('cm-lang-mermaid','cm-lang-inline-ink')
      block.firstElementChild.remove()
      if(!visible())throw Error('未渲染的画板无法编辑源码')
      block.remove()
    })
    console.log('PASS scoped native edit control')
    await page.evaluate(()=>{
      HTMLElement.prototype.createEl=function(tag,opts={}){
        const el=document.createElement(tag)
        el.className=opts.cls||''
        for(const [k,v] of Object.entries(opts.attr||{}))el.setAttribute(k,v)
        this.appendChild(el)
        return el
      }
      HTMLElement.prototype.createDiv=function(opts){return this.createEl('div',opts)}
      class TFile{}
      const events={},files={}
      window.vault={
        on:(k,v)=>events[k]=v,
        getAbstractFileByPath:p=>files[p],
        createFolder:p=>files[p]={},
        create:(path,data)=>window.file=files[path]=Object.assign(new TFile(),{path,data}),
        read:async f=>f.data,
        process:async(f,fn)=>{
          if(window.fail)throw Error('写入失败')
          f.data=fn(f.data)
          events.modify(f)
          return f.data
        }
      }
      window.remote=data=>{file.data=data;events.modify(file)}
      window.module={}
      window.require=()=>({
        Setting:class{
          constructor(parent){this.settingEl=parent.createDiv();this.name=this.settingEl.createEl('span');this.desc=this.settingEl.createEl('small')}
          setName(value){this.name.textContent=value;return this}
          setDesc(value){this.desc.textContent=value;return this}
          setHeading(){return this}
          addButton(fn){const buttonEl=this.settingEl.createEl('button');fn({buttonEl,setButtonText(t){buttonEl.textContent=t;return this},onClick(f){buttonEl.onclick=f;return this}});return this}
          addToggle(fn){fn({setValue(){return this},onChange(){return this},addOption(){return this}});return this}
          addDropdown(fn){return this.addToggle(fn)}
        },
        PluginSettingTab:class{},getLanguage:()=>document.documentElement.lang||'zh',
        Plugin:class{
          async loadData(){return this.saved}
          async saveData(value){this.saved=value}
          addSettingTab(tab){this.tab=tab}
          manifest={version:"test"};app={vault,workspace:{on(){}}}
          registerEvent(){}
          registerDomEvent(){}
          addCommand(c){this.command=c}
          registerMarkdownCodeBlockProcessor(k,p){if(k==="sketchleaf")this.processor=p;else this.legacy=p}
        },
        MarkdownRenderChild:class{constructor(el){this.containerEl=el}load(){this.onload()}unload(){this.onunload()}},
        TFile,setIcon(){},Notice:class{constructor(s){if(s.startsWith("恢复副本已保存到仓库根目录"))return;if(!s.includes("自检通过")&&!["已退出实时预览，显示本机 SVG","连接已断开","设备已连接","连接已结束"].includes(s))throw Error(s)}}
      })
    })
    await page.addScriptTag({content:fs.readFileSync(asset('main.js'),'utf8')})
    await page.evaluate(async()=>{
      const storage=new Map(),id=uid()
      const stroke=()=>({id:uid(),points:[[3,4],[5,6]],width:4,color:colors[0]})
      const old=stroke(),added=stroke(),other=stroke()
      const f=Object.assign(new TFile(),{data:encode([old])})
      let fail=true,writes=0
      const app={loadLocalStorage:k=>storage.get(k),saveLocalStorage:(k,v)=>storage.set(k,v),
        vault:{getAbstractFileByPath:()=>f,read:async()=>f.data,process:async(file,fn)=>{
          if(fail)throw Error('simulated failure')
          writes++
          return file.data=fn(file.data)
        }}}
      const open=async()=>{
        const plugin={app,boards:new Map()}
        const b=new Board(plugin,id)
        plugin.boards.set(b.path,b)
        b.views.add({draw(){}})
        await b.sync()
        return b
      }
      const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
      const first=await open()
      first.change({remove:[old],add:[added]})
      if(!storage.get(first.recoveryKey))throw Error('missing journal before write')
      await tick()
      if(!first.error||!(await open()).pending.length)throw Error('failed retry lost journal')
      f.data=encode([old,other])
      fail=false
      const b=await open()
      if(f.data!==encode([other,added])||storage.get(b.recoveryKey))throw Error('recovery merge')
      await open()
      if(writes!==1)throw Error('replayed committed edits')
      const connect=()=>b.plugin.session={streams:new Map([[b.path,{sender:true,board:b,publish(){}}]])}
      const session=connect(),live=stroke()
      b.change({remove:[],add:[live]})
      await tick()
      Mirror.prototype.drop.call(session,b.path)
      b.plugin.session=null
      f.data=encode([other,added])
      await b.sync()
      connect()
      await b.sync()
      if(writes!==2||b.lines.length!==2)throw Error('previous session resurrected deleted stroke')
      const packets=[]
      let buf=''
      const channel={send(s){
        if(s==='!'){packets.push(JSON.parse(buf));buf=''}
        else buf+=s.slice(1)
      }}
      const stream=new BoardStream({plugin:b.plugin,sender:true,channel},b.path)
      const view=[...b.views][0]
      view.active={line:live}
      const flush=()=>new Promise(resolve=>setTimeout(resolve,60))
      stream.publish(true)
      await flush()
      if(packets[0].lines.length!==2)throw Error('legacy snapshot')
      stream.supportsDraft=true
      stream.publish(true)
      await flush()
      if(!packets[1].draftOnly||packets[1].lines||packets[1].draft[0].id!==live.id)throw Error('draft packet')
      stream.publish(true)
      stream.publish()
      await flush()
      if(!packets[2].lines)throw Error('draft replaced snapshot')
      const rx=new BoardStream({plugin:b.plugin,sender:false,channel},b.path)
      rx.lines=b.lines
      rx.receive(packets[1])
      if(rx.draft[0].id!==live.id||rx.lines!==b.lines)throw Error('draft replaced board')
      const far={...stroke(),points:[[500,500],[700,700]]}
      if(cut(far,[[0,0]],12)||cut(far,[[600,600]],12)?.length!==2)throw Error('eraser bounds')
      b.plugin.session=null
      const next=stroke(),last=stroke()
      b.change({remove:[],add:[next]})
      b.change({remove:[],add:[last]})
      fail=true
      await tick()
      const pending=JSON.parse(storage.get(b.recoveryKey))
      if(pending.length!==1||pending[0].add[0].id!==last.id)throw Error('wrong batch cleared')
      fail=false
      const recovered=await open()
      if(encode(recovered.lines)!==encode([other,added,next,last]))throw Error('missing second batch')
      const before=writes
      storage.set(b.recoveryKey,'invalid')
      const damaged=await open()
      if(!damaged.error||damaged.ready||writes!==before||storage.get(b.recoveryKey)!=='invalid')throw Error('damaged journal overwritten')
    })
    console.log('PASS local recovery, retry, concurrent SVG changes, session isolation and compatible draft packets')
    await page.evaluate(async()=>{
      const plugin=new module.exports()
      await plugin.onload()
      if(plugin.command.name!=='插入画板'||!plugin.tab)throw Error('Missing command or settings')
      const el=plugin.tab.containerEl=document.body.createDiv()
      el.empty=()=>el.replaceChildren()
      plugin.tab.display()
      const visible=()=>Array.from(el.querySelectorAll('button')).filter(b=>b.offsetWidth&&!b.closest('details:not([open])')).map(b=>b.textContent).join()
      if(visible()!=='显示二维码'||el.innerText.includes('伴随模式'))throw Error('unpaired UI '+visible())
      plugin.device={sender:false,auto:true}
      plugin.refreshSession()
      if(visible()!=='连接')throw Error('paired UI')
      plugin.session={sender:false,paired:true}
      plugin.refreshSession()
      if(visible()!=='断开')throw Error('desktop UI')
      plugin.session.sender=true
      plugin.refreshSession()
      if(visible()!=='断开,进入伴随模式')throw Error('companion UI')
      plugin.session=null
      plugin.device=null
      plugin.tab.hide()
      el.remove()
      console.log('PASS contextual pairing settings')
      await plugin.update({paper:2,width:8,ink:2,finger:true,openNew:false,live:false,pressure:false,straighten:false})
      const copied=new module.exports()
      copied.app.vault={...vault,on(){}}
      copied.saved=plugin.saved
      await copied.onload()
      if(copied.options.width!==8||copied.options.live||copied.options.paper!==2)throw Error('Persistence')
      await plugin.update(defaults)
      let block
      await plugin.command.editorCallback({getCursor:()=>({line:0,ch:0}),getValue:()=>'',replaceRange:s=>block=s,setCursor:p=>{if(p.line!==block.split('\n').length-1)throw Error('cursor')}})
      if(!block.includes('sketchleaf')||!file.path.startsWith('Sketchleaf/'))throw Error('Wrong format')
      window.empty=file.data
      window.mount=()=>plugin.processor(block.trim().split('\n')[1],document.body,{addChild:v=>{window.view=v;v.onload()}})
      mount()
    })
    const count=()=>page.evaluate(()=>file.data.split('<polyline').length-1)
    const click=name=>page.getByRole('button',{name,exact:true}).click()
    const cdp=await page.context().newCDPSession(page)
    const signatures=[]
    for(let i=0;i<12;i++){
      await page.getByRole('button',{name:'切换纸张',exact:true}).tap()
      const [paper,label,coverage]=await page.evaluate(()=>{
        const data=view.ctx.getImageData(0,0,240,240).data
        let n=0
        for(let k=3;k<data.length;k+=4)if(data[k])n++
        return [view.paper,view.paperBtn.textContent,n]
      })
      assert.equal(paper,(i+1)%4)
      assert.equal(label,['点阵','方格','横线','白纸'][paper])
      if(i>=4)assert.equal(coverage,signatures[paper])
      signatures[paper]=coverage
    }
    assert.ok(signatures[1]>signatures[2]&&signatures[2]>signatures[0]&&signatures[0]>0&&signatures[3]===0)
    console.log('PASS 12 paper taps',signatures)
    const pen=async(x,y)=>{
      for(const type of ['mousePressed','mouseMoved','mouseReleased']){
        await cdp.send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,pointerType:'pen',clickCount:1})
        x+=10
      }
    }
    await page.evaluate(()=>{
      const p=view.board.plugin,local=new Map([[profileKey+':finger','yes']])
      p.app.loadLocalStorage=k=>local.get(k)
      p.app.saveLocalStorage=(k,v)=>local.set(k,v)
      setInput(p,profileKey,'desktop')
      view.canvas.focus()
    })
    assert.ok(await page.evaluate(()=>view.bar.contains(view.tools.get('rect'))&&view.tools.get('rect').offsetWidth&&view.tools.get('pen').offsetWidth&&view.row.contains(view.palette)&&!view.tabs.isConnected))
    await page.keyboard.press('r')
    assert.ok(await page.evaluate(()=>view.shapePage&&view.prefs.mode==='rect'))
    await page.keyboard.press('p')
    await page.keyboard.press('?')
    await page.locator('.ii-keys button').click()
    for(const button of ['left','middle','right']){
      if(button==='left')await page.keyboard.down('Space')
      await page.mouse.move(230,225)
      await page.mouse.down({button})
      await page.mouse.move(300,260,{steps:3})
      await page.mouse.up({button})
      if(button==='left')await page.keyboard.up('Space')
      assert.ok(await page.evaluate(()=>view.x<0&&view.y<0&&view.prefs.mode==='pen'&&!view.board.lines.length))
      await page.keyboard.press('f')
      assert.ok(await page.evaluate(()=>view.x===0&&view.y===0))
    }
    await page.mouse.wheel(0,-100)
    await page.waitForFunction(()=>view.zoom>1)
    await page.keyboard.press('f')
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'tablet'))
    assert.ok(await page.evaluate(()=>view.tablet&&view.back.offsetWidth>=44&&view.historyGroup.parentElement===view.bar&&view.helpBtn.hidden))
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:170,y:230,id:5}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:300,y:310,id:5}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    assert.ok(await page.evaluate(()=>view.x<0&&view.y<0&&!view.board.lines.length))
    await click('适应全部')
    // Two small palm contacts may be mistaken for a pinch before pen down.
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:315,y:245,id:1},{x:370,y:255,id:2}]})
    await pen(120,185)
    await pen(150,185)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await page.waitForFunction(()=>!view.board.pending.length)
    assert.equal(await count(),2)
    await click('撤销')
    await click('撤销')
    await page.evaluate(()=>{
      const plugin=view.board.plugin
      const b=new Board(plugin,uid())
      b.ready=true
      b.sync=()=>{}
      const p=new Panel(document.body,b)
      p.load()
      p.edit.click()
      const c=p.canvas,button=p.tools.get('erase')
      // Synthetic pointer IDs are not registered with the browser's capture API.
      c.setPointerCapture=button.setPointerCapture=()=>{}
      const r=c.getBoundingClientRect()
      const send=(type,id,x,target=c,width=9)=>target.dispatchEvent(new PointerEvent(type,{
        pointerType:id<10?'touch':'pen',pointerId:id,clientX:r.left+x,clientY:r.top+40,
        pressure:id===11?0:.5,button:0,width,height:width,bubbles:true,cancelable:true
      }))
      send('pointerdown',1,50,button)
      send('pointerdown',10,30)
      send('pointerdown',2,80)
      send('pointermove',10,90)
      send('pointercancel',10,0)
      send('lostpointercapture',10,0)
      send('pointerup',1,50,button)
      send('click',1,50,button)
      send('pointerup',2,80)
      if(b.lines.length!==1||b.lines[0].points.length!==2||p.prefs.mode!=='pen'||p.active)throw Error('palm toolbar or cancelled ink')
      send('pointerdown',11,50)
      send('pointercancel',11,50)
      if(b.lines.length!==1)throw Error('cancelled dot')
      p.prefs.mode='marker'
      send('pointerdown',12,40)
      send('pointermove',12,80)
      send('lostpointercapture',12,0)
      if(b.lines.length!==2||!b.lines[1].marker)throw Error('lost marker')
      p.prefs.mode='erase'
      send('pointerdown',13,40)
      send('pointermove',13,80)
      send('pointercancel',13,0)
      if(b.lines.length!==2)throw Error('interrupted eraser committed')
      p.prefs.mode='pen'
      setInput(plugin,palmKey,'yes')
      const x=p.x
      send('pointerdown',3,20)
      send('pointermove',3,70)
      send('pointerup',3,70)
      if(p.x!==x)throw Error('enhanced palm rejection')
      send('pointerdown',14,60)
      send('pointerup',14,90)
      if(b.lines.length!==3)throw Error('pen blocked')
      p.prefs.mode='pan'
      send('pointerdown',4,30)
      send('pointermove',4,90)
      send('pointerup',4,90)
      if(p.x===x)throw Error('hand tool blocked')
      setInput(plugin,palmKey,'no')
      p.unload()
    })
    console.log('PASS stylus priority over pinch and toolbar, interrupted ink, palm rejection and hand tool')
    await page.evaluate(async()=>{
      const f=Object.assign(new TFile(),{data:encode([])})
      let writes=0
      const parent=view.board.plugin
      const plugin={boards:new Map(),inputTablet:true,options:{...parent.options,pressure:true,straighten:false},
        app:{...parent.app,vault:{getAbstractFileByPath:()=>f,read:async()=>f.data,
          process:async(file,fn)=>{writes++;return file.data=fn(file.data)}}}}
      const b=new Board(plugin,uid())
      plugin.boards.set(b.path,b)
      const p=new Panel(document.body,b)
      p.load()
      await Promise.resolve()
      p.edit.click()
      p.paper=3
      p.prefs.mode='pen'
      const c=p.canvas,r=c.getBoundingClientRect()
      c.setPointerCapture=()=>{}
      const point=(type,x,pressure=.2)=>new PointerEvent(type,{
        pointerId:71,pointerType:'pen',button:0,buttons:pressure?1:0,pressure,
        clientX:r.left+x*r.width/1200,clientY:r.top+120*r.height/640,bubbles:true,cancelable:true
      })
      c.dispatchEvent(point('pointermove',80,0))
      if(p.active)throw Error('hover drew ink')
      c.dispatchEvent(point('pointerdown',100))
      p.paint()
      const visible=()=>p.ctx.getImageData(198,238,4,4).data.some((v,i)=>i%4===3&&v>0)
      if(!visible())throw Error('first point missing on repaint')
      c.dispatchEvent(point('lostpointercapture',0,0))
      if(!visible()||b.lines.length!==1)throw Error('lost pressure dot')
      c.dispatchEvent(point('pointermove',140))
      const move=point('pointermove',154)
      Object.defineProperty(move,'getCoalescedEvents',{value:()=>[point('pointermove',145)]})
      c.dispatchEvent(move)
      c.dispatchEvent(point('pointerup',154,0))
      if(b.lines[1]?.points.length!==3||b.lines[1].points.at(-1)[0]!==154)throw Error('missing pen samples')
      for(let i=0;i<40;i++){
        c.dispatchEvent(point('pointerdown',180+10*i,.02))
        c.dispatchEvent(point('pointerup',180+10*i+i%3,0))
      }
      if(b.lines.length!==42||writes||JSON.parse(plugin.app.loadLocalStorage(b.recoveryKey)).length!==42)throw Error('missing rapid pen lifts')
      await new Promise(resolve=>setTimeout(resolve,300))
      if(writes!==1||decode(f.data).length!==42||encode(b.lines)!==f.data||!visible())throw Error('handwriting save or redraw')
      if(!p.inkLayer)throw Error('missing ink cache')
      const first=b.lines[0]
      b.change({remove:[first],add:[]})
      if(visible())throw Error('cached deleted dot')
      p.history(false)
      if(!visible())throw Error('cached undo')
      p.x=800
      p.paint()
      if(visible())throw Error('cached pan')
      p.x=0
      p.paint()
      if(!visible())throw Error('cache restore')
      p.unload()
    })
    console.log('PASS 42 pen-only strokes, pressure dots, hover, missing down, coalesced samples and batched SVG')
    await page.setViewportSize({width:360,height:780})
    assert.ok(await page.evaluate(()=>view.root.scrollWidth<=view.root.clientWidth&&view.done.getBoundingClientRect().right<=view.root.getBoundingClientRect().right))
    assert.ok(await page.evaluate(()=>view.widthButtons.every(btn=>btn.offsetWidth>=44&&btn.getBoundingClientRect().right<=view.toolStrip.getBoundingClientRect().right+1)))
    for(const width of [320,390,768]){
      await page.setViewportSize({width,height:900})
      const fits=()=>page.evaluate(()=>[...view.row.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>{
        const r=b.getBoundingClientRect(),root=view.root.getBoundingClientRect()
        return r.left>=root.left&&r.right<=root.right&&r.width>=44&&r.height>=44
      }))
      assert.ok(await fits(),'primary tools '+width)
      await click('更多工具')
      assert.ok(await fits()&&await page.evaluate(()=>view.tools.get('cut').offsetWidth>0),'extra tools '+width)
      await click('更多工具')
      await click('图形')
      assert.ok(await fits(),'shape tools '+width)
      await click('画笔')
    }
    await page.evaluate(async()=>{await diagnose(view.board.plugin)})
    await click('粗笔')
    await page.getByLabel('常用笔',{exact:true}).selectOption('save')
    await click('荧光笔')
    await page.getByLabel('常用笔',{exact:true}).selectOption('use0')
    assert.ok(await page.evaluate(()=>view.prefs.mode==='pen'&&view.prefs.width===8&&loadPens(view.board.plugin)[0].width===8))
    await click('更多工具')
    await click('局部擦除')
    await click('大橡皮')
    assert.ok(await page.evaluate(()=>view.board.plugin.eraserRadius===24&&localInput(view.board.plugin,eraserKey)==='24'))
    await click('中橡皮')
    await click('荧光笔')
    await click('细笔')
    await click('画笔')
    await pen(120,185)
    assert.ok(await page.evaluate(()=>view.board.lines[0].width===8&&view.prefs.markerWidth===2))
    await click('整笔擦除')
    await pen(120,185)
    assert.ok(await page.evaluate(()=>view.prefs.mode==='pen'&&!view.board.lines.length))
    await click('中笔')
    await pen(120,185)
    await page.waitForFunction(()=>!view.board.pending.length)
    assert.equal(await count(),1)
    await click('撤销')
    await page.evaluate(()=>{
      const p=view.board.plugin
      if(p.saved.input||profileName(p)!=='tablet')throw Error('profile storage')
      setInput(p,profileKey,'auto')
    })
    console.log('PASS device-local profiles, keyboard, temporary pan, tablet navigation and pen')
    await page.touchscreen.tap(120,160)
    assert.equal(await count(),0)
    assert.equal(await page.evaluate(()=>view.prefs.mode),'select')
    await click('画笔')
    await pen(120,160)
    assert.equal(await count(),1)
    await page.keyboard.press('Meta+z')
    assert.equal(await count(),0)
    await page.keyboard.press('Meta+Shift+z')
    assert.equal(await count(),1)
    await page.evaluate(()=>{window.saved=file.data;remote(empty)})
    assert.equal(await page.evaluate(()=>view.board.lines.length),0)
    await page.evaluate(()=>remote(saved))
    await click('整笔擦除')
    await pen(120,160)
    assert.equal(await count(),0)
    await click('蓝色')
    await page.evaluate(()=>window.fail=true)
    await pen(200,200)
    assert.equal(await count(),0)
    await click('完成编辑')
    assert.equal(await page.locator('.ii-error:visible').count(),1)
    await page.evaluate(async()=>{
      const b=view.board,create=b.vault.create
      let copy
      b.vault.create=async(path,data)=>{copy={path,data}}
      try{
        if(view.recover.hidden)throw Error('missing recovery action')
        view.recover.click()
        await Promise.resolve()
        if(!copy.path.startsWith('Sketchleaf-'+b.id+'-')||copy.data!==encode(b.disk)||!b.pending.length)throw Error('wrong recovery copy')
      }finally{b.vault.create=create}
    })
    await page.evaluate(()=>{window.fail=false;file.data=saved})
    await click('重新读取或重试保存')
    assert.equal(await count(),2)
    await page.evaluate(()=>{view.onunload();mount()})
    assert.equal(await page.evaluate(()=>view.board.lines.length),2)
    assert.equal(await page.locator('.ii-tools:visible').count(),0)
    await pen(170,175)
    assert.equal(await count(),2)
    await click('编辑画板')
    await page.touchscreen.tap(200,180)
    assert.equal(await count(),2)
    await click('画笔')
    await pen(200,180)
    assert.equal(await count(),3)
    const drag=async(x,y,u,v,hold=false)=>{
      const rect=await page.locator('canvas').last().boundingBox()
      const at=(x,y)=>[rect.x+x*rect.width/1200,rect.y+y*rect.height/640]
      await page.mouse.move(...at(x,y))
      await page.mouse.down()
      await page.mouse.move(...at(u,v),{steps:8})
      if(hold)await page.waitForTimeout(580)
      await page.mouse.up()
    }
    const lines=()=>page.evaluate(()=>view.board.lines)
    await page.evaluate(async()=>{await diagnose(view.board.plugin)})
    const legacy=await page.evaluate(()=>file.data)
    await click('荧光笔')
    await drag(400,100,780,100,true)
    assert.equal((await lines()).at(-1).points.length,2)
    assert.equal((await lines()).at(-1).marker,true)
    await click('撤销')
    assert.equal(await page.evaluate(()=>file.data),legacy)
    await click('重做')
    for(const [name,n] of [['直线',2],['箭头',5],['矩形',5],['椭圆',81]]){
      await click(name)
      await drag(600,300,900,480)
      assert.equal((await lines()).at(-1).points.length,n)
    }
    await click('点选或框选')
    await drag(520,250,960,520)
    assert.equal(await page.evaluate(()=>view.selection().length),4)
    await drag(700,330,760,360)
    assert.ok((await lines()).at(-1).points[0][0]>950)
    await click('复制选中笔迹')
    assert.equal(await count(),12)
    await click('删除选中笔迹')
    assert.equal(await count(),8)
    await click('撤销')
    assert.equal(await count(),12)
    await click('画笔')
    await click('切换纸张')
    await click('放大书写')
    await drag(90,490,240,520)
    await click('退出大画板')
    await page.waitForSelector('dialog',{state:'detached'})
    assert.equal(await count(),13)
    await page.evaluate(()=>{view.onunload();mount()})
    assert.equal((await lines()).length,13)
    assert.equal((await lines())[3].marker,true)
    await click('编辑画板')
    await click('完成编辑')
    assert.equal(await page.locator('.ii-tools:visible').count(),0)
    await click('编辑画板')
    const touchPair=async(type,span)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:span?[{x:360-span,y:230,id:1},{x:360+span,y:230,id:2}]:[]})
    await touchPair('touchStart',50)
    await touchPair('touchMove',100)
    await touchPair('touchEnd',0)
    assert.ok(await page.evaluate(()=>view.zoom>1.8))
    assert.equal(await count(),13)
    await click('适应全部')
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.ii-strip')].every(el=>el.scrollWidth<=el.clientWidth+1)))
    assert.equal(await page.evaluate(()=>view.height),640)
    // Exercise real pointer and touch dispatch against an isolated board.
    await page.evaluate(()=>{window.before9=file.data;remote(empty);view.board.undo=[];view.board.redo=[]})
    await click('适应全部')
    assert.ok(await page.evaluate(()=>view.zoom===1&&view.x===0&&view.y===0))
    await click('矩形')
    await page.keyboard.down('Shift')
    await drag(200,140,400,240)
    await page.keyboard.up('Shift')
    const [start,,,end]=(await lines())[0].points
    assert.equal((await lines())[0].points[1][0]-start[0],end[1]-start[1])
    await page.keyboard.press('v')
    await page.keyboard.down('Alt')
    await drag(300,200,800,200)
    await page.keyboard.up('Alt')
    assert.equal(await count(),2)
    const position=(await lines())[1].points[0][0]
    await page.keyboard.press('Shift+ArrowRight')
    assert.equal((await lines())[1].points[0][0],position+10)
    await page.keyboard.down('Shift')
    await drag(300,200,300,200)
    await page.keyboard.up('Shift')
    assert.equal(await page.evaluate(()=>view.selection().length),2)
    await page.keyboard.press('Escape')
    assert.ok(await page.evaluate(()=>view.editing&&!view.selection().length))
    await page.keyboard.press('Meta+a')
    await page.keyboard.press('Delete')
    assert.equal(await count(),0)
    console.log('PASS desktop pan, zoom, proportional shape, duplicate drag, nudge, multiselect and tablet ink widths, auto eraser')
    await click('曲线')
    await page.getByLabel('箭头方向').selectOption('both')
    await drag(210,300,600,300)
    assert.equal((await lines())[0].points.length,55)
    await page.keyboard.press('v')
    const info=()=>page.evaluate(()=>routeInfo(decode(encode(view.board.lines)).at(-1)))
    const mid=(await info()).mid
    await drag(...mid,...mid)
    assert.ok(await page.evaluate(()=>!view.pathsBar.hidden&&view.selectedRoute().heads==='both'))
    await drag(...mid,407,105)
    assert.ok(Math.abs((await info()).mid[1]-105)<4)
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'tablet'))
    const tapPoint=async ([x,y])=>{
      const r=await page.locator('canvas').last().boundingBox()
      return {x:r.x+r.width*x/1200,y:r.y+r.height*y/640,id:7}
    }
    const tapMid=await tapPoint((await info()).mid)
    await page.touchscreen.tap(tapMid.x,tapMid.y)
    assert.ok(await page.evaluate(()=>view.selectedRoute()?.mid))
    for(const [type,point] of [['touchStart',(await info()).mid],['touchMove',[410,158]],['touchEnd',null]]){
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[await tapPoint(point)]:[]})
    }
    assert.ok(Math.abs((await info()).mid[1]-158)<4)
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'desktop'))
    const afterTouch=(await info()).mid
    await drag(...afterTouch,...afterTouch)
    await page.getByLabel('箭头方向').selectOption('start')
    await page.getByLabel('线型').selectOption('2')
    assert.ok((await info()).line.dash===2&&(await info()).heads==='start')
    const routeEnd=(await info()).end
    await drag(...routeEnd,717,434)
    assert.ok(Math.abs((await info()).end[0]-717)<4)
    await page.getByLabel('线路径').selectOption('vertical')
    assert.equal((await info()).route,'vertical')
    await click('撤销')
    assert.ok((await info()).mid)
    await click('重做')
    assert.equal((await info()).route,'vertical')
    await click('曲线')
    console.log('PASS existing curve handles, endpoint drag, style, reroute, undo and redo')
    await page.getByLabel('线路径').selectOption('step')
    await page.getByLabel('箭头方向').selectOption('start')
    await drag(270,210,700,450)
    assert.equal((await lines())[1].points.length,7)
    await page.keyboard.press('Meta+a')
    await page.keyboard.press('Meta+c')
    await page.keyboard.press('Meta+v')
    assert.equal(await count(),4)
    assert.equal(await page.evaluate(()=>view.selection().length),2)
    await page.keyboard.press('Control+x')
    assert.equal(await count(),2)
    await page.keyboard.press('Control+v')
    assert.equal(await count(),4)
    await page.keyboard.press('Meta+a')
    await page.keyboard.press('Delete')
    assert.equal(await count(),0)
    await page.evaluate(()=>{
      const plugin=view.board.plugin
      const temp=()=>{
        const b=new Board(plugin,uid())
        b.ready=true
        b.sync=()=>{}
        const panel=new Panel(document.body,b)
        panel.load()
        panel.edit.click()
        return panel
      }
      const source=window.srcPanel=temp()
      const line=points=>({points,color:colors[0],width:4,id:uid()})
      const a=line(geometry('rect',[100,100],[300,300]))
      const b=line(geometry('rect',[600,100],[800,300]))
      const label={...line([[110,110],[170,140]]),width:1,size:24,text:'data'}
      const link={...line(geometry('arrow',[300,200],[600,200])),link:a.id+'1:'+b.id+'3'}
      source.board.lines=[a,b,label,link]
      source.draw()
      window.tempPanel=temp
      source.canvas.focus()
    })
    await page.keyboard.press('Meta+a')
    await page.keyboard.press('Meta+c')
    await page.evaluate(()=>{window.destPanel=tempPanel();destPanel.canvas.focus()})
    await page.keyboard.press('Meta+v')
    await page.evaluate(()=>{
      const [a,b,label,link]=destPanel.board.lines
      if(label.text!=='data'||link.link!==a.id+'1:'+b.id+'3'||destPanel.selection().length!==4)throw Error('wrong pasted refs')
      const old=encode(srcPanel.board.lines)
      destPanel.selected=new Set([a.id])
      destPanel.transform(36,0)
      const saved=decode(encode(destPanel.board.lines))
      if(saved.at(-1).points[0][0]!==link.points[0][0]+36||encode(srcPanel.board.lines)!==old)throw Error('cross board connector')
      destPanel.history(false)
      destPanel.history(false)
      if(destPanel.board.lines.length)throw Error('paste undo')
      const panel=srcPanel
      panel.selected=new Set([panel.board.lines.at(-1).id])
      panel.lineOption('route','arc')
      panel.lineOption('heads','both')
      const edge=panel.selectedRoute()
      if(!edge.mid||edge.heads!=='both')throw Error('legacy conversion')
      panel.selected=new Set([panel.board.lines[1].id])
      panel.transform(60,90)
      const next=routeInfo(decode(encode(panel.board.lines)).at(-1))
      if(next.end.join()!=='660,290'||next.heads!=='both'||next.route!=='arc')throw Error('curve follow')
      for(const route of ['direct','horizontal','vertical','step','arc','reverse']){
        for(const heads of ['none','start','end','both']){
          const obj={...link,points:routed([101,97],[502,311],route,heads)}
          const parsed=routeInfo(decode(encode([obj]))[0])
          if(parsed?.route!==route||parsed.heads!==heads)throw Error(route+' '+heads)
        }
      }
      for(let i=0;i<2000;i++){
        const points=routed([i%7,101],[i+100,100+i%300],'arc','both').map(([x,y])=>[x+480,y-120])
        if(routeInfo({points})?.heads!=='both')throw Error('translated curve '+i)
      }
      if(routeInfo(a)||routeInfo(label)||routeInfo({points:[[0,0],[1,4],[3,2]]}))throw Error('false positive')
      const g=destPanel
      g.board.lines=[a,label,b,link]
      g.selected=new Set([a.id,label.id])
      g.arrange('group')
      const grouped=g.selection()
      g.board.lines=decode(encode(g.board.lines))
      g.selected=new Set([grouped[0].id])
      if(g.selection().length!==2)throw Error('group reload')
      g.transform(30,35)
      if(!g.board.lines.find(l=>l.link).link.startsWith(g.selection()[0].id))throw Error('group connector')
      for(const x of [210,270,350,410])g.transform(x,5,true)
      g.selected=new Set(g.board.lines.filter(l=>l.id!==b.id&&!l.link).map(l=>l.id))
      g.arrange('top');g.arrange('spaceX')
      const boxes=units(g.selection()).map(bounds).sort((a,b)=>a.left-b.left)
      const gaps=boxes.slice(1).map((b,i)=>b.left-boxes[i].right)
      if(boxes.length!==5||new Set(boxes.map(b=>b.top)).size!==1||Math.max(...gaps)-Math.min(...gaps)>1)throw Error('layout')
      g.arrange('grow')
      g.arrange('ungroup')
      if(units(g.selection()).length!==10)throw Error('ungroup')
      g.history(false)
      if(units(g.board.lines.filter(l=>l.id!==b.id&&!l.link)).length!==5)throw Error('undo layout')
      console.log('PASS group, duplicate, distribute, follow, ungroup, undo')
      srcPanel.unload();destPanel.unload()
      view.canvas.focus()
    })
    console.log('PASS paths, clipboard, cross-board nodes and labels, connector remap and undo')
    await page.evaluate(()=>{
      const app=view.board.plugin.app
      window.localTemplates=new Map()
      app.loadLocalStorage=k=>localTemplates.get(k)
      app.saveLocalStorage=(k,v)=>localTemplates.set(k,v)
    })
    await click('图形模板')
    await click('链表')
    assert.equal((await lines()).length,14)
    const nodeBox=await page.locator('canvas').boundingBox()
    await page.mouse.click(nodeBox.x+nodeBox.width*230/1200,nodeBox.y+nodeBox.height*281/640)
    assert.equal(await page.evaluate(()=>view.selection().length),4)
    await page.mouse.dblclick(nodeBox.x+nodeBox.width*230/1200,nodeBox.y+nodeBox.height*281/640)
    await page.locator('.ii-text textarea').fill('head')
    await click('保存文字')
    assert.ok(await page.evaluate(()=>view.board.lines.at(-1).text==='head'&&groupKey(view.board.lines.at(-1))===groupKey(view.board.lines[0])))
    await page.keyboard.press('Meta+a')
    assert.ok(await page.evaluate(()=>view.selection().length===14&&document.activeElement===view.canvas),'select all after text')
    await click('图形模板')
    await page.locator('.ii-library input').fill('链表副本')
    await click('保存选区')
    await click('关闭')
    await click('图形模板')
    await click('链表副本')
    assert.equal((await lines()).length,28)
    assert.ok(await page.evaluate(()=>view.selection().filter(l=>l.link).every(l=>l.link.split(':').every(k=>view.selected.has(k.slice(0,-1))))))
    await page.keyboard.press('Meta+a')
    await page.keyboard.press('Delete')
    assert.equal(await count(),0)
    console.log('PASS insert template, rename node, save, restore and remap')
    await click('矩形')
    await page.getByLabel('线型',{exact:true}).selectOption('1')
    await drag(200,140,440,380)
    assert.ok(await page.evaluate(()=>decode(file.data)[0].dash===1&&view.row.contains(view.remove)&&view.remove.disabled))
    await click('点选或框选')
    await drag(320,260,320,260)
    await click('删除选中笔迹')
    assert.equal(await count(),0)
    await click('撤销')
    await click('矩形')
    await page.getByLabel('线型',{exact:true}).selectOption('2')
    await drag(600,160,900,400)
    assert.ok(await page.evaluate(()=>decode(file.data)[1].dash===2))
    await click('撤销')
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'tablet'))
    await page.setViewportSize({width:390,height:800})
    const box=await page.locator('canvas').boundingBox()
    const center={x:box.x+box.width*320/1200,y:box.y+box.height*260/640}
    await page.touchscreen.tap(center.x,center.y)
    assert.ok(await page.evaluate(()=>view.selection().length===1&&!view.copy.disabled))
    await page.getByLabel('选区操作',{exact:true}).selectOption('ink2')
    assert.ok(await page.evaluate(()=>view.selection()[0].color===colors[2]))
    await page.getByRole('button',{name:'复制选中笔迹'}).tap()
    assert.equal(await count(),2)
    const touchMove=(type,dx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dx===null?[]:[{...center,x:center.x+dx,id:1}]})
    for(const end of ['touchCancel','touchEnd']){
      await touchMove('touchStart',7)
      await touchMove('touchMove',90)
      await touchMove(end,null)
      assert.ok(await page.evaluate(cancel=>view.selection()[0].points[0][0]>(cancel?220:450)&&(!cancel||view.selection()[0].points[0][0]===224),end==='touchCancel'))
    }
    await click('删除选中笔迹')
    assert.equal(await count(),1)
    await page.setViewportSize({width:768,height:960})
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'desktop'))
    await click('矩形')
    console.log('PASS desktop delete, dash and dot SVG, phone selection, copy, touch cancel and drag')
    await click('适应全部')
    assert.ok(await page.evaluate(()=>view.zoom>2&&view.world(600,320).every((v,i)=>Math.abs(v-[320,260][i])<2)))
    await page.evaluate(()=>view.zoomTo(1,{x:600,y:320},{x:320,y:260}))
    await click('整笔擦除')
    await drag(180,220,225,220)
    assert.equal(await count(),0)
    await click('整笔擦除')
    assert.equal(await page.evaluate(()=>view.prefs.mode),'rect')
    await click('局部擦除')
    await click('局部擦除')
    assert.equal(await page.evaluate(()=>view.prefs.mode),'rect')
    await click('文本框')
    const tapAt=async(x,y)=>{
      const r=await page.locator('canvas').boundingBox()
      await page.touchscreen.tap(r.x+x*r.width/1200,r.y+y*r.height/640)
    }
    await tapAt(100,100)
    const label='树节点 <A> & "B"\n第 2 行 🌿'
    await page.locator('dialog textarea').fill(label)
    await page.locator('dialog select').first().selectOption('40')
    await click('保存文字')
    assert.equal((await lines())[0].text,label)
    assert.equal((await lines())[0].size,40)
    assert.ok(await page.evaluate(()=>file.data.includes('&lt;A&gt; &amp;')&&!file.data.includes('<A>')))
    await page.evaluate(()=>{view.onunload();mount()})
    await click('编辑画板')
    await click('文本框')
    await tapAt(120,120)
    assert.equal(await page.locator('dialog textarea').inputValue(),label)
    await page.locator('dialog textarea').fill('更新')
    await click('保存文字')
    assert.equal((await lines())[0].text,'更新')
    await click('撤销')
    assert.equal((await lines())[0].text,label)
    await click('重做')
    await drag(120,120,260,210)
    assert.ok((await lines())[0].points[0][0]>220)
    await tapAt(260,210)
    await click('删除文字')
    assert.equal((await lines()).length,0)
    await click('撤销')
    await click('画笔')
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:170,y:230,id:5}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:300,y:310,id:5}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    assert.ok(await page.evaluate(()=>view.x===0&&view.y===0&&!view.active))
    await click('平移画布')
    await drag(100,120,1000,500)
    await click('画笔')
    await drag(100,120,250,180)
    assert.ok((await lines()).at(-1).points[0][0]<0)
    assert.ok((await lines()).at(-1).points[0][1]<0)
    await click('平移画布')
    for(let i=0;i<3;i++)await drag(1050,520,80,70)
    await click('画笔')
    await drag(500,350,610,490)
    assert.ok((await lines()).at(-1).points[0][0]>1200)
    assert.ok((await lines()).at(-1).points[0][1]>640)
    await click('适应全部')
    assert.ok(await page.evaluate(()=>view.zoom<1&&view.canvas.width===2400&&view.canvas.height===1280))
    assert.ok(await page.evaluate(()=>encode(decode(file.data))===file.data&&parseFrame(JSON.stringify({height:640,lines:view.board.lines}))[0].text==='更新'))
    await page.evaluate(()=>{view.onunload();mount()})
    assert.equal((await lines()).length,3)
    await click('编辑画板')
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'tablet'))
    assert.ok(await page.evaluate(()=>view.row.contains(view.tools.get('pen'))&&view.row.contains(view.tools.get('erase'))&&view.bar.contains(view.fitBtn)&&!view.root.querySelector('[aria-label*="手指绘图"]')))
    const toolPoint=async name=>{
      const r=await page.getByRole('button',{name,exact:true}).boundingBox()
      return {x:r.x+r.width/2,y:r.y+r.height/2}
    }
    const first=await toolPoint('整笔擦除'),second=await toolPoint('图形')
    const sendTouch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await sendTouch('touchStart',[{...first,id:1},{...second,id:2}])
    await sendTouch('touchEnd',[])
    assert.ok(await page.evaluate(()=>!view.shapePage&&['pen','erase'].includes(view.prefs.mode)))
    await click('图形')
    await click('椭圆')
    await touchPair('touchStart',50)
    await touchPair('touchMove',100)
    await touchPair('touchEnd',0)
    assert.equal((await lines()).length,3)
    await sendTouch('touchStart',[{x:240,y:190,id:1}])
    await sendTouch('touchMove',[{x:300,y:270,id:1}])
    await sendTouch('touchCancel',[])
    assert.ok(await page.evaluate(()=>!view.active))
    assert.equal((await lines()).length,3)
    await click('整笔擦除')
    await click('整笔擦除')
    assert.equal(await page.evaluate(()=>view.prefs.mode),'oval')
    await page.evaluate(()=>{setInput(view.board.plugin,profileKey,'auto');view.onunload();remote(before9);mount()})
    await click('编辑画板')
    console.log('PASS shared erasers, text and XML, negative coordinates, pan, fit, simultaneous buttons, interrupted gestures')
    await page.setViewportSize({width:360,height:780})
    assert.ok(await page.evaluate(()=>view.root.scrollWidth<=view.root.clientWidth))
    assert.ok(await page.evaluate(()=>[...view.root.querySelectorAll('.ii-done,.ii-edit')].every(b=>!b.offsetWidth||b.getBoundingClientRect().right<=view.root.getBoundingClientRect().right+1)))
    console.log('PASS highlight, hold, shapes, selection, move, copy, delete, expand, narrow width')
    await click('完成编辑')
    assert.equal(await page.locator('.ii-tools:visible').count(),0)
    await click('编辑画板')
    await page.setViewportSize({width:900,height:900})
    await page.evaluate(async()=>{
      const other=new module.exports()
      const replica={...file};Object.setPrototypeOf(replica,Object.getPrototypeOf(file))
      other.app.vault={...vault,on(){},getAbstractFileByPath:()=>replica,process:()=>{throw Error("viewer write")}}
      await other.onload()
      const id=view.board.path.split('/')[1].split('.')[0]
      if(pathOf(id,true)!=="Inline Ink/"+id+".svg"||!other.legacy)throw Error("Legacy path")
      other.processor(id,document.body,{addChild:v=>{window.viewer=v;v.onload()}})
    })
    await click('编辑画板')
    assert.ok(await page.evaluate(()=>![view,viewer].some(v=>v.liveBtn||v.sendBtn)))
    await page.evaluate(()=>{
      window.writer=view.board.plugin
      window.reader=viewer.board.plugin
      window.stroke=()=>({id:uid(),points:[[4,5],[7,10]],width:4,color:colors[0]})
      view.board.change({remove:view.board.lines.slice(2),add:[]})
      if('manualPair' in defaults||typeof pair!=='undefined')throw Error('Legacy pairing')
    })
    await page.waitForFunction(()=>view.board.lines.length===2&&!view.board.pending.length)
    await page.addScriptTag({path:require.resolve('jsqr')})
    await page.evaluate(()=>{
      const mail=new Map()
      for(const p of [writer,reader]){
        const local=new Map()
        p.app.loadLocalStorage=k=>local.get(k)
        p.app.saveLocalStorage=(k,v)=>local.set(k,v)
        const v=p.app.vault
        const lookup=v.getAbstractFileByPath
        const base=Object.getPrototypeOf(file)
        p.app.vault={...v,getAbstractFileByPath:path=>path.includes('Connections')?mail.get(path):lookup(path),
          createFolder:async path=>mail.set(path,{}),
          create:async(path,data)=>mail.set(path,Object.assign(Object.create(base),{path,data})),
          modify:async(f,data)=>{f.data=data}}
      }
      window.mail=mail
      deviceDialog(reader)
      const canvas=reader.qr.querySelector('canvas')
      const {width,height}=canvas
      const code=jsQR(canvas.getContext('2d').getImageData(0,0,width,height).data,width,height)
      const url=new URL(code.data)
      if(url.hostname!=='sketchleaf-pair')throw Error('QR')
      window.invite=url.searchParams.get('key')
      deviceDialog(writer,Object.fromEntries(url.searchParams))
      writer.qr.querySelector('.mod-cta').click()
    })
    await page.waitForFunction(()=>writer.link?.status.includes('请求已写入'))
    await page.evaluate(()=>{
      if(!reader.link.status.includes('等待 iPad')||reader.link.deadline-reader.link.started<590000)throw Error('waiting status')
      for(const p of [writer,reader])Array.from(p.qr.querySelectorAll('button')).find(b=>b.textContent==='收起并继续配对').click()
    })
    await page.waitForFunction(()=>!writer.qr&&!reader.qr)
    await page.waitForFunction(()=>reader.session?.paired&&writer.session?.paired,null,{timeout:18000})
    await page.evaluate(async()=>{
      const retry=new DeviceLink(reader,reader.device)
      if(!retry.status.includes('正在重连')||retry.status.includes('扫码'))throw Error('reconnect wording')
      retry.close()
      if(writer.device.key!==reader.device.key||writer.device.key===invite||localDevice(reader).sender!==false)throw Error('key rotation')
      if([...mail.values()].some(x=>x.data&&/sdp|candidate|ink-v3/.test(x.data)))throw Error('plaintext')
      const blob=await writer.session.link.seal({probe:true})
      if(!(await reader.session.link.open(blob)).probe)throw Error('decrypt')
      if(await writer.session.link.open(blob).catch(()=>null))throw Error('wrong direction')
      writer.session.accompany()
      viewer.done.click()
    })
    await page.waitForFunction(()=>reader.session.follow)
    await page.evaluate(()=>viewer.followBtn.click())
    await page.waitForFunction(()=>writer.session.pad?.editing&&viewer.board.mirror?.lines?.length===2)
    await page.evaluate(()=>{
      viewer.edit.click()
      window.stale=file.data
      window.left=stroke()
      window.right=stroke()
      viewer.board.change({remove:[],add:[left]})
      view.board.change({remove:[],add:[right]})
    })
    const converged=n=>page.waitForFunction(n=>view.board.lines.length===n&&viewer.board.lines.length===n&&!viewer.board.outbox.length&&!view.board.pending.length&&encode(view.board.lines)===encode(viewer.board.lines)&&encode(view.board.lines)===vault.getAbstractFileByPath(view.board.path).data,n)
    await converged(4)
    await page.evaluate(()=>remote(stale))
    await page.waitForFunction(()=>decode(file.data).length===4)
    await page.evaluate(()=>viewer.history(false))
    await converged(3)
    assert.ok(await page.evaluate(()=>view.board.lines.some(l=>l.id===right.id)&&!view.board.lines.some(l=>l.id===left.id)))
    await page.evaluate(()=>viewer.history(true))
    await converged(4)
    await page.evaluate(()=>{
      viewer.board.change({remove:[left],add:[]})
      view.board.change({remove:[right],add:[]})
    })
    await converged(2)
    await page.evaluate(()=>{
      window.fail=true
      viewer.board.change({remove:[],add:[stroke()]})
    })
    await page.waitForFunction(()=>view.board.error&&viewer.board.mirror.saveError&&viewer.board.outbox.length===1)
    await page.evaluate(()=>{window.fail=false;view.board.sync()})
    await converged(3)
    await page.evaluate(()=>viewer.history(false))
    await converged(2)
    console.log('PASS simultaneous strokes and erasers, independent undo/redo, stale SVG and failed save retry')
    // Block the actual SVG write, not the network. Exercise both ends of a
    // live WebRTC session, including more edits than the transmission window.
    await page.evaluate(()=>{
      const b=view.board,rx=viewer.board.mirror
      if(!rx.incremental)throw Error('missing incremental negotiation')
      const process=b.vault.process
      let release
      const hold=new Promise(resolve=>{release=resolve})
      b.vault.process=async(...args)=>{await hold;return process(...args)}
      const receive=rx.receive
      window.patches=[]
      rx.receive=function(frame){
        if(!frame.draftOnly)patches.push([frame.splice,frame.lines.length])
        return receive.call(this,frame)
      }
      window.resumeWrites=()=>{rx.receive=receive;b.vault.process=process;release()}
      window.inkIds=[]
      const pad=writer.session.pad
      const setup=panel=>{
        const c=panel.canvas,r=c.getBoundingClientRect()
        panel.prefs.mode='pen'
        const send=(type,x)=>c.dispatchEvent(new PointerEvent(type,{pointerId:83,pointerType:'pen',
          button:0,buttons:type==='pointerup'?0:1,pressure:.4,clientX:r.left+x,clientY:r.top+30,bubbles:true,cancelable:true}))
        return (x,finish=true)=>{
          send('pointerdown',x)
          if(!panel.active)throw Error('pen down rejected during sync')
          inkIds.push(panel.active.line.id)
          send('pointermove',x+2)
          if(finish)send('pointerup',x+3)
          return ()=>send('pointerup',x+3)
        }
      }
      const clientPen=setup(viewer),writerPen=setup(pad)
      for(let i=0;i<36;i++)clientPen(40+i*3)
      for(let i=0;i<4;i++)writerPen(50+i*4)
      window.finishHeld=writerPen(125,false)
      if(getComputedStyle(viewer.info).pointerEvents!=='none'||getComputedStyle(pad.info).pointerEvents!=='none')throw Error('status blocks ink')
    })
    await page.waitForFunction(()=>view.board.lines.length===38&&viewer.board.mirror.sent.size===32)
    await page.evaluate(()=>{
      if(viewer.board.outbox.length!==36||!writer.session.pad.active||viewer.board.waiting||view.board.waiting)throw Error('premature ack or interrupted pen')
      if(!patches.length||patches.some(([splice,n])=>!splice||n>6))throw Error('unexpected snapshot '+JSON.stringify(patches))
      finishHeld()
      resumeWrites()
    })
    await converged(43)
    await page.evaluate(()=>{
      if(!inkIds.every(id=>view.board.lines.some(l=>l.id===id)))throw Error('missing stroke after save')
      viewer.history(false)
    })
    await converged(42)
    await page.evaluate(()=>view.board.change({remove:view.board.lines.filter(l=>inkIds.includes(l.id)),add:[]}))
    await converged(2)
    console.log('PASS 41 paired pen strokes, held SVG write, in-flight window, incremental frames and undo')
    await page.evaluate(()=>{
      const s=writer.session
      if(!s.companion.open||s.pad.board!==view.board)throw Error('companion')
      s.pad.textDialog=document.createElement('dialog')
      const id=uid()
      window.switchedId=id
      vault.create(pathOf(id),empty)
      reader.session.request({id,legacy:false,ready:true,pending:[]})
    })
    await page.waitForFunction(()=>writer.session.companionTitle.textContent.includes('等待编辑'))
    await page.evaluate(()=>{writer.session.pad.textDialog=null})
    await page.waitForFunction(()=>writer.session.pad?.board.id===switchedId&&viewer.board.mirror?.lines?.length===2)
    await page.evaluate(()=>writer.session.companion.close())
    await page.waitForFunction(()=>!reader.session.follow&&!writer.companion)
    await page.evaluate(()=>{
      window.lastSession=writer.session
      writer.session.pc.close()
      writer.session.stop()
    })
    await page.waitForFunction(()=>writer.session!==lastSession&&writer.session?.paired&&reader.session?.paired,null,{timeout:22000})
    await page.evaluate(async()=>{
      window.original=file
      window.connected=reader.session
      reader.processor(switchedId,document.body,{addChild:v=>{window.secondView=v;v.onload()}})
    })
    await page.waitForFunction(()=>secondView.board.mirror?.lines?.length===0&&viewer.board.mirror?.lines?.length===2)
    await page.evaluate(()=>{
      secondView.board.change({remove:[],add:[{...stroke(),points:routed([20,220],[500,200],'arc','both',[11,-70])}]})
      viewer.board.change({remove:[],add:[stroke()]})
    })
    await page.waitForFunction(()=>[secondView,viewer].every(v=>!v.board.outbox.length)&&secondView.board.mirror.lines.length===1&&viewer.board.mirror.lines.length===3)
    await page.evaluate(async()=>{
      if(reader.session!==connected)throw Error('changed connection')
      const edge=routeInfo(decode(vault.getAbstractFileByPath(secondView.board.path).data)[0])
      if(edge?.heads!=='both'||edge.mid.join()!=='271,140')throw Error('remote curve')
      viewer.history(false)
      secondView.onunload()
    })
    await page.waitForFunction(()=>viewer.board.mirror.lines.length===2&&!viewer.board.outbox.length&&!writer.session.streams.has(secondView.board.path))
    await page.evaluate(async()=>{
      // Use separate vaults. Do not copy the newly inserted SVG through file sync.
      const files=new Map(),v=reader.app.vault,lookup=v.getAbstractFileByPath,create=v.create
      v.getAbstractFileByPath=path=>files.get(path)||lookup(path)
      v.create=async(path,data)=>{
        if(!/^Sketchleaf\/[a-f0-9]{24}\.svg$/.test(path))return create(path,data)
        files.set(path,Object.assign(Object.create(Object.getPrototypeOf(file)),{path,data}))
      }
      window.insertLive=async(p,name)=>{
        let block
        await p.command.editorCallback({getCursor:()=>({line:0}),getValue:()=>'',replaceRange:s=>block=s,setCursor(){}})
        p.processor(block.trim().split('\n')[1],document.body,{addChild:v=>{window[name]=v;v.onload()}})
      }
      await insertLive(reader,'newMac')
      await insertLive(writer,'newPad')
    })
    await page.waitForFunction(()=>newMac.board.mirror?.lines?.length===0&&reader.boards.get(newPad.board.path)?.mirror?.lines?.length===0)
    await page.evaluate(()=>{
      for(const v of [newMac,newPad])v.board.change({remove:[],add:[stroke()]})
    })
    await page.waitForFunction(()=>[newMac,newPad].every(v=>reader.boards.get(v.board.path)?.mirror?.lines?.length===1&&decode(vault.getAbstractFileByPath(v.board.path).data).length===1))
    await page.evaluate(()=>{
      if(connected!==reader.session||viewer.board.lines.length!==2)throw Error('new board isolation')
      newMac.pasteObjects({lines:diagram('tree',newMac.ctx),index:0})
    })
    await page.waitForFunction(()=>newMac.board.lines.length===21&&!newMac.board.outbox.length&&writer.boards.get(newMac.board.path).lines.length===21)
    await page.evaluate(()=>{
      const nodes=decode(vault.getAbstractFileByPath(newMac.board.path).data)
      if(units(nodes.filter(l=>l.text||ports(l).length)).length!==7)throw Error('grouped template sync')
      newMac.onunload();newPad.onunload()
    })
    console.log('PASS new boards inserted on either peer before file sync, same connection')
    await page.evaluate(async()=>{await writer.update({live:false})})
    await page.waitForFunction(()=>!reader.session&&!writer.session)
    await page.evaluate(()=>writer.update({live:true}))
    await page.waitForFunction(()=>writer.session?.paired&&viewer.board.mirror?.lines?.length===2,null,{timeout:25000})
    console.log('PASS parallel boards, independent close and single-device restart')
    await page.evaluate(()=>disconnect(reader,true))
    await page.waitForFunction(()=>!writer.session&&!reader.session)
    await page.evaluate(()=>{
      if(localDevice(reader)||!localDevice(writer))throw Error('forget')
      disconnect(writer,true)
    })
    console.log('PASS QR decode, encrypted vault signaling, device persistence, companion, deferred switch, automatic reconnect, forget')
    const liveTest=process.env.SKETCHLEAF_LIVE==='1'
    const home=require('node:os').homedir()+'/.config/sketchleaf/'
    const origin=liveTest?fs.readFileSync(home+'origin','utf8').trim():'https://demo.example.workers.dev'
    const secret=liveTest?JSON.parse(fs.readFileSync(home+'signal.json','utf8')).SIGNAL_KEY:require('node:crypto').randomBytes(32).toString('hex')
    const {default:worker,Room}=await import('./relay/worker.mjs')
    const rooms=new Map()
    const env={SIGNAL_KEY:secret,LIMITER:{limit:async()=>({success:true})},ROOMS:{idFromName:k=>k,get(id){
      if(!rooms.has(id)){
        const storage=new Map()
        storage.put=storage.set;storage.setAlarm=()=>{}
        rooms.set(id,new Room({storage}))
      }
      return rooms.get(id)
    }}}
    const transcript=[]
    await page.exposeFunction('signalRequest',async({url,headers,method,body})=>{
      if(!url.startsWith(origin+'/v2/')||!['PUT','GET'].includes(method))throw Error('unexpected route')
      if(body)headers['Content-Length']=String(Buffer.byteLength(body))
      const req=new Request(url,{method,headers,body,redirect:'error',signal:AbortSignal.timeout(12000)})
      const res=liveTest?await fetch(req):await worker.fetch(req,env)
      transcript.push(res.status)
      return {status:res.status,text:await res.text()}
    })
    if(liveTest){
      const res=await fetch(origin+'/health',{signal:AbortSignal.timeout(10000)})
      assert.equal(await res.text(),'sketchleaf-v2')
      const unauthorized=await fetch(origin+'/v2/'+'1'.repeat(64)+'/writer')
      assert.equal(unauthorized.status,401)
    }
    const startTime=Date.now()
    await page.evaluate(({origin,secret})=>{
      const base=window.require
      window.require=name=>({...base(name),requestUrl:window.signalRequest})
      reader.owner={origin,secret}
      window.beforeCloud=mail.size
      deviceDialog(reader)
    },{origin,secret})
    await page.waitForFunction(()=>reader.qr?.querySelector('canvas')?.hidden===false)
    await page.evaluate(()=>{
      const c=reader.qr.querySelector('canvas')
      const payload=jsQR(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width,c.height).data
      if(payload.includes(reader.owner.secret))throw Error('owner credential in QR')
      const args=Object.fromEntries(new URL(payload).searchParams)
      if(args.cloud!==reader.owner.origin||!isSecret(args.ticket))throw Error('ticket')
      deviceDialog(writer,args)
      writer.qr.querySelector('.mod-cta').click()
    })
    await page.waitForFunction(()=>reader.session?.paired&&writer.session?.paired,null,{timeout:30000})
    console.log('PASS '+(liveTest?'deployed':'local')+' Worker QR + WebRTC in '+(Date.now()-startTime)+' ms')
    await page.evaluate(()=>{
      if(!localDevice(writer).ticket||localDevice(reader).ticket||mail.size!==beforeCloud)throw Error('cloud isolation')
      if(!viewer.board.mirror)throw Error('auto subscribe')
    })
    await page.waitForFunction(()=>viewer.board.mirror?.lines?.length===2)
    await page.evaluate(()=>{
      for(let i=0;i<5;i++)viewer.board.change({remove:[],add:[stroke()]})
      writer.session.stop()
      reader.session.stop()
    })
    await page.waitForFunction(()=>writer.session?.paired&&reader.session?.paired&&viewer.board.mirror,null,{timeout:25000})
    await converged(7).catch(async e=>{
      console.log(await page.evaluate(()=>[view,viewer].map(v=>[v.board.lines.length,v.board.outbox.length,v.board.error,v.board.plugin.session?.paired,v.board.mirror?.sender,v.board.pending.length])))
      throw e
    })
    await page.evaluate(()=>{
      const b=viewer.board
      if(b.outbox.length||reader.app.loadLocalStorage(b.queueKey))throw Error('stale queue')
      const saved=encode(b.lines)
      const item={op:uid(),add:[stroke()],remove:[]}
      try{validateEdit({...item,add:[{...stroke(),id:'bad'}]});throw Error('accepted')}catch(e){if(e.message==='accepted')throw e}
      if(saved!==encode(b.lines))throw Error('unsafe input')
    })
    console.log('PASS automatic resume and replay of unacknowledged edits')
    await page.evaluate(()=>disconnect(reader))
    await page.waitForFunction(()=>!writer.session)
    await page.evaluate(()=>{
      for(const p of [writer,reader])connectDevice(p,localDevice(p))
    })
    await page.waitForFunction(()=>reader.session?.paired&&writer.session?.paired,null,{timeout:30000})
    await page.evaluate(()=>{
      if(mail.size!==beforeCloud)throw Error('unexpected vault signaling')
      disconnect(reader,true);disconnect(writer,true)
    })
    assert.ok(transcript.filter(s=>s===204).length>=4&&transcript.every(s=>[200,204,404].includes(s)))
    console.log('PASS Cloudflare board preview and remembered reconnect without vault writes')
    const en=await browser.newPage()
    await en.evaluate(()=>{document.documentElement.lang='en';window.module={};window.require=()=>({Plugin:class{},PluginSettingTab:class{},MarkdownRenderChild:class{},setIcon(){}})})
    await en.addScriptTag({content:fs.readFileSync(asset('main.js'),'utf8')})
    assert.equal(await en.evaluate(()=>t('插入画板')),'Insert drawing board')
    await en.setViewportSize({width:960,height:560})
    await en.addStyleTag({path:asset('styles.css')})
    await en.evaluate(()=>{
      document.body.style.cssText='font:16px system-ui;margin:16px;background:#f8f9fb'
      HTMLElement.prototype.createEl=function(tag,opts={}){
        const el=document.createElement(tag)
        el.className=opts.cls||''
        for(const [k,v] of Object.entries(opts.attr||{}))el.setAttribute(k,v)
        this.appendChild(el)
        return el
      }
      HTMLElement.prototype.createDiv=function(opts){return this.createEl('div',opts)}
      const board=new Board({options:defaults,app:{}},uid())
      board.ready=true;board.sync=()=>{}
      const add=(points,color=colors[0],width=4,marker=false)=>board.lines.push({points,color,width,marker,id:uid()})
      const digits={
        1:[[2,16],[14,3],[14,48],[2,48],[26,48]],
        2:[[0,12],[6,3],[19,2],[27,9],[25,19],[1,47],[29,47]],
        3:[[1,3],[27,3],[12,21],[23,21],[30,30],[26,42],[15,49],[2,45]],
        4:[[22,49],[23,0],[0,31],[32,31]],
        5:[[29,3],[4,3],[2,23],[17,19],[27,23],[30,38],[21,47],[9,48],[1,43]],
        6:[[25,3],[14,6],[4,18],[1,34],[6,45],[20,48],[29,40],[28,29],[21,23],[11,24],[2,34]],
        7:[[0,3],[29,3],[9,49]]
      }
      const nodes=[[600,100,4],[330,310,2],[870,310,6],[190,528,1],[470,528,3],[730,528,5],[1010,528,7]]
      for(let i=1;i<nodes.length;i++){
        const [x,y]=nodes[(i-1)>>1],[u,v]=nodes[i]
        const a=Math.atan2(v-y,u-x),at=(x,y,d)=>[Math.round(x+d*Math.cos(a)),Math.round(y+d*Math.sin(a))]
        add(geometry('arrow',at(x,y,68),at(u,v,-69)),i===1||i===4?colors[1]:'#8491a7',4)
      }
      for(const [x,y,n] of nodes){
        const c=[4,2,3].includes(n)?colors[1]:colors[0]
        if(n===3)add([[x-33,y+6],[x+32,y-2]],markers[0],52,true)
        add(geometry('oval',[x-58,y-58],[x+58,y+58]),c,4)
        add(digits[n].map(([u,v])=>[x-14+u,y-25+v]),c,5)
      }
      const panel=new Panel(document.body,board)
      panel.containerEl=document.body
      panel.onload()
    })
    if(process.env.UPDATE_DEMO)await en.locator('.ii-board').screenshot({path:'docs/tree.png'})
    await en.close()
    console.log('PASS settings persistence, bilingual command, new file namespace')
    assert.deepEqual(errors,[])
    console.log('PASS insertion, pen, touch, undo/redo, remote updates, eraser, retry, merge, reload')
  }finally{await browser.close()}
})()
