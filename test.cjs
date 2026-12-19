const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
  try{
    const page=await browser.newPage({hasTouch:true,viewport:{width:768,height:960}})
    page.setDefaultTimeout(4500)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addStyleTag({path:'styles.css'})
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
        TFile,setIcon(){},Notice:class{constructor(s){if(!s.includes("自检通过")&&!["已退出实时预览，显示本机 SVG","连接已断开"].includes(s))throw Error(s)}}
      })
    })
    await page.addScriptTag({content:fs.readFileSync('main.js','utf8')})
    await page.evaluate(async()=>{
      const plugin=new module.exports()
      await plugin.onload()
      if(plugin.command.name!=='插入画板'||!plugin.tab)throw Error('Missing command or settings')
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
    const pen=async(x,y)=>{
      for(const type of ['mousePressed','mouseMoved','mouseReleased']){
        await cdp.send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,pointerType:'pen',clickCount:1})
        x+=10
      }
    }
    await page.touchscreen.tap(120,160)
    assert.equal(await count(),0)
    await pen(120,160)
    assert.equal(await count(),1)
    await click('撤销')
    assert.equal(await count(),0)
    await click('重做')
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
    await page.evaluate(()=>{window.fail=false;file.data=saved})
    await click('重新读取或重试保存')
    assert.equal(await count(),2)
    await page.evaluate(()=>{view.onunload();mount()})
    assert.equal(await page.evaluate(()=>view.board.lines.length),2)
    assert.equal(await page.locator('.ii-tools:visible').count(),0)
    await pen(170,175)
    assert.equal(await count(),2)
    await click('编辑画板')
    await click('允许手指绘图')
    await page.touchscreen.tap(200,180)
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
    await click('图形')
    for(const [name,n] of [['直线',2],['箭头',5],['矩形',5],['椭圆',81]]){
      await click(name)
      await drag(600,300,900,480)
      assert.equal((await lines()).at(-1).points.length,n)
    }
    await click('书写')
    await click('框选笔迹')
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
    await click('图形')
    await click('矩形')
    await drag(200,140,440,380)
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
    await click('允许手指绘图')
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
    await page.evaluate(()=>{view.onunload();remote(before9);mount()})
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
    const radios=page.getByRole('button',{name:'实时预览',exact:true})
    const fields=page.locator('dialog textarea')
    await radios.first().click()
    await page.getByText('书写端 · 生成邀请').click()
    await page.getByText('下一步',{exact:true}).waitFor()
    const offer=await fields.inputValue()
    await page.getByText('下一步',{exact:true}).click()
    // Emulate the second device opening its own modal in an independent view.
    await page.evaluate(()=>viewer.liveBtn.click())
    await fields.last().fill(offer)
    await page.getByText('预览端 · 接受邀请').click()
    await page.getByText(/把应答码复制回/).waitFor()
    const answer=await fields.last().inputValue()
    await page.evaluate(code=>{
      const dialog=view.pairDialog
      dialog.querySelector('textarea').value=code
      dialog.querySelector('.ii-group button').click()
    },answer)
    await page.waitForFunction(()=>viewer.board.mirror?.lines?.length===13,null,{timeout:8000})
    await page.evaluate(()=>view.board.change({remove:view.board.lines.slice(),add:[]}))
    await page.waitForFunction(()=>viewer.board.mirror?.lines?.length===0)
    assert.equal(await page.evaluate(()=>viewer.board.lines.length),13)
    await radios.last().click()
    await page.waitForFunction(()=>!view.board.mirror&&!viewer.board.mirror,null,{timeout:5000})
    console.log('PASS pairing UI, read-only preview, remote clear, disconnect')
    const en=await browser.newPage()
    await en.evaluate(()=>{document.documentElement.lang='en';window.module={};window.require=()=>({Plugin:class{},PluginSettingTab:class{},MarkdownRenderChild:class{},setIcon(){}})})
    await en.addScriptTag({content:fs.readFileSync('main.js','utf8')})
    assert.equal(await en.evaluate(()=>t('插入画板')),'Insert drawing board')
    await en.setViewportSize({width:960,height:560})
    await en.addStyleTag({path:'styles.css'})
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
