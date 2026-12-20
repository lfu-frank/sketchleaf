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
    const cssText=fs.readFileSync(asset('styles.css'),'utf8')
    assert.equal(/(column-gap|display:\s*contents|!important|:has\()/.test(cssText),false,'styles.css must stay free of community CSS lint warnings')
    console.log('PASS styles.css lint guard (W1-W4)')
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
          addDropdown(fn){
            const row=this.settingEl
            row.choices={}
            fn({addOption(k,v){row.choices[k]=v;return this},setValue(v){row.selected=v;return this},onChange(f){row.choose=f;return this}})
            return this
          }
          addText(fn){
            const inputEl=this.settingEl.createEl('input')
            fn({inputEl,setPlaceholder(v){inputEl.placeholder=v;return this},setValue(v){inputEl.value=v;return this},getValue(){return inputEl.value}})
            return this
          }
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
          addStatusBarItem(){return document.body.createDiv()}
          registerMarkdownCodeBlockProcessor(k,p){if(k==="sketchleaf")this.processor=p;else this.legacy=p}
        },
        MarkdownRenderChild:class{constructor(el){this.containerEl=el}load(){this.onload()}unload(){this.onunload()}},
        TFile,setIcon(){},Notice:class{constructor(s){if(s.startsWith("恢复副本已保存到仓库根目录"))return;if(!s.includes("自检通过")&&!["已退出实时预览，显示本机 SVG","连接已断开","设备已连接","连接已结束","对端已断开连接","对端已移除配对","当前环境不支持直接写入图片剪贴板，已改为下载 PNG"].includes(s))throw Error(s)}}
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
      if(packets.length!==1||packets[0].draft.length)throw Error('local pen leaked')
      stream.publish(true)
      stream.publish()
      await flush()
      if(!packets[1].lines||packets[1].draft.length)throw Error('draft replaced snapshot')
      const rx=new BoardStream({plugin:b.plugin,sender:false,channel},b.path)
      rx.lines=b.lines
      rx.receive({draftOnly:true,draft:[live]})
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
      recovered.plugin.options={live:true}
      recovered.plugin.device={queueId:uid()}
      const local=stroke()
      recovered.edit({remove:[other],add:[local]})
      const reopened=await open()
      if(writes!==before||!reopened.localDraft||reopened.lines.some(l=>l.id===other.id)||reopened.lines.at(-1).id!==local.id||decode(f.data).at(-1).id===local.id)throw Error('draft recovery')
      reopened.submit()
      await tick()
      if(storage.get(reopened.draftKey)||decode(f.data).at(-1).id!==local.id)throw Error('draft commit')
      storage.set(b.recoveryKey,'invalid')
      const damaged=await open()
      if(!damaged.error||damaged.ready||writes!==before+1||storage.get(b.recoveryKey)!=='invalid')throw Error('damaged journal overwritten')
    })
    await page.evaluate(async()=>{
      const line={id:uid(),color:colors[0],width:2,points:[[2,3],[3,4]]}
      const reject=fn=>{try{fn()}catch{return}throw Error('invalid frame or relay accepted')}
      for(const lines of [[line,line],[{...line,id:'bad'}],[{...line,link:'untrusted'}]]){
        reject(()=>parseFrame({height:640,lines}))
        reject(()=>validateEdit({op:uid(),remove:[],add:lines}))
      }
      const path=pathOf(uid()),board={views:new Set(),pending:[]}
      const stream=new BoardStream({plugin:{boards:new Map([[path,board]])},sender:false},path)
      stream.subscription=uid()
      stream.wireLines=[line];stream.revision=1
      reject(()=>stream.receive({subscription:stream.subscription,height:640,lines:[line],splice:{start:1,remove:0,revision:1}}))
      if(stream.revision!==1||stream.wireLines.length!==1)throw Error('corrupt splice modified board')
      const secrets=new Map(),p={app:{secretStorage:{getSecret:k=>secrets.get(k),setSecret:(k,v)=>secrets.set(k,v)}}}
      const origin='https://example.unit.workers.dev',key=randomSecret()
      reject(()=>saveRelay(p,'https://invalid.example',key))
      reject(()=>saveRelay(p,origin,'invalid'))
      const config=new File([JSON.stringify({SIGNAL_KEY:key})],'signal.json')
      const imported=await readRelayFiles([config,new File([origin],'origin')],'')
      if(imported.secret!==key||imported.origin!==origin||(await readRelayFiles([config],origin)).secret!==key)throw Error('legacy relay import')
      saveRelay(p,origin,key)
      const base=window.require
      try{
        window.require=name=>({...base(name),Platform:{isDesktopApp:true}})
        if(loadOwner(p.app)?.secret!==key)throw Error('relay recovery')
        window.require=name=>({...base(name),Platform:{isDesktopApp:false}})
        if(loadOwner(p.app))throw Error('relay secret on mobile')
      }finally{window.require=base}
    })
    console.log('PASS validated snapshots, splices and private relay storage')
    console.log('PASS local recovery, retry, concurrent SVG changes, session isolation and compatible draft packets')
    await page.evaluate(async()=>{
      const plugin=new module.exports()
      await plugin.onload()
      if(plugin.command.name!=='插入画板'||!plugin.tab)throw Error('Missing command or settings')
      const el=plugin.tab.containerEl=document.body.createDiv()
      el.empty=()=>el.replaceChildren()
      plugin.tab.display()
      const visible=()=>Array.from(el.querySelectorAll('button')).filter(b=>b.offsetWidth&&!b.closest('details:not([open])')).map(b=>b.textContent).join()
      const host=el.querySelector('.ii-settings-host')
      const row=plugin.tab.getSettingDefinitions().at(-1).items.at(-1)
      const cleanup=row.render({settingEl:host})
      row.render({settingEl:host})
      cleanup()
      if(host.querySelectorAll('.ii-device-settings').length!==1||!plugin.refreshSession)throw Error('duplicate device settings or stale cleanup')
      if(visible()!=='显示二维码'||el.innerText.includes('伴随模式'))throw Error('unpaired UI '+visible())
      plugin.device={sender:false,auto:true,lan:'192.168.1.2:50123'}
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
      const base=window.require
      window.require=name=>({...base(name),Platform:{isDesktopApp:true}})
      const desktop=new module.exports(),prefs=new Map()
      desktop.app={...desktop.app,vault:{...vault,on(){}},secretStorage:{getSecret(){return null}},loadLocalStorage:k=>prefs.get(k),saveLocalStorage:(k,v)=>prefs.set(k,v)}
      await desktop.onload()
      const root=desktop.tab.containerEl=document.body.createDiv()
      root.empty=()=>root.replaceChildren()
      desktop.tab.display()
      const selector=[...root.querySelectorAll('span')].find(x=>x.textContent==='新配对方式').parentElement
      const checkRelay=expected=>{
        if(root.querySelectorAll('.ii-relay-fields').length!==Number(expected)||
          !!root.querySelector('input[type=password]')!==expected||root.textContent.includes('导入旧配置')!==expected)throw Error('Worker field visibility')
      }
      checkRelay(false)
      selector.choose('worker')
      checkRelay(true)
      desktop.refreshSession()
      checkRelay(true)
      desktop.owner={origin:'https://demo.example.workers.dev',secret:randomSecret()}
      if('vault' in selector.choices)throw Error('retired pairing offered')
      selector.choose('lan')
      checkRelay(false)
      desktop.device={cloud:desktop.owner.origin,auto:true}
      desktop.refreshSession()
      checkRelay(true)
      desktop.device={auto:true}
      desktop.refreshSession()
      checkRelay(false)
      const setting=name=>[...root.querySelectorAll('span')].find(x=>x.textContent===name)?.parentElement
      if(!root.textContent.includes('旧配对方式已停用'))throw Error('missing migration notice')
      const old={key:randomSecret(),sender:false,auto:true,queueId:uid()}
      prefs.set(deviceKey,JSON.stringify(old))
      prefs.set(pairingPreference,'vault')
      const migrated=new module.exports()
      migrated.app=desktop.app
      await migrated.onload()
      if(migrated.link||!migrated.offline||localDevice(migrated).queueId!==old.queueId||pairingMethod(migrated)!=='lan')throw Error('legacy pairing migration')
      migrated.onunload()
      prefs.delete(deviceKey)
      desktop.device={key:randomSecret(),sender:false,lan:'192.168.1.2:50123'}
      const link=desktop.link=new DeviceLink(desktop,desktop.device)
      setting('设置语言').choose('en')
      if(setting('Settings language')?.selected!=='en'||!root.textContent.includes('Reconnecting')||
        !root.textContent.includes('Run checks')||setting('Paper')?.choices[0]!=='Dots'||
        setting('Pen color')?.choices[0]!=='Black'||setting('Stroke width')?.choices[4]!=='Medium')throw Error('English settings')
      desktop.tab.display()
      if(desktop.link!==link||!setting('Settings language')||prefs.get(settingsLanguageKey)!=='en')throw Error('language persistence')
      link.close()
      desktop.device=null
      desktop.refreshSession()
      setting('New pairing method').choose('worker')
      if(!root.textContent.includes('Import files')||!root.textContent.includes('Save relay'))throw Error('English Worker')
      document.documentElement.lang='en'
      setting('Settings language').choose('zh')
      checkRelay(true)
      if(setting('纸张')?.choices[0]!=='点阵'||!root.textContent.includes('运行自检'))throw Error('Chinese override')
      setting('设置语言').choose('auto')
      if(!setting('Settings language')||prefs.get(pairingPreference)!=='worker')throw Error('Follow Obsidian')
      document.documentElement.lang='zh'
      desktop.tab.display()
      if(setting('设置语言')?.selected!=='auto')throw Error('Chinese host')
      console.log('PASS settings language switching, option labels, persisted choice and connection continuity')
      desktop.tab.hide()
      root.remove()
      window.require=base
      console.log('PASS Cloudflare settings visibility for first setup, method switches and stored pairings')
      await plugin.update({paper:2,width:8,ink:2,finger:true,openNew:false,live:false,pressure:false,straighten:false})
      const copied=new module.exports()
      copied.app.vault={...vault,on(){}}
      copied.saved=plugin.saved
      await copied.onload()
      if(copied.options.width!==8||copied.options.live||copied.options.paper!==2)throw Error('Persistence')
      el.empty=()=>el.replaceChildren()
      plugin.tab.display()
      Array.from(el.querySelectorAll('button')).find(b=>b.textContent==='恢复默认').click()
      await plugin.saving
      if(plugin.options.live||plugin.options.width!==4)throw Error('reset changed offline preference')
      await plugin.update(defaults)
      let block
      await plugin.command.editorCallback({getCursor:()=>({line:0,ch:0}),getValue:()=>'',replaceRange:s=>block=s,setCursor:p=>{if(p.line!==block.split('\n').length-1)throw Error('cursor')}})
      if(!block.includes('sketchleaf')||!file.path.startsWith('Sketchleaf/'))throw Error('Wrong format')
      window.empty=file.data
      window.mount=()=>plugin.processor(block.trim().split('\n')[1],document.body,{addChild:v=>{window.view=v;v.onload()}})
      mount()
    })
    await page.evaluate(async()=>{
      const flush=()=>new Promise(r=>setTimeout(r,20))
      for(const lang of ['cm-lang-sketchleaf','cm-lang-inline-ink']){
        const block=document.createElement('div')
        block.className='cm-preview-code-block '+lang
        const mountEl=document.createElement('div')
        const actions=document.createElement('div')
        actions.className='embed-actions'
        const editBtn=document.createElement('button')
        editBtn.className='edit-block-button'
        editBtn.textContent='Edit'
        actions.appendChild(editBtn)
        block.append(mountEl,actions)
        document.body.appendChild(block)
        let scoped
        view.board.plugin.processor(view.board.id,mountEl,{addChild:v=>{scoped=v;v.onload()}})
        const btnVisible=el=>!!el.getClientRects().length
        if(btnVisible(editBtn)||btnVisible(actions))throw Error('画板右上角仍有遮挡: '+lang)
        const sibling=document.createElement('button')
        sibling.className='other-plugin-btn'
        sibling.textContent='Other'
        actions.appendChild(sibling)
        await flush()
        if(btnVisible(editBtn)||!btnVisible(actions)||!btnVisible(sibling))throw Error('相邻插件按钮被隐藏: '+lang)
        sibling.remove()
        await flush()
        if(btnVisible(actions))throw Error('单按钮容器未重新隐藏: '+lang)
        block.classList.replace(lang,'cm-lang-mermaid')
        await flush()
        if(!btnVisible(editBtn))throw Error('其他代码块按钮被隐藏: '+lang)
        block.classList.replace('cm-lang-mermaid',lang)
        await flush()
        if(btnVisible(editBtn))throw Error('切回画板语言后未隐藏原生按钮: '+lang)
        scoped.onunload()
        if(!btnVisible(editBtn)||block.classList.contains('ii-has-board'))throw Error('卸载画板后未恢复原生按钮: '+lang)
        block.remove()
      }
      // W3: grab cursor overrides --ii-cursor without !important
      view.canvas.style.setProperty('--ii-cursor','crosshair')
      if(getComputedStyle(view.canvas).cursor!=='crosshair')throw Error('base --ii-cursor failed')
      view.root.classList.add('ii-grab')
      if(getComputedStyle(view.canvas).cursor!=='grab')throw Error('grab cursor override failed')
      view.root.classList.remove('ii-grab')
      if(getComputedStyle(view.canvas).cursor!=='crosshair')throw Error('grab cursor restore failed')
      // W4: dark desktop dialog class without :has()
      const dlg=document.createElement('dialog')
      dlg.className='ii-desktop-dialog ii-dark-dialog'
      document.body.appendChild(dlg)
      const bg=getComputedStyle(dlg).backgroundColor
      dlg.remove()
      if(bg!=='rgb(30, 35, 44)')throw Error('dark desktop dialog background mismatch: '+bg)
      // R3: clipboard isolation + fallback when denied
      let sysReads=0,sysWrites=0,downloads=0
      const origClip=Object.getOwnPropertyDescriptor(navigator,'clipboard')
      const origClick=HTMLAnchorElement.prototype.click
      HTMLAnchorElement.prototype.click=function(){if(this.download)downloads++}
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
        read:async()=>{sysReads++;throw Error('denied')},
        readText:async()=>{sysReads++;throw Error('denied')},
        write:async()=>{sysWrites++;throw Error('denied')},
        writeText:async()=>{sysWrites++;throw Error('denied')}
      }})
      try{
        // Internal board clipboard never touches navigator.clipboard, and plain inputs are not intercepted
        const prevEditing=view.editing
        view.editing=true
        const sample={points:[[10,10],[60,10]],color:colors[0],width:4,marker:false,id:uid()}
        view.board.lines.push(sample)
        view.selected.add(sample.id)
        view.canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'c',metaKey:true,bubbles:true,cancelable:true}))
        if(!view.board.plugin.objectClip||sysReads||sysWrites)throw Error('internal copy touched system clipboard')
        const plain=document.createElement('textarea')
        document.body.appendChild(plain)
        const plainEv=new Event('copy',{bubbles:true,cancelable:true})
        plain.dispatchEvent(plainEv)
        plain.remove()
        if(plainEv.defaultPrevented)throw Error('plain text copy was intercepted')
        view.board.plugin.objectClip=null
        view.board.lines.pop()
        view.selected.clear()
        view.editing=prevEditing
        // Explicit export falls back to download when system clipboard rejects
        view.exportBoard()
        const exportDlg=view.exportDialog
        const copySvgBtn=Array.from(exportDlg.querySelectorAll('button')).find(b=>b.textContent==='复制 SVG')
        copySvgBtn.click()
        await flush()
        if(sysWrites!==1||downloads!==1||sysReads!==0)throw Error('export SVG fallback failed: '+JSON.stringify({sysReads,sysWrites,downloads}))
        view.exportBoard()
        const pngDlg=view.exportDialog
        const copyPngBtn=Array.from(pngDlg.querySelectorAll('button')).find(b=>b.textContent==='复制 PNG')
        copyPngBtn.click()
        await new Promise(r=>setTimeout(r,80))
        if(downloads!==2||sysReads!==0||view.exportDialog)throw Error('export PNG fallback failed: '+JSON.stringify({sysReads,sysWrites,downloads,open:!!view.exportDialog}))
      }finally{
        HTMLAnchorElement.prototype.click=origClick
        if(origClip)Object.defineProperty(navigator,'clipboard',origClip)
        else delete navigator.clipboard
      }
    })
    console.log('PASS scoped native edit control, grab/dark CSS, clipboard isolation & fallback')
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
    await click('画笔')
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
      p.editing=true;p.draw()
      p.tools.get('pen').click()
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
    await page.getByRole('button',{name:'完成编辑',exact:true}).tap()
    for(let i=0;i<2;i++){
      await page.getByRole('button',{name:'编辑画板',exact:true}).tap()
      await page.waitForSelector('dialog.ii-dialog[open]')
      assert.ok(await page.evaluate(()=>{
        const r=view.dialog.getBoundingClientRect(),c=view.child.canvas.getBoundingClientRect()
        return !view.editing&&view.child.prefs.mode==='select'&&r.width>=innerWidth-1&&r.height>=innerHeight-1&&c.width>innerWidth*.75&&c.right<=innerWidth+1
      }))
      await page.locator('dialog.ii-dialog .ii-done').tap()
      await page.waitForSelector('dialog.ii-dialog',{state:'detached'})
      assert.ok(await page.evaluate(()=>!view.editing&&!view.child&&view.board.views.size===1))
    }
    console.log('PASS repeated tablet expand, collapse and done by touch')
    await page.evaluate(()=>{
      const tap=(btn,id,kind='pen',cancel=false)=>{
        const r=btn.getBoundingClientRect()
        for(const type of ['pointerdown',cancel?'pointercancel':'pointerup']){
          btn.dispatchEvent(new PointerEvent(type,{pointerType:kind,pointerId:id,bubbles:true,cancelable:true,
            clientX:r.left+r.width/2,clientY:r.top+r.height/2}))
        }
      }
      tap(view.edit,701,'touch',true)
      if(view.dialog)throw Error('cancelled fullscreen tap')
      const r=view.canvas.getBoundingClientRect()
      const capture=view.canvas.setPointerCapture
      view.canvas.setPointerCapture=()=>{}
      view.canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:702,bubbles:true,
        clientX:r.left+24,clientY:r.top+32}))
      view.canvas.setPointerCapture=capture
      tap(view.edit,703)
      if(!view.dialog?.open||!view.child.editing)throw Error('pen release without click did not expand')
      // Place a real button directly behind Done at the exact same screen coordinates.
      const dr=view.child.done.getBoundingClientRect()
      const behind=document.body.createEl('button')
      behind.style.cssText='position:fixed;left:'+dr.left+'px;top:'+dr.top+'px;width:'+dr.width+'px;height:'+dr.height+'px;z-index:1'
      let ghostHits=0
      behind.onclick=()=>{ghostHits++}
      tap(view.child.done,704,'touch')
      if(view.dialog||view.child||view.board.views.size!==1)throw Error('release without click did not collapse')
      // Simulate iPadOS follow-up ghost mousedown/mouseup/click landing on the button behind Done.
      for(const type of ['mousedown','mouseup','click']){
        behind.dispatchEvent(new MouseEvent(type,{clientX:dr.left+dr.width/2,clientY:dr.top+dr.height/2,detail:1,bubbles:true,cancelable:true}))
      }
      if(ghostHits)throw Error('ghost click hit button behind Done')
      // A fresh user tap on that button afterward must still work.
      behind.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:799,clientX:dr.left+dr.width/2,clientY:dr.top+dr.height/2,bubbles:true,cancelable:true}))
      behind.dispatchEvent(new MouseEvent('click',{clientX:dr.left+dr.width/2,clientY:dr.top+dr.height/2,detail:1,bubbles:true,cancelable:true}))
      if(ghostHits!==1)throw Error('fresh tap after Done was blocked')
      behind.remove()
      tap(view.edit,705);tap(view.child.done,706)
      if(view.editing)throw Error('pen release did not finish')
      view.editing=true;view.draw()
    })
    console.log('PASS Pencil and finger release without click, cancelled tap and resting touch')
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
      p.editing=true;p.draw()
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
      const hasInk=ctx=>ctx.getImageData(198,238,4,4).data.some((v,i)=>i%4===3&&v>0)
      const visible=()=>hasInk(p.ctx)
      if(!hasInk(p.liveCtx)||visible())throw Error('first point not isolated on live layer')
      c.dispatchEvent(point('lostpointercapture',0,0))
      if(!visible()||hasInk(p.liveCtx)||b.lines.length!==1)throw Error('lost pressure dot')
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
    await page.evaluate(async()=>{
      const f=Object.assign(new TFile(),{data:encode([])})
      const parent=view.board.plugin
      const plugin={boards:new Map(),inputTablet:true,options:{...parent.options,pressure:true,straighten:false},
        app:{...parent.app,vault:{getAbstractFileByPath:()=>f,read:async()=>f.data,
          process:async(file,fn)=>file.data=fn(file.data)}}}
      const b=new Board(plugin,uid())
      plugin.boards.set(b.path,b)
      const p=new Panel(document.body,b)
      p.load()
      await Promise.resolve()
      p.editing=true;p.draw()
      p.prefs.mode='pen'
      const c=p.canvas,r=c.getBoundingClientRect()
      c.setPointerCapture=c.releasePointerCapture=()=>{}
      c.hasPointerCapture=()=>false
      const pt=(type,x,y,opts={})=>new PointerEvent(type,{
        pointerId:1,pointerType:'pen',button:0,buttons:type==='pointerup'?0:1,pressure:type==='pointerup'?0:.4,
        clientX:r.left+x*r.width/1200,clientY:r.top+y*r.height/640,bubbles:true,cancelable:true,...opts
      })
      // 1. Reused pointerId with async stale lostpointercapture arriving after next letter's pointerdown.
      c.dispatchEvent(pt('pointerdown',100,120))
      c.dispatchEvent(pt('gotpointercapture',100,120))
      c.dispatchEvent(pt('pointermove',120,160))
      c.dispatchEvent(pt('pointerup',130,180))
      c.dispatchEvent(pt('pointerdown',160,120))
      c.dispatchEvent(pt('lostpointercapture',0,0,{buttons:0,pressure:0}))
      if(!p.active||p.active.pid!==1)throw Error('stale lostpointercapture killed next letter')
      c.dispatchEvent(pt('gotpointercapture',160,120))
      c.dispatchEvent(pt('pointermove',180,160))
      c.dispatchEvent(pt('pointerup',190,180))
      if(b.lines.length!==2)throw Error('reused pointerId letters '+b.lines.length)
      // 2. Palm tap near previous letter right after pen up must not switch tool to select.
      const touch=(type,x,y,id=9)=>c.dispatchEvent(new PointerEvent(type,{
        pointerId:id,pointerType:'touch',button:0,buttons:type==='pointerup'?0:1,width:22,height:22,
        clientX:r.left+x*r.width/1200,clientY:r.top+y*r.height/640,bubbles:true,cancelable:true
      }))
      touch('pointerdown',170,150)
      touch('pointerup',170,150)
      if(p.prefs.mode!=='pen'||p.selected.size)throw Error('palm tap switched tool to '+p.prefs.mode)
      // 3. Dropped pointerdown: pointermove with buttons=0 & pressure>0, or buttons=1 & pressure=0; hover still ignored.
      c.dispatchEvent(pt('pointermove',220,120,{pointerId:2,buttons:0,pressure:0}))
      if(p.active)throw Error('hover started stroke')
      c.dispatchEvent(pt('pointermove',220,120,{pointerId:2,buttons:0,pressure:.35}))
      c.dispatchEvent(pt('pointermove',240,160,{pointerId:2,buttons:0,pressure:.35}))
      c.dispatchEvent(pt('pointerup',250,180,{pointerId:2,buttons:0,pressure:0}))
      if(b.lines.length!==3)throw Error('buttons=0 pressure>0 letter dropped')
      c.dispatchEvent(pt('pointermove',280,120,{pointerId:3,buttons:1,pressure:0}))
      c.dispatchEvent(pt('pointermove',300,160,{pointerId:3,buttons:1,pressure:0}))
      c.dispatchEvent(pt('pointerup',310,180,{pointerId:3,buttons:0,pressure:0}))
      if(b.lines.length!==4)throw Error('buttons=1 pressure=0 letter dropped')
      // 4. Dropped pointerup on previous stroke followed by new pointerId pointermove only.
      c.dispatchEvent(pt('pointerdown',340,120,{pointerId:4}))
      c.dispatchEvent(pt('pointermove',360,160,{pointerId:4}))
      c.dispatchEvent(pt('pointermove',400,120,{pointerId:5,buttons:0,pressure:.4}))
      c.dispatchEvent(pt('pointermove',420,160,{pointerId:5,buttons:0,pressure:.4}))
      c.dispatchEvent(pt('pointerup',430,180,{pointerId:5,buttons:0,pressure:0}))
      if(b.lines.length!==6)throw Error('dropped pointerup blocked next letter '+b.lines.length)
      // 5. Pure stylus TouchEvent fallback when PointerEvents are dropped, plus seamless adoption without duplicate strokes.
      const touchEv=(type,list,active)=>{
        const ev=new Event(type,{bubbles:true,cancelable:true})
        Object.defineProperties(ev,{changedTouches:{value:list},touches:{value:active}})
        c.dispatchEvent(ev)
        return ev
      }
      const stylus=(id,x,y,force=.4)=>({identifier:id,touchType:'stylus',force,clientX:r.left+x*r.width/1200,clientY:r.top+y*r.height/640})
      const s1=stylus(31,460,120),s2=stylus(31,480,170)
      const ts=touchEv('touchstart',[s1],[s1])
      if(!ts.defaultPrevented||!p.active?.fromTouch)throw Error('stylus touch fallback did not start')
      touchEv('touchmove',[s2],[s2])
      touchEv('touchend',[s2],[])
      if(b.lines.length!==7||p.active)throw Error('stylus touch fallback did not finish')
      const s3=stylus(32,510,120)
      touchEv('touchstart',[s3],[s3])
      c.dispatchEvent(pt('pointerdown',510,120,{pointerId:6}))
      c.dispatchEvent(pt('pointermove',530,170,{pointerId:6}))
      c.dispatchEvent(pt('pointerup',540,180,{pointerId:6}))
      if(b.lines.length!==8||p.active)throw Error('touch adoption duplicated or dropped stroke '+b.lines.length)
      // 6. Dropped pointerup rescued by stylus touchend.
      c.dispatchEvent(pt('pointerdown',570,120,{pointerId:7}))
      c.dispatchEvent(pt('pointermove',590,170,{pointerId:7}))
      touchEv('touchend',[stylus(33,590,170)],[])
      if(b.lines.length!==9||p.active)throw Error('stylus touchend did not rescue dropped pointerup')
      // 7. Stale pen toolbar press without pointerup on root must not block next canvas letter.
      const penBtn=p.tools.get('pen'),br=penBtn.getBoundingClientRect()
      penBtn.setPointerCapture=()=>{}
      penBtn.dispatchEvent(new PointerEvent('pointerdown',{pointerId:80,pointerType:'pen',button:0,buttons:1,
        clientX:br.left+5,clientY:br.top+5,bubbles:true,cancelable:true}))
      c.dispatchEvent(pt('pointerdown',620,120,{pointerId:81}))
      c.dispatchEvent(pt('pointermove',640,170,{pointerId:81}))
      c.dispatchEvent(pt('pointerup',650,180,{pointerId:81}))
      if(b.lines.length!==10)throw Error('stale pen toolbar owner blocked canvas '+b.lines.length)
      p.unload()
    })
    console.log('PASS iPad letter-by-letter stylus capture reuse, palm cooldown, buttons=0, touch fallback and stale toolbar recovery')
    await page.evaluate(async()=>{
      // Phase 1 checks: 1-decimal SVG round-trip, dual-layer isolation, smooth Bezier pressure, dynamic aspect/HiDPI, HUD overlay.
      const decStroke={id:uid(),color:colors[0],width:4,widths:[2,5,8,3],points:[[10.5,20.2],[45.3,62.8],[95.7,31.4],[140.1,88.9]]}
      const intStroke={id:uid(),color:colors[1],width:4,points:[[10,20],[80,90]]}
      const svg=encode([intStroke,decStroke])
      const parsed=decode(svg)
      if(encode(parsed)!==svg||parsed[1].points[0][0]!==10.5||parsed[0].points[0][0]!==10)throw Error('decimal SVG round-trip')
      parseFrame({height:640,lines:parsed})
      try{parseFrame({height:640,lines:[{...intStroke,points:[[10.123,20]]}]});throw Error('accepted 3 decimals')}catch(e){if(e.message==='accepted 3 decimals')throw e}
      const host=document.body.createDiv()
      host.style.cssText='width:600px'
      const b=new Board(view.board.plugin,uid())
      b.ready=true;b.sync=()=>{}
      const p=new Panel(host,b)
      p.load()
      p.editing=true;p.paper=3;p.draw()
      if(!p.liveCanvas||!p.hud||getComputedStyle(p.liveCanvas).pointerEvents!=='none'||getComputedStyle(p.hud).pointerEvents!=='none')throw Error('dual-layer or HUD missing')
      // Simulate a 4:3 iPad fullscreen viewport and verify dynamic viewH + synced HiDPI backing store.
      p.viewport.style.cssText='width:1024px;height:768px;aspect-ratio:auto'
      p.resizeCanvas();p.paint()
      if(p.viewW!==1200||p.viewH!==900||p.canvas.width!==p.liveCanvas.width||p.canvas.height!==p.liveCanvas.height||p.canvas.height!==Math.round(p.canvas.width*900/1200))
        throw Error('dynamic aspect resize '+[p.viewW,p.viewH,p.canvas.width,p.canvas.height])
      p.stroke(decStroke,decStroke.points,p.ctx)
      const inkPixels=p.ctx.getImageData(0,0,400,260).data.filter((v,i)=>i%4===3&&v>0).length
      if(inkPixels<40)throw Error('smooth pressure curve did not render')
      p.unload();host.remove()
    })
    console.log('PASS Phase 1 dual-layer canvas, 1-decimal SVG round-trip, smooth Bezier pressure, dynamic aspect HiDPI and HUD layer')
    await page.evaluate(async()=>{
      // Phase 2 checks: edge-to-edge Pad fullscreen, zen collapse, 2/3-finger tap undo/redo, hold-to-shape (rect/oval/arrow), floating selection bar, quick eraser switch.
      const prevMode=profileName(view.board.plugin)
      setInput(view.board.plugin,profileKey,'tablet')
      const b=new Board(view.board.plugin,uid())
      b.ready=true;b.sync=()=>{}
      const host=document.body.createDiv()
      const parentPanel=new Panel(host,b)
      parentPanel.load()
      parentPanel.edit.click()
      const pad=parentPanel.child
      if(!parentPanel.dialog?.open||!pad?.editing)throw Error('pad dialog did not open')
      pad.resizeCanvas();pad.paint()
      const cr=pad.canvas.getBoundingClientRect()
      if(cr.width<innerWidth-2||cr.height<innerHeight-2)throw Error('not edge-to-edge '+[cr.width,cr.height,innerWidth,innerHeight])
      // Zen toggle hides bottom dock without shifting canvas.
      if(pad.zenBtn.hidden||pad.row.hidden)throw Error('zen button or dock state')
      pad.zenBtn.click()
      if(!pad.row.hidden||!pad.root.classList.contains('ii-zen')||pad.canvas.getBoundingClientRect().height!==cr.height)throw Error('zen hide failed')
      pad.zenBtn.click()
      if(pad.row.hidden)throw Error('zen restore failed')
      // Quick eraser switch in tablet dock (1st tap activates Eraser cleanly, 2nd tap opens Eraser popover).
      pad.tools.get('erase').click()
      pad.tools.get('erase').click()
      if(pad.radii.hidden||pad.eraserSwitch.hidden||!pad.radiusButtons[0].hidden)throw Error('tablet eraser switch missing')
      pad.partialEraserOpt.click()
      if(pad.prefs.mode!=='cut'||pad.radiusButtons[0].hidden)throw Error('partial eraser switch failed')
      pad.tools.get('pen').click()
      // Two-finger tap undo & three-finger tap redo (and verify pinch move does not undo).
      b.edit({remove:[],add:[{id:uid(),color:colors[0],width:4,points:[[100,100],[200,100]]}]})
      b.edit({remove:[],add:[{id:uid(),color:colors[0],width:4,points:[[100,160],[200,160]]}]})
      pad.canvas.setPointerCapture=pad.canvas.releasePointerCapture=()=>{}
      const touch=(type,id,x,y)=>pad.canvas.dispatchEvent(new PointerEvent(type,{
        pointerType:'touch',pointerId:id,button:0,buttons:type==='pointerup'?0:1,
        clientX:cr.left+x,clientY:cr.top+y,bubbles:true,cancelable:true
      }))
      // Pinch (>14px move) must zoom without undoing.
      touch('pointerdown',901,200,200);touch('pointerdown',902,300,200)
      touch('pointermove',902,380,200)
      touch('pointerup',901,200,200);touch('pointerup',902,380,200)
      if(b.lines.length!==2||pad.zoom<=1)throw Error('pinch triggered undo or failed zoom')
      pad.fit()
      // Two-finger quick tap -> Undo.
      touch('pointerdown',903,200,200);touch('pointerdown',904,260,200)
      touch('pointerup',903,202,201);touch('pointerup',904,261,200)
      if(b.lines.length!==1||pad.toastEl.hidden)throw Error('two-finger tap did not undo')
      // Three-finger quick tap -> Redo.
      touch('pointerdown',905,200,200);touch('pointerdown',906,250,200);touch('pointerdown',907,300,200)
      touch('pointerup',905,200,200);touch('pointerup',906,250,200);touch('pointerup',907,300,200)
      if(b.lines.length!==2)throw Error('three-finger tap did not redo')
      // Hold-to-shape: hand-drawn rect, oval, and arrow snap on hold.
      const prevStraighten=view.board.plugin.options.straighten
      view.board.plugin.options.straighten=true
      const holdDraw=async(pts)=>{
        const r=pad.canvas.getBoundingClientRect()
        const send=(type,[x,y])=>pad.canvas.dispatchEvent(new PointerEvent(type,{
          pointerId:910,pointerType:'pen',button:0,buttons:type==='pointerup'?0:1,pressure:type==='pointerup'?0:.5,
          clientX:r.left+(x-pad.x)*pad.zoom*r.width/pad.viewW,clientY:r.top+(y-pad.y)*pad.zoom*r.height/pad.viewH,bubbles:true,cancelable:true
        }))
        send('pointerdown',pts[0])
        for(const pt of pts.slice(1))send('pointermove',pt)
        await new Promise(resolve=>setTimeout(resolve,520))
        send('pointerup',pts.at(-1))
      }
      pad.x=0;pad.y=0;pad.zoom=1;pad.paint()
      await holdDraw([[120,240],[260,242],[258,340],[121,338],[122,244]])
      if(ports(b.lines.at(-1)).length!==4)throw Error('hold-to-shape rect failed')
      await holdDraw(geometry('oval',[340,240],[480,360]))
      if(b.lines.at(-1).points.length!==81)throw Error('hold-to-shape oval failed')
      await holdDraw([[560,280],[640,280],[720,280],[760,280],[732,262]])
      if(routeInfo(b.lines.at(-1))?.heads!=='end')throw Error('hold-to-shape arrow failed')
      view.board.plugin.options.straighten=prevStraighten
      // Floating in-canvas selection bar on tablet.
      const rectId=b.lines[2].id
      pad.tools.get('select').click()
      pad.selected=new Set([rectId])
      pad.draw()
      if(pad.selBar.hidden)throw Error('floating selection bar hidden')
      const sr=pad.selBar.getBoundingClientRect()
      if(sr.left<0||sr.right>innerWidth+1||sr.top<0||sr.bottom>innerHeight+1)throw Error('floating selection bar out of viewport')
      pad.selSwatches[1].click()
      if(pad.selection()[0].color!==colors[1])throw Error('selBar recolor failed')
      const beforeDup=b.lines.length
      pad.selCopy.click()
      if(b.lines.length!==beforeDup+1)throw Error('selBar duplicate failed')
      pad.selDelete.click()
      if(b.lines.length!==beforeDup||!pad.selBar.hidden)throw Error('selBar delete failed')
      parentPanel.collapse()
      parentPanel.unload();host.remove()
      // v0.32.0 Pad fixes: 1-finger pan (68px fingertip + lostpointercapture resilience + TouchEvent fallback),
      // Apple Pencil 8-point shape resizing, eraser staying on eraser by default, and GoodNotes-style split top pills + unified bottom pen dock.
      const padHost=document.body.createDiv()
      const pb=new Board(view.board.plugin,uid())
      pb.ready=true;pb.sync=()=>{}
      const pp=new Panel(padHost,pb)
      pp.load();pp.edit.click()
      const pChild=pp.child
      if(pChild.prefs.mode!=='select'||pChild.tools.get('select').getAttribute('aria-pressed')!=='true')throw Error('Pad must open with cursor selected')
      pChild.canvas.setPointerCapture=pChild.canvas.releasePointerCapture=()=>{}
      const pcr=pChild.canvas.getBoundingClientRect()
      const sendPad=(type,wx,wy,opts={})=>pChild.canvas.dispatchEvent(new PointerEvent(type,{
        pointerId:opts.id||31,pointerType:opts.type||'pen',button:0,buttons:type==='pointerup'?0:1,
        width:opts.w||6,height:opts.w||6,pressure:opts.type==='touch'?0:.5,
        clientX:pcr.left+(wx-pChild.x)*pChild.zoom*pcr.width/pChild.viewW,
        clientY:pcr.top+(wy-pChild.y)*pChild.zoom*pcr.height/pChild.viewH,
        bubbles:true,cancelable:true
      }))
      // 1a. 1-finger pan with realistic 68px fingertip contact AND mid-drag lostpointercapture must pan smoothly!
      const xBeforePan=pChild.x
      sendPad('pointerdown',400,300,{id:41,type:'touch',w:68})
      pChild.canvas.dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:41,pointerType:'touch',bubbles:true}))
      sendPad('pointermove',260,300,{id:41,type:'touch',w:68})
      sendPad('pointerup',260,300,{id:41,type:'touch',w:68})
      if(pChild.x<=xBeforePan+50)throw Error('iPad 1-finger pan failed after 68px fingertip / lostpointercapture, dx='+(pChild.x-xBeforePan))
      // 1b. Direct TouchEvent fallback when WKWebView suppresses pointermove for fingers!
      const xBeforeTouch=pChild.x
      const mkTouch=(id,cx,cy)=>({identifier:id,touchType:'direct',clientX:cx,clientY:cy,radiusX:20,radiusY:20})
      const fireTouch=(name,list)=>{
        const ev=new Event(name,{bubbles:true,cancelable:true})
        ev.changedTouches=list;ev.touches=name==='touchend'?[]:list
        pChild.canvas.dispatchEvent(ev)
      }
      fireTouch('touchstart',[mkTouch(91,pcr.left+300,pcr.top+250)])
      fireTouch('touchmove',[mkTouch(91,pcr.left+200,pcr.top+250)])
      fireTouch('touchend',[mkTouch(91,pcr.left+200,pcr.top+250)])
      if(pChild.x<=xBeforeTouch+40)throw Error('iPad TouchEvent 1-finger pan fallback failed')
      pChild.fit()
      // 2. Apple Pencil 8-point shape resize on iPad (+ attached connector follows!).
      const pRect={id:uid(),color:colors[0],width:4,points:geometry('rect',[200,200],[380,320])}
      const pArrow={id:uid(),color:colors[1],width:4,points:geometry('arrow',[380,260],[540,260]),link:pRect.id+'1:_'}
      pb.edit({remove:[],add:[pRect,pArrow]})
      pChild.prefs.mode='select';pChild.selected=new Set([pRect.id]);pChild.draw()
      sendPad('pointerdown',390,330,{id:51,type:'pen'})
      sendPad('pointermove',470,390,{id:51,type:'pen'})
      sendPad('pointerup',470,390,{id:51,type:'pen'})
      const pResized=pChild.selection()[0],pFollow=pb.lines.find(l=>l.link)
      if(bounds([pResized]).right<450||bounds([pResized]).bottom<370)throw Error('iPad stylus 8-point resize failed: '+JSON.stringify(bounds([pResized])))
      if(!pFollow.link.startsWith(pResized.id+'1:')||pFollow.points[0][0]!==bounds([pResized]).right)throw Error('iPad stylus resize did not move attached connector')
      // 3. Eraser stays on eraser by default (autoResume=false), and returns only when toggled ON.
      pChild.prefs.mode='erase';pChild.selected.clear();pChild.draw()
      if(pChild.autoResumeBtn.getAttribute('aria-pressed')!=='false')throw Error('autoResume should default to false')
      sendPad('pointerdown',480,260,{id:52,type:'pen'})
      sendPad('pointermove',520,260,{id:52,type:'pen'})
      sendPad('pointerup',520,260,{id:52,type:'pen'})
      if(pChild.prefs.mode!=='erase')throw Error('eraser unexpectedly switched back to '+pChild.prefs.mode)
      // 4. Unified bottom/side pen dock (palette + widths together) & split floating top capsules.
      if(!pChild.row.contains(pChild.widths)||!pChild.row.contains(pChild.palette)||!pChild.bar.contains(pChild.fitBtn))throw Error('redesigned Pad toolbar structure mismatch')
      // 5. v0.42.0: Fixed 58px default-left rail + independent floating GoodNotes-style popovers (Shapes / Style / Eraser / More), zero stuck colors, instant close on shape pick & canvas touch.
      if(!pChild.quick.contains(pChild.tools.get('lasso'))||!pChild.quick.contains(pChild.tools.get('text')))throw Error('lasso/text not in primary Pad dock')
      const checkCentered=()=>{
        const rail=pChild.quick.getBoundingClientRect()
        for(const btn of pChild.quick.querySelectorAll('button:not([hidden])')){
          // Model the SVG provided by Obsidian's setIcon in this DOM harness.
          if(!btn.querySelector('svg')&&btn!==pChild.styleBtn)btn.prepend(document.createElementNS('http://www.w3.org/2000/svg','svg'))
          const rect=btn.getBoundingClientRect(),icon=btn.firstElementChild.getBoundingClientRect()
          if(rect.width!==46||!icon.width||Math.abs(icon.x+icon.width/2-rail.x-rail.width/2)>.5||
            Math.abs(icon.y+icon.height/2-rect.y-rect.height/2)>.5)throw Error('off-center '+btn.title+' '+pChild.root.dataset.dock+' '+JSON.stringify({rail,rect,icon}))
        }
      }
      checkCentered()
      const qRect=pChild.quick.getBoundingClientRect()
      if(pChild.root.dataset.dock!=='left'||qRect.left>40||qRect.width>70||qRect.height<=qRect.width)throw Error('default left slim Pad rail failed: '+JSON.stringify({dock:pChild.root.dataset.dock,qRect}))
      pChild.dockPosBtn.click()
      checkCentered()
      const rightRect=pChild.quick.getBoundingClientRect()
      if(pChild.root.dataset.dock!=='right'||rightRect.right<innerWidth-40)throw Error('right vertical Pad rail failed')
      pChild.dockPosBtn.click()
      if(pChild.root.dataset.dock!=='bottom')throw Error('bottom Pad rail failed')
      pChild.dockPosBtn.click()
      if(pChild.root.dataset.dock!=='left')throw Error('cycle back to left Pad rail failed')
      // Verify single-active-tool invariant AND clean Shapes / More popover isolation!
      const primaryTools=[pChild.tools.get('pen'),pChild.tools.get('marker'),pChild.tools.get('erase'),pChild.tools.get('select'),pChild.tools.get('lasso'),pChild.shapeTab,pChild.tools.get('text'),pChild.moreBtn]
      const activeCount=()=>primaryTools.filter(b=>b.getAttribute('aria-pressed')==='true').length
      pChild.shapeTab.click()
      const popRect=pChild.padPopover.getBoundingClientRect()
      if(pChild.padPopover.hidden||pChild.padPopover.dataset.mode!=='shapes'||pChild.shapeGroup.hidden||!pChild.palette.hidden||!pChild.widths.hidden||activeCount()!==1)throw Error('shapes popover leaked colors/widths or bad state')
      if(popRect.left<qRect.right||pChild.quick.getBoundingClientRect().width!==qRect.width)throw Error('shapes popover stretched the left rail instead of floating beside it')
      // Picking a shape immediately closes the Shapes popover (no colors left stuck on toolbar!).
      pChild.tools.get('rect').click()
      if(!pChild.padPopover.hidden||!pChild.palette.hidden||pChild.prefs.mode!=='rect')throw Error('picking a shape did not close popover cleanly')
      // Switching from Shapes to Text keeps strictly 1 tool active.
      pChild.tools.get('text').click()
      if(pChild.tools.get('text').getAttribute('aria-pressed')!=='true'||pChild.shapeTab.getAttribute('aria-pressed')!=='false'||!pChild.padPopover.hidden||activeCount()!==1)throw Error('shapes+text duplicate highlight bug!')
      pChild.tools.get('text').click()
      if(pChild.prefs.mode!=='text'||activeCount()!==1)throw Error('tapping active text should stay on text')
      // More (...) popover opens clean 2-column labeled grid without leaking colors/shapes, and closes cleanly.
      pChild.moreBtn.click()
      if(pChild.extra.contains(pChild.tools.get('cut'))||!pChild.extra.contains(pChild.tools.get('pan')))throw Error('unexpected More tools')
      if(pChild.padPopover.hidden||pChild.padPopover.dataset.mode!=='more'||pChild.extra.hidden||!pChild.palette.hidden||!pChild.shapeGroup.hidden||getComputedStyle(pChild.extra).display!=='grid')throw Error('more popover grid layout or isolation broken')
      pChild.popClose.click()
      if(!pChild.padPopover.hidden)throw Error('popClose did not close More popover')
      // Tap inactive Pen -> switches cleanly with popover closed; tap active Pen -> opens Style popover; Pencil down -> auto-dismisses!
      pChild.tools.get('pen').click()
      if(pChild.prefs.mode!=='pen'||!pChild.padPopover.hidden||activeCount()!==1)throw Error('switching to pen should keep popover closed')
      pChild.tools.get('pen').click()
      if(pChild.padPopover.hidden||pChild.padPopover.dataset.mode!=='style'||pChild.palette.hidden||pChild.widths.hidden)throw Error('tapping active pen did not open style popover')
      pChild.swatches[2].click();pChild.widthButtons[2].click()
      pChild.styleBtn.click()
      if(!pChild.padPopover.hidden)throw Error('styleBtn did not close popover')
      pChild.styleBtn.click()
      if(pChild.padPopover.hidden)throw Error('styleBtn did not reopen popover')
      // Touching canvas with Pencil auto-dismisses the open popover!
      sendPad('pointerdown',500,140,{id:59,type:'pen'});sendPad('pointermove',560,140,{id:59,type:'pen'});sendPad('pointerup',560,140,{id:59,type:'pen'})
      if(!pChild.padPopover.hidden||pChild.drawerMode)throw Error('drawing with Pencil did not auto-dismiss style popover')
      // Per-tool color/width memory (pen vs shape via Style dot!) + eraser stays on eraser & opens Eraser popover on 2nd tap.
      pChild.shapeTab.click();pChild.tools.get('rect').click()
      pChild.styleBtn.click()
      if(pChild.padPopover.dataset.mode!=='style'||pChild.palette.hidden||!pChild.shapeGroup.hidden)throw Error('shape style popover did not isolate style from shapes')
      pChild.swatches[1].click();pChild.widthButtons[0].click()
      sendPad('pointerdown',600,200,{id:60,type:'pen'});sendPad('pointermove',740,300,{id:60,type:'pen'});sendPad('pointerup',740,300,{id:60,type:'pen'})
      const shaped=pb.lines.at(-1)
      if(shaped.color!==colors[1]||shaped.width!==2)throw Error('shape independent color/width failed')
      pChild.tools.get('pen').click()
      if(pChild.prefs.ink!==2||pChild.prefs.width!==8)throw Error('pen color/width memory lost')
      pChild.tools.get('erase').click()
      if(pChild.prefs.mode!=='erase'||!pChild.padPopover.hidden)throw Error('switching to eraser should keep popover closed')
      pChild.tools.get('erase').click()
      if(pChild.prefs.mode!=='erase'||pChild.padPopover.dataset.mode!=='eraser'||pChild.radii.hidden)throw Error('tapping active eraser should stay on eraser and open eraser popover')
      pChild.partialEraserOpt.click()
      pChild.tools.get('pen').click();pChild.tools.get('erase').click()
      if(pChild.prefs.mode!=='cut')throw Error('eraser mode memory failed, got '+pChild.prefs.mode)
      pChild.tools.get('erase').click();pChild.strokeEraserOpt.click();pChild.tools.get('pen').click()
      // Apple Pencil hover cursor + barrel eraser button (buttons=32) + 1-tap palm lock & theme toggle + double-tap label.
      pChild.canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:61,pointerType:'pen',buttons:0,pressure:0,clientX:pcr.left+200,clientY:pcr.top+200,bubbles:true}))
      if(!pChild.penHover)throw Error('Apple Pencil hover preview not activated')
      pChild.canvas.dispatchEvent(new PointerEvent('pointerleave',{pointerId:61,pointerType:'pen',bubbles:true}))
      if(pChild.penHover)throw Error('Apple Pencil hover preview not cleared on leave')
      const beforeBarrel=pb.lines.length
      const barrelEv=(type,wx,wy)=>pChild.canvas.dispatchEvent(new PointerEvent(type,{
        pointerId:62,pointerType:'pen',button:5,buttons:type==='pointerup'?0:32,pressure:type==='pointerup'?0:.5,
        clientX:pcr.left+(wx-pChild.x)*pChild.zoom*pcr.width/pChild.viewW,
        clientY:pcr.top+(wy-pChild.y)*pChild.zoom*pcr.height/pChild.viewH,bubbles:true,cancelable:true
      }))
      barrelEv('pointerdown',600,200);barrelEv('pointermove',740,200);barrelEv('pointerup',740,200)
      if(pb.lines.length!==beforeBarrel-1||pChild.prefs.mode!=='pen')throw Error('Apple Pencil barrel eraser failed')
      pChild.palmBtn.click()
      if(localInput(view.board.plugin,palmKey)!=='yes'||pChild.palmBtn.getAttribute('aria-pressed')!=='true')throw Error('palm lock button failed')
      pChild.palmBtn.click()
      if(localInput(view.board.plugin,palmKey)!=='no')throw Error('palm unlock button failed')
      const wasDark=pChild.dark
      pChild.themeBtn.click()
      if(pChild.dark===wasDark)throw Error('1-tap theme toggle failed')
      setInput(view.board.plugin,canvasThemeKey,'auto')
      // Double-tap a shape with Apple Pencil in Select mode -> opens label editor.
      const tapRect={id:uid(),color:colors[0],width:4,points:geometry('rect',[220,220],[380,320])}
      pb.edit({remove:[],add:[tapRect]})
      pChild.tools.get('select').click()
      const targetBox=bounds([tapRect])
      const tx=(targetBox.left+targetBox.right)/2,ty=(targetBox.top+targetBox.bottom)/2
      for(let k=0;k<2;k++){sendPad('pointerdown',tx,ty,{id:70+k,type:'pen'});sendPad('pointerup',tx,ty,{id:70+k,type:'pen'})}
      if(!pChild.textDialog?.open)throw Error('Apple Pencil double-tap on shape did not open label editor')
      pChild.textDialog.close()
      pp.collapse();pp.unload();padHost.remove()
      setInput(view.board.plugin,profileKey,prevMode)
    })
    console.log('PASS Phase 2 + v0.32–0.40 Pad left/right/bottom dock, direct tools, per-tool memory, Pencil hover/barrel/double-tap & 1-finger pan')
    await page.evaluate(async()=>{
      // Phase 3 checks: Miro left vertical rail, zoom +/-, 8-point resize with connector follow, magnetic snap-to-align, hover-port quick connect, contextual floating bar, non-modal inline text editor.
      const prevMode=profileName(view.board.plugin)
      setInput(view.board.plugin,profileKey,'desktop')
      const b=new Board(view.board.plugin,uid())
      b.ready=true;b.sync=()=>{}
      const host=document.body.createDiv()
      host.style.cssText='width:960px'
      const p=new Panel(host,b)
      p.load()
      p.editing=true;p.prefs.mode='select';p.draw()
      const railRect=p.toolStrip.getBoundingClientRect(),boardRect=p.root.getBoundingClientRect()
      if(railRect.height<=railRect.width||railRect.left-boardRect.left>24)throw Error('Miro left vertical rail layout '+JSON.stringify(railRect))
      p.zoomInBtn.click()
      if(p.zoom<=1)throw Error('zoomInBtn failed')
      p.zoomOutBtn.click()
      if(Math.abs(p.zoom-1)>.05)throw Error('zoomOutBtn failed')
      // Create two rectangles and test real magnetic snap-to-align on move.
      const rA={id:uid(),color:colors[0],width:4,points:geometry('rect',[160,120],[320,220])}
      const rB={id:uid(),color:colors[0],width:4,points:geometry('rect',[520,260],[680,360])}
      b.edit({remove:[],add:[rA,rB]})
      p.canvas.setPointerCapture=p.canvas.releasePointerCapture=()=>{}
      const sendMouse=(type,wx,wy,opts={})=>{
        const cr=p.canvas.getBoundingClientRect()
        p.canvas.dispatchEvent(new PointerEvent(type,{
          pointerId:1,pointerType:'mouse',button:0,buttons:type==='pointerup'||type==='pointermove'&&opts.hover?0:1,
          clientX:cr.left+(wx-p.x)*p.zoom*cr.width/p.viewW,clientY:cr.top+(wy-p.y)*p.zoom*cr.height/p.viewH,
          bubbles:true,cancelable:true,...opts
        }))
      }
      // Drag rB vertically from y=310 to y=173 (3px off rA's top=120 -> must magnetically snap to exact top=120!).
      sendMouse('pointerdown',600,310)
      sendMouse('pointermove',600,173)
      sendMouse('pointerup',600,173)
      const movedB=b.lines.find(l=>l.id!==rA.id)
      if(bounds([movedB]).top!==120)throw Error('magnetic snap-to-align failed, got top='+bounds([movedB]).top)
      // Hover-port quick connect: hover near rA's right port (320,170), drag to movedB's left port (520,170).
      p.selected.clear();p.draw()
      sendMouse('pointermove',320,170,{hover:true})
      if(p.hoverNode?.id!==rA.id||p.hoverPort?.index!==1)throw Error('hover port detection failed')
      sendMouse('pointerdown',320,170)
      sendMouse('pointermove',520,170)
      sendMouse('pointerup',520,170)
      const conn=b.lines.at(-1)
      if(!conn.link||conn.link!==rA.id+'1:'+movedB.id+'3')throw Error('hover-port quick connect failed '+conn.link)
      // 8-point resize on rA (se corner at 320+10, 220+10 -> drag +80,+60) and verify connector follows + undo works.
      p.selected=new Set([rA.id]);p.draw()
      if(p.selBar.hidden||!p.selAlignLeft.hidden)throw Error('desktop floating selection bar state')
      sendMouse('pointerdown',330,230)
      sendMouse('pointermove',410,290)
      sendMouse('pointerup',410,290)
      const resizedA=p.selection()[0]
      const updatedConn=b.lines.find(l=>l.link)
      if(bounds([resizedA]).right<390||bounds([resizedA]).bottom<270)throw Error('8-point resize failed '+JSON.stringify(bounds([resizedA])))
      if(!updatedConn.link.startsWith(resizedA.id+'1:')||updatedConn.points[0][0]!==bounds([resizedA]).right)throw Error('connector did not follow resized node')
      p.history(false)
      if(bounds([b.lines.find(l=>l.id===rA.id)]).right!==320)throw Error('undo resize failed')
      // Multi-select contextual align bar.
      p.selected=new Set([rA.id,movedB.id]);p.draw()
      if(p.selBar.hidden||p.selAlignLeft.hidden)throw Error('desktop multi-select align bar hidden')
      // Non-modal inline canvas text editor on desktop + auto-commit on outside click.
      p.editText([400,420])
      if(!p.textDialog?.open||p.textDialog.parentElement!==p.hud||!p.textDialog.classList.contains('ii-inline-text'))throw Error('desktop inline text editor did not mount in hud')
      p.textDialog.querySelector('textarea').value='Miro Inline'
      p.canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerId:2,pointerType:'mouse',button:0,buttons:1,clientX:10,clientY:10,bubbles:true,cancelable:true}))
      if(p.textDialog||b.lines.at(-1).text!=='Miro Inline')throw Error('inline text outside click did not auto-commit')
      // Single text selection shows quick font-size selector in floating bar.
      const txtId=b.lines.at(-1).id
      p.selected=new Set([txtId]);p.draw()
      if(p.selFontSize.hidden)throw Error('text font-size selector hidden in selBar')
      p.selFontSize.value='40';p.selFontSize.onchange()
      if(p.selection()[0].size!==40)throw Error('selBar font-size change failed')
      p.unload();host.remove()
      // v0.29.0: Desktop fullscreen on Edit, CS smart snapping (create/size/spacing/angle/bypass), and dark-theme canvas mode.
      const host2=document.body.createDiv()
      host2.style.cssText='width:960px'
      const b2=new Board(view.board.plugin,uid())
      b2.ready=true;b2.sync=()=>{}
      const p2=new Panel(host2,b2)
      p2.load()
      p2.edit.click()
      if(!p2.fullscreenDialog?.open||!p2.fullscreenDialog.classList.contains('ii-desktop-dialog')||!p2.placeholder?.isConnected)throw Error('desktop Edit did not open fullscreen dialog')
      if(!p2.expandBtn.hidden)throw Error('expandBtn should hide inside desktop fullscreen')
      p2.canvas.setPointerCapture=p2.canvas.releasePointerCapture=()=>{}
      const send2=(type,wx,wy,opts={})=>{
        const cr=p2.canvas.getBoundingClientRect()
        p2.canvas.dispatchEvent(new PointerEvent(type,{
          pointerId:1,pointerType:'mouse',button:0,buttons:type==='pointerup'?0:1,
          clientX:cr.left+(wx-p2.x)*p2.zoom*cr.width/p2.viewW,clientY:cr.top+(wy-p2.y)*p2.zoom*cr.height/p2.viewH,
          bubbles:true,cancelable:true,...opts
        }))
      }
      // 1. Seed Node A [100,100]-[260,180] (160x80) and Node B [320,100]-[480,180] (gap=60).
      const nA={id:uid(),color:colors[0],width:4,points:geometry('rect',[100,100],[260,180])}
      const nB={id:uid(),color:colors[0],width:4,points:geometry('rect',[320,100],[480,180])}
      b2.edit({remove:[],add:[nA,nB]})
      // 2. Shape creation: create rect starting at (540,102) -> start snaps to y=100; end near (697,178) -> snaps to exact 160x80 (=W and bottom=180)!
      p2.tools.get('rect').click()
      send2('pointerdown',540,102)
      send2('pointermove',697,178)
      if(!p2.active?.sizeGuides?.some(g=>g.axis===0&&g.size===160))throw Error('shape-create equal-width snap failed')
      send2('pointerup',697,178)
      const nC=b2.lines.at(-1),boxC=bounds([nC])
      if(boxC.top!==100||boxC.bottom!==180||boxC.right-boxC.left!==160)throw Error('shape-create smart snap box mismatch '+JSON.stringify(boxC))
      // 3. Equal-spacing snap while moving nC: drag away then back to left=546 (gap=66, 6px off A-B gap=60) -> snaps to exact gap=60!
      p2.tools.get('select').click()
      p2.selected=new Set([nC.id]);p2.draw()
      send2('pointerdown',620,140)
      send2('pointermove',670,140)
      send2('pointermove',626,140)
      if(!p2.active?.gapGuides?.length||p2.active.gapGuides[0].gap!==60)throw Error('equal-spacing gap guide failed')
      send2('pointerup',626,140)
      const movedC=b2.lines.at(-1)
      if(bounds([movedC]).left!==540)throw Error('equal-spacing move snap failed, got left='+bounds([movedC]).left)
      // 4. Straight arrow subtle horizontal micro-snap (±4°) + Ctrl bypass.
      p2.tools.get('arrow').click()
      send2('pointerdown',120,300)
      send2('pointermove',360,308)
      send2('pointerup',360,308)
      const snappedArrow=b2.lines.at(-1)
      if(snappedArrow.points[0][1]!==300||snappedArrow.points[1][1]!==300)throw Error('horizontal micro-snap failed '+JSON.stringify(snappedArrow.points.slice(0,2)))
      send2('pointerdown',120,360,{ctrlKey:true})
      send2('pointermove',360,368,{ctrlKey:true})
      send2('pointerup',360,368,{ctrlKey:true})
      const freeArrow=b2.lines.at(-1)
      if(freeArrow.points[1][1]!==368)throw Error('Ctrl snap bypass failed')
      // 5. Dark-theme canvas mode: auto follows body.theme-dark, dark override works, saved SVG stays light-paper #233048.
      const prevTheme=localInput(view.board.plugin,canvasThemeKey)
      document.body.classList.add('theme-dark')
      p2.draw()
      if(!p2.dark||!p2.root.classList.contains('ii-dark-canvas')||displayColor(colors[0],p2.dark)!=='#e6edf7')throw Error('dark canvas auto follow failed')
      if(!encode(b2.lines).includes('#233048'))throw Error('dark canvas mutated saved SVG color')
      setInput(view.board.plugin,canvasThemeKey,'light')
      p2.draw()
      if(p2.dark||p2.root.classList.contains('ii-dark-canvas'))throw Error('light canvas override failed')
      document.body.classList.remove('theme-dark')
      setInput(view.board.plugin,canvasThemeKey,'dark')
      p2.draw()
      if(!p2.dark||!p2.root.classList.contains('ii-dark-canvas'))throw Error('dark canvas override failed')
      setInput(view.board.plugin,canvasThemeKey,prevTheme||'auto')
      // 6. v0.30.0: Shape fill, corner radius (<rect rx>), stroke width, Enter-to-label, and auto-centered embedded label on resize & font-size change.
      p2.tools.get('rect').click()
      p2.prefs.fill='#dbeafe';p2.prefs.rx=12;p2.draw()
      send2('pointerdown',100,420)
      send2('pointermove',280,520)
      send2('pointerup',280,520)
      const styledRect=b2.lines.at(-1)
      if(styledRect.fill!=='#dbeafe'||styledRect.rx!==12)throw Error('styled rect creation failed')
      const svgStyled=encode([styledRect])
      if(!svgStyled.includes('<rect id="s'+styledRect.id+'"')||!svgStyled.includes('rx="12"')||!svgStyled.includes('fill="#dbeafe" fill-opacity="0.85"'))throw Error('rounded rect SVG encoding failed: '+svgStyled)
      const roundTripped=decode(svgStyled)[0]
      if(roundTripped.fill!=='#dbeafe'||roundTripped.rx!==12||roundTripped.points.length!==5)throw Error('rounded rect SVG decode mismatch')
      if(displayFill('#dbeafe',true)!=='#1e3a5f')throw Error('dark fill adaptation failed')
      if(validateEdit({op:uid(),remove:[],add:[styledRect]}).add[0].rx!==12)throw Error('validateEdit lost rx/fill')
      // Oval fill + floating selBar fill/rx/width controls.
      p2.tools.get('oval').click()
      p2.prefs.fill='#d1fae5';p2.draw()
      send2('pointerdown',340,420)
      send2('pointermove',480,520)
      send2('pointerup',480,520)
      const styledOval=b2.lines.at(-1)
      if(!encode([styledOval]).includes('<polyline id="s'+styledOval.id+'" fill="#d1fae5" fill-opacity="0.85"'))throw Error('filled oval SVG encoding failed')
      p2.prefs.fill='';p2.prefs.rx=0
      p2.tools.get('select').click()
      p2.selected=new Set([styledRect.id]);p2.draw()
      if(p2.selFill.hidden||p2.selRx.hidden||p2.selWidth.hidden)throw Error('selBar style controls hidden for rect')
      p2.selFill.value='#fef3c7';p2.selFill.onchange()
      p2.selRx.value='24';p2.selRx.onchange()
      p2.selWidth.value='8';p2.selWidth.onchange()
      const restyled=p2.selection()[0]
      if(restyled.fill!=='#fef3c7'||restyled.rx!==24||restyled.width!==8)throw Error('selBar restyle failed')
      // Press Enter on selected shape -> opens inline label editor -> saves grouped embedded label.
      p2.canvas.focus()
      p2.canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
      if(!p2.textDialog?.open)throw Error('Enter on selected shape did not open label editor')
      p2.textDialog.querySelector('textarea').value='Node 42'
      p2.textDialog.querySelector('.mod-cta').click()
      const labeledGroup=b2.lines.filter(l=>groupKey(l)&&groupKey(l)===groupKey(b2.lines.at(-1)))
      if(labeledGroup.length!==2||!labeledGroup.some(l=>l.text==='Node 42'))throw Error('embedded label did not group with shape')
      // Select grouped node+label, resize wider/taller via SE handle, verify label stays centered and crisp!
      p2.selected=new Set(labeledGroup.map(l=>l.id));p2.draw()
      const preBox=bounds(labeledGroup)
      send2('pointerdown',preBox.right+10,preBox.bottom+10)
      send2('pointermove',preBox.right+110,preBox.bottom+90)
      send2('pointerup',preBox.right+110,preBox.bottom+90)
      const afterGroup=p2.selection()
      const afterHost=afterGroup.find(l=>ports(l).length===4),afterLbl=afterGroup.find(l=>l.text)
      const hb=bounds([afterHost]),lb=bounds([afterLbl])
      const dxCenter=Math.abs((hb.left+hb.right)/2-(lb.left+lb.right)/2)
      const dyCenter=Math.abs((hb.top+hb.bottom)/2-(lb.top+lb.bottom)/2)
      if(dxCenter>2||dyCenter>2||afterLbl.size!==32)throw Error('embedded label did not stay centered on resize: dx='+dxCenter+' dy='+dyCenter+' size='+afterLbl.size)
      // Change font size on grouped node+label via selBar -> label re-centers inside host shape.
      if(p2.selFontSize.hidden)throw Error('selFontSize hidden for grouped node+label')
      p2.selFontSize.value='40';p2.selFontSize.onchange()
      const resizedLbl=p2.selection().find(l=>l.text),rlb=bounds([resizedLbl])
      if(resizedLbl.size!==40||Math.abs((hb.left+hb.right)/2-(rlb.left+rlb.right)/2)>2)throw Error('selFontSize did not re-center embedded label')
      // 7. v0.31.0: Z-order layer controls (front/back/up/down + connector link preservation + undo), interactive Minimap, and HD PNG/SVG export.
      const b3=new Board(view.board.plugin,uid())
      b3.ready=true;b3.sync=()=>{}
      const host3=document.body.createDiv()
      host3.style.cssText='width:960px'
      const p3=new Panel(host3,b3)
      p3.load();p3.edit.click()
      const l1={id:uid(),color:colors[0],fill:'#fee2e2',width:4,points:geometry('rect',[120,120],[280,220])}
      const l2={id:uid(),color:colors[1],fill:'#dbeafe',width:4,points:geometry('rect',[180,160],[340,260])}
      const l3={id:uid(),color:colors[2],fill:'#d1fae5',width:4,points:geometry('rect',[240,200],[400,300])}
      const link12={id:uid(),color:colors[0],width:4,points:geometry('arrow',[280,170],[180,210]),link:l1.id+'1:'+l2.id+'3'}
      b3.edit({remove:[],add:[l1,l2,l3,link12]})
      p3.selected=new Set([l1.id]);p3.draw()
      if(p3.selFront.hidden||p3.selBack.hidden)throw Error('selBar layer buttons hidden')
      p3.selFront.click()
      const frontId=p3.selection()[0].id
      if(b3.lines.at(-1).id!==frontId)throw Error('bring to front failed')
      if(!b3.lines.find(l=>l.link)?.link.startsWith(frontId+'1:'))throw Error('connector lost link after bring to front')
      p3.canvas.focus()
      p3.canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'[',bubbles:true,cancelable:true}))
      if(b3.lines.findIndex(l=>l.id===p3.selection()[0].id)!==b3.lines.length-2)throw Error('layer down [ shortcut failed')
      p3.selBack.click()
      const backId=p3.selection()[0].id
      if(b3.lines[0].id!==backId||!b3.lines.find(l=>l.link)?.link.startsWith(backId+'1:'))throw Error('send to back failed')
      p3.history(false)
      if(b3.lines[0].id===backId)throw Error('undo reorder failed')
      // Minimap visibility, toggle, and click-to-pan navigation.
      p3.draw()
      if(p3.minimap.hidden||!p3.minimapGeom)throw Error('minimap not rendered on desktop fullscreen')
      p3.minimapBtn.click()
      if(!p3.minimap.hidden)throw Error('minimap toggle off failed')
      p3.minimapBtn.click()
      if(p3.minimap.hidden)throw Error('minimap toggle on failed')
      p3.zoomTo(2,{x:600,y:320},{x:600,y:320})
      const beforePanX=p3.x
      const mr=p3.minimap.getBoundingClientRect()
      p3.minimap.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,pointerType:'mouse',button:0,buttons:1,clientX:mr.left+12,clientY:mr.top+12,bubbles:true,cancelable:true}))
      p3.minimap.dispatchEvent(new PointerEvent('pointerup',{pointerId:9,pointerType:'mouse',button:0,buttons:0,clientX:mr.left+12,clientY:mr.top+12,bubbles:true,cancelable:true}))
      if(p3.x===beforePanX)throw Error('minimap click-to-pan failed')
      // HD PNG export canvas (light, dark, transparent) and export dialog.
      const expLight=p3.renderExportCanvas({bg:'light',scale:2})
      const expDark=p3.renderExportCanvas({bg:'dark',scale:2,paper:true})
      const expTrans=p3.renderExportCanvas({bg:'transparent',scale:1})
      const pxL=expLight.canvas.getContext('2d').getImageData(1,1,1,1).data
      const pxD=expDark.canvas.getContext('2d').getImageData(1,1,1,1).data
      const pxT=expTrans.canvas.getContext('2d').getImageData(1,1,1,1).data
      if(pxL[0]!==255||pxL[3]!==255||pxD[0]!==30||pxD[1]!==35||pxT[3]!==0)throw Error('export bg pixels mismatch')
      p3.exportBtn.click()
      if(!p3.exportDialog?.open||!p3.exportDialog.querySelector('.ii-export-meta').textContent.includes('px'))throw Error('export dialog did not open')
      const bgSel=p3.exportDialog.querySelector('select')
      bgSel.value='transparent';bgSel.onchange()
      if(!p3.exportDialog.querySelector('.ii-export-preview').classList.contains('ii-checker'))throw Error('transparent export preview checker missing')
      p3.exportDialog.close()
      p3.done.click();p3.unload();host3.remove()
      // 8. Done exits desktop fullscreen and restores panel to host2 cleanly.
      p2.done.click()
      if(p2.fullscreenDialog||p2.editing||p2.root.parentElement!==host2)throw Error('desktop fullscreen exit did not restore inline board')
      p2.unload();host2.remove()
      setInput(view.board.plugin,profileKey,prevMode)
    })
    console.log('PASS Phase 3 + v0.29–0.31 fullscreen, CS snapping, dark canvas, fills/rx, labels, Z-order, minimap and HD export')
    await page.setViewportSize({width:360,height:780})
    assert.ok(await page.evaluate(()=>view.root.scrollWidth<=view.root.clientWidth&&view.done.getBoundingClientRect().right<=view.root.getBoundingClientRect().right))
    await click('画笔')
    assert.ok(await page.evaluate(()=>view.widthButtons.every(btn=>btn.offsetWidth>=44&&btn.getBoundingClientRect().right<=view.root.getBoundingClientRect().right+1)))
    for(const width of [320,390,768]){
      await page.setViewportSize({width,height:900})
      const fits=()=>page.evaluate(()=>[...view.row.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>{
        const r=b.getBoundingClientRect(),root=view.root.getBoundingClientRect()
        return r.left>=root.left&&r.right<=root.right&&r.width>=44&&r.height>=44
      }))
      assert.ok(await fits(),'primary tools '+width)
      await click('更多工具')
      assert.ok(await fits()&&await page.evaluate(()=>!view.extra.contains(view.tools.get('cut'))&&view.tools.get('pan').offsetWidth>0),'extra tools '+width)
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
    await click('整笔擦除')
    await click('局部')
    await click('大橡皮')
    assert.ok(await page.evaluate(()=>view.board.plugin.eraserRadius===24&&localInput(view.board.plugin,eraserKey)==='24'))
    await click('中橡皮')
    await click('整笔')
    await click('荧光笔')
    await click('细笔')
    await click('画笔')
    await pen(120,185)
    assert.ok(await page.evaluate(()=>view.board.lines[0].width===8&&view.prefs.markerWidth===2))
    await click('整笔擦除')
    await pen(120,185)
    assert.ok(await page.evaluate(()=>view.prefs.mode==='erase'&&!view.board.lines.length))
    await click('画笔')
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
      const rect=await page.locator('canvas:not(.ii-live):not(.ii-minimap)').last().boundingBox()
      const {vw,vh}=await page.evaluate(()=>({vw:view.viewW||1200,vh:view.viewH||640}))
      const at=(x,y)=>[rect.x+x*rect.width/vw,rect.y+y*rect.height/vh]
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
    assert.ok(await page.evaluate(()=>!!view.fullscreenDialog?.open))
    await drag(90,490,240,520)
    await click('完成编辑')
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
    // Switching layouts resizes the canvas asynchronously. Wait for its world transform.
    const settledCanvas=()=>page.waitForFunction(()=>{
      const r=view.canvas.getBoundingClientRect()
      return Math.abs(view.viewH-r.height*view.viewW/r.width)<=1
    })
    await settledCanvas()
    const tapPoint=async ([x,y])=>{
      const r=await page.locator('canvas:not(.ii-live):not(.ii-minimap)').last().boundingBox()
      const {vw,vh}=await page.evaluate(()=>({vw:view.viewW||1200,vh:view.viewH||640}))
      return {x:r.x+r.width*x/vw,y:r.y+r.height*y/vh,id:7}
    }
    const tapMid=await tapPoint((await info()).mid)
    await page.touchscreen.tap(tapMid.x,tapMid.y)
    assert.ok(await page.evaluate(()=>view.selectedRoute()?.mid))
    for(const [type,point] of [['touchStart',(await info()).mid],['touchMove',[410,158]],['touchEnd',null]]){
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[await tapPoint(point)]:[]})
    }
    assert.ok(Math.abs((await info()).mid[1]-158)<4)
    await page.evaluate(()=>setInput(view.board.plugin,profileKey,'desktop'))
    await settledCanvas()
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
    const nodePt=await page.evaluate(()=>{
      const r=view.canvas.getBoundingClientRect(),b=bounds([view.board.lines.find(l=>l.text==='data')])
      return {x:r.left+((b.left+b.right)/2-view.x)*view.zoom*r.width/view.viewW,y:r.top+((b.top+b.bottom)/2-view.y)*view.zoom*r.height/view.viewH}
    })
    await page.mouse.click(nodePt.x,nodePt.y)
    assert.equal(await page.evaluate(()=>view.selection().length),4)
    await page.mouse.dblclick(nodePt.x,nodePt.y)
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
    const center=await page.evaluate(()=>{
      view.resizeCanvas()
      const r=view.canvas.getBoundingClientRect()
      return {x:r.left+(320-view.x)*view.zoom*r.width/view.viewW,y:r.top+(260-view.y)*view.zoom*r.height/view.viewH}
    })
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
    assert.ok(await page.evaluate(()=>view.zoom>2&&view.world(view.viewW/2,view.viewH/2).every((v,i)=>Math.abs(v-[320,260][i])<2)))
    await page.evaluate(()=>view.zoomTo(1,{x:view.viewW/2,y:view.viewH/2},{x:320,y:260}))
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
      const pt=await page.evaluate(([x,y])=>{
        const r=view.canvas.getBoundingClientRect()
        return {x:r.left+(x-view.x)*view.zoom*r.width/view.viewW,y:r.top+(y-view.y)*view.zoom*r.height/view.viewH}
      },[x,y])
      await page.touchscreen.tap(pt.x,pt.y)
    }
    await tapAt(100,100)
    const label='树节点 <A> & "B"\n第 2 行 🌿'
    await page.locator('dialog.ii-text textarea').fill(label)
    await page.locator('dialog.ii-text select').first().selectOption('40')
    await click('保存文字')
    assert.equal((await lines())[0].text,label)
    assert.equal((await lines())[0].size,40)
    assert.ok(await page.evaluate(()=>file.data.includes('&lt;A&gt; &amp;')&&!file.data.includes('<A>')))
    await page.evaluate(()=>{view.onunload();mount()})
    await click('编辑画板')
    await click('文本框')
    await tapAt(120,120)
    assert.equal(await page.locator('dialog.ii-text textarea').inputValue(),label)
    await page.locator('dialog.ii-text textarea').fill('更新')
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
    assert.ok(await page.evaluate(()=>view.zoom<1&&view.canvas.width>=2400&&view.canvas.width<=3600&&view.canvas.height<=3600&&view.canvas.width*view.canvas.height<=8000000))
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
    assert.ok(await page.evaluate(()=>!view.shapePage&&['select','erase'].includes(view.prefs.mode)))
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
    await page.evaluate(()=>viewer.edit.click())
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
      // A retired preference must use a LAN QR even without Node in the browser fixture.
      reader.app.saveLocalStorage(pairingPreference,'vault')
      const original={lanTarget,listenLan,lanRequest}
      let box
      lanTarget=()=> '192.168.1.2:50123'
      listenLan=()=>box={request:'',reply:'',close(){box=null}}
      lanRequest=async(link,body)=>{
        if(!box)throw Error('waiting for listener')
        if(body)box.request=body
        return box.reply
      }
      window.restorePairing=()=>{lanTarget=original.lanTarget;listenLan=original.listenLan;lanRequest=original.lanRequest}
      deviceDialog(reader)
      const canvas=reader.qr.querySelector('canvas')
      const {width,height}=canvas
      const code=jsQR(canvas.getContext('2d').getImageData(0,0,width,height).data,width,height)
      const url=new URL(code.data)
      if(url.hostname!=='sketchleaf-lan'||!validLan(url.searchParams.get('lan')))throw Error('QR')
      window.invite=url.searchParams.get('key')
      deviceDialog(writer,Object.fromEntries(url.searchParams))
      writer.qr.querySelector('.mod-cta').click()
    })
    await page.waitForFunction(()=>writer.link?.status.includes('等待局域网应答'))
    await page.evaluate(()=>{
      if(!reader.link.status.includes('等待 iPad')||reader.link.deadline-reader.link.started>180000)throw Error('waiting status')
      for(const p of [writer,reader])Array.from(p.qr.querySelectorAll('button')).find(b=>b.textContent==='收起并继续配对').click()
    })
    await page.waitForFunction(()=>!writer.qr&&!reader.qr)
    await page.waitForFunction(()=>reader.session?.paired&&writer.session?.paired,null,{timeout:18000})
    await page.evaluate(async()=>{
      const retry=new DeviceLink(reader,reader.device)
      if(!retry.status.includes('正在重连')||retry.status.includes('扫码'))throw Error('reconnect wording')
      retry.close()
      if(writer.device.key!==reader.device.key||writer.device.key===invite||localDevice(reader).sender!==false)throw Error('key rotation')
      if(mail.size)throw Error('Unexpected signaling files')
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
    await page.evaluate(()=>{viewer.history(false);viewer.board.submit()})
    await converged(3)
    assert.ok(await page.evaluate(()=>view.board.lines.some(l=>l.id===right.id)&&!view.board.lines.some(l=>l.id===left.id)))
    await page.evaluate(()=>{viewer.history(true);viewer.board.submit()})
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
    await page.evaluate(()=>{viewer.history(false);viewer.board.submit()})
    await converged(2)
    console.log('PASS simultaneous strokes and erasers, independent undo/redo, stale SVG and failed save retry')
    await page.evaluate(async()=>{
      const pad=writer.session.pad,b=pad.board
      writer.inputTablet=true
      pad.draw()
      pad.tools.get('pen').click()
      const c=pad.canvas,r=c.getBoundingClientRect()
      const send=(type,x)=>c.dispatchEvent(new PointerEvent(type,{pointerId:89,pointerType:'pen',
        button:0,buttons:type==='pointerup'?0:1,pressure:.4,clientX:r.left+x,clientY:r.top+50,bubbles:true,cancelable:true}))
      const process=b.vault.process
      let writes=0
      b.vault.process=async(...args)=>{writes++;return process(...args)}
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
      window.wordIds=[]
      try{
        for(let i=0;i<10;i++){
          send('pointerdown',60+i*8)
          if(!pad.active)throw Error('blocked next letter '+i)
          wordIds.push(pad.active.line.id)
          send('pointermove',62+i*8)
          await wait(25)
          send('pointerup',65+i*8)
          await wait(75)
        }
        if(writes||viewer.board.lines.length!==2||b.localDraft.add.length!==10||b.pending.length)throw Error('word sync '+[writes,viewer.board.lines.length,b.pending.length])
        send('pointerdown',150)
        await wait(650)
        if(writes||!pad.active)throw Error('write interrupted pen')
        wordIds.push(pad.active.line.id)
        send('pointerup',160)
        await wait(800)
        if(writes||viewer.board.lines.length!==2||!writer.app.loadLocalStorage(b.draftKey))throw Error('draft leaked')
        pad.done.click()
        await wait(100)
        if(writes!==1)throw Error('unexpected writes '+writes)
      }finally{b.vault.process=process}
    })
    await converged(13)
    await page.waitForFunction(()=>!writer.companion&&!reader.session.follow)
    await page.evaluate(()=>{writer.inputTablet=false;writer.session.accompany()})
    await page.waitForFunction(()=>reader.session.follow)
    await page.evaluate(()=>reader.session.request(viewer.board))
    await page.waitForFunction(()=>writer.session.pad?.editing)
    await page.evaluate(()=>view.board.change({remove:view.board.lines.filter(l=>wordIds.includes(l.id)),add:[]}))
    await converged(2)
    console.log('PASS paired tablet strokes stay local until Done')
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
    await page.evaluate(()=>{
      if(viewer.board.outbox.length||viewer.board.lines.length!==38||view.board.lines.length!==6)throw Error('draft sent before Done')
      finishHeld()
      viewer.done.click()
    })
    await page.waitForFunction(()=>view.board.lines.length===43&&viewer.board.outbox.length===1&&patches.length>0)
    await page.evaluate(()=>{
      if(viewer.board.lines.length!==38||!patches.length)throw Error('unsubmitted writer strokes leaked '+JSON.stringify([viewer.board.lines.length,patches]))
      writer.session.pad.board.submit()
      resumeWrites()
    })
    await converged(43)
    await page.evaluate(()=>{
      if(!inkIds.every(id=>view.board.lines.some(l=>l.id===id)))throw Error('missing stroke after save')
      viewer.history(false);viewer.board.submit()
    })
    await converged(42)
    await page.evaluate(()=>view.board.change({remove:view.board.lines.filter(l=>inkIds.includes(l.id)),add:[]}))
    await converged(2)
    console.log('PASS 41 isolated paired pen strokes, held SVG write, Done and undo')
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
      viewer.history(false);viewer.board.submit()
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
    await page.waitForFunction(()=>[newMac,newPad].every(v=>!v.board.outbox.length&&reader.boards.get(v.board.path)?.mirror?.lines?.length===1&&decode(vault.getAbstractFileByPath(v.board.path).data).length===1))
    await page.evaluate(()=>{
      if(connected!==reader.session||viewer.board.lines.length!==2)throw Error('new board isolation')
      newMac.pasteObjects({lines:diagram('tree',newMac.ctx),index:0})
      if(newMac.board.outbox.length||writer.boards.get(newMac.board.path).lines.length!==1)throw Error('template sent before Done')
      newMac.done.click()
    })
    await page.waitForFunction(()=>newMac.board.lines.length===21&&!newMac.board.outbox.length&&writer.boards.get(newMac.board.path).lines.length===21)
    await page.evaluate(()=>{
      const nodes=decode(vault.getAbstractFileByPath(newMac.board.path).data)
      if(units(nodes.filter(l=>l.text||ports(l).length)).length!==7)throw Error('grouped template sync')
      newMac.onunload();newPad.onunload()
    })
    console.log('PASS new boards inserted on either peer before file sync, same connection')
    await page.evaluate(()=>{
      if(!reader.session?.peerInfo?.decimal||!writer.session?.peerInfo?.decimal)throw Error('missing peer capability negotiation')
      if(reader.statusBarEl?.dataset.conn!=='connected'||!viewer.info.classList.contains('ii-connected'))throw Error('missing connected status UI')
      // Verify legacy peer compatibility: quantize 1-decimal strokes when peer lacks decimal support.
      const dec=[{id:uid(),color:colors[0],width:4,points:[[10.4,20.6],[30.5,40.2]]}]
      const q=quantizeLines(dec)
      if(!q[0].points.every(pt=>pt.every(Number.isInteger))||q[0].points[0].join()!=='10,21')throw Error('legacy wire quantization')
    })
    // One-sided disconnect must cleanly disconnect BOTH peers without leaving the other in a reconnect loop.
    await page.evaluate(async()=>{await writer.update({live:false})})
    await page.waitForFunction(()=>!reader.session&&!writer.session)
    await page.evaluate(()=>{
      if(!reader.offline||reader.link||reader.statusBarEl?.dataset.conn!=='offline')throw Error('peer did not stop cleanly on one-sided disconnect')
    })
    await page.evaluate(async()=>{
      await writer.update({live:true})
      connectDevice(reader,localDevice(reader))
    })
    await page.waitForFunction(()=>writer.session?.paired&&reader.session?.paired&&viewer.board.mirror?.lines?.length===2,null,{timeout:25000})
    console.log('PASS parallel boards, connected status UI, legacy wire compatibility and one-sided disconnect')
    await page.evaluate(()=>disconnect(reader,true))
    await page.waitForFunction(()=>!writer.session&&!reader.session&&!localDevice(writer))
    await page.evaluate(()=>{
      restorePairing()
      if(localDevice(reader)||localDevice(writer)||!reader.statusBarEl?.hidden)throw Error('two-way forget failed')
    })
    console.log('PASS QR decode, LAN fallback from retired preference, device persistence, companion, deferred switch, automatic reconnect, two-way forget')
    if(process.env.SKETCHLEAF_TEST_LAN==='1')await require('./test-lan.cjs')(page)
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
      reader.app.saveLocalStorage(pairingPreference,'worker')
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
      const b=viewer.board
      if(!b.canQueueInk)throw Error('paired replay queue unavailable')
      b.change({remove:[],add:[stroke()]},true,true)
      if(b.outbox.length!==6)throw Error('missing offline ink')
    })
    await page.waitForFunction(()=>writer.session?.paired&&reader.session?.paired&&viewer.board.mirror,null,{timeout:25000})
    await converged(8).catch(async e=>{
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
