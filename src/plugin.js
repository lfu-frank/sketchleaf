async function mirrorTest(plugin){
  const {t}=settingsLocale(plugin)
  const endpoint=()=>({app:plugin.app,boards:new Map()})
  const writer=endpoint(),viewer=endpoint()
  function board(device,id){
    const b=new Board(device,id)
    device.boards.set(b.path,b)
    b.ready=true
    b.views.add({draw(){}})
    return b
  }
  const first=uid(),second=uid()
  const a=board(writer,first),b=board(viewer,first)
  board(writer,second)
  const d=board(viewer,second)
  a.lines=[{id:uid(),color:colors[0],points:[[20,20],[90,80]],width:4}]
  const tx=new Mirror(a,true),rx=new Mirror(b,false)
  let timer
  try{
    await rx.remote(await tx.local())
    await tx.remote(await rx.local())
    await new Promise((resolve,reject)=>{
      timer=window.setTimeout(()=>reject(Error(t('本机双端连接超时'))),10000)
      a.sync=()=>{a.pending=[];a.render()}
      const check=()=>{
        if(rx.closed||!b.mirror?.lines||!d.mirror?.lines)return
        if(!b.outbox.length&&b.lines.length===1)
          b.change({remove:[],add:[{id:uid(),color:colors[0],points:[[4,4],[8,8]],width:4}]})
        if(!b.outbox.length&&a.lines.length===2&&b.lines.length===2&&!d.lines.length)resolve()
      }
      b.views.add({draw:check})
      d.views.add({draw:check})
    })
  }finally{window.clearTimeout(timer);tx.stop();rx.stop()}
}
async function diagnose(plugin){
  const {t,tr,chinese}=settingsLocale(plugin)
  const el=currentDoc().body.createDiv({cls:'ii-diagnostic'})
  const board=new Board(Object.assign(Object.create(plugin),{options:{...defaults,live:plugin.options.live}}),uid())
  board.diagnostic=true
  board.sync=()=>{}
  board.ready=true
  const panel=new Panel(el,board)
  const check=(value,name)=>{if(!value)throw Error(name)}
  try{
    panel.load()
    const draw=(mode,points)=>{
      panel.prefs.mode=mode
      const rect=panel.canvas.getBoundingClientRect()
      check(rect.width>0,t('画布尺寸'))
      const event=(type,[x,y,pressure=.5])=>new PointerEvent(type,{pointerId:42,pointerType:'pen',clientX:rect.left+x*rect.width/1200,clientY:rect.top+y*rect.height/panel.height,pressure})
      panel.canvas.setPointerCapture=()=>{}
      panel.canvas.onpointerdown(event('pointerdown',points[0]))
      for(const p of points.slice(1))panel.canvas.onpointermove(event('pointermove',p))
      panel.canvas.onpointerup(event('pointerup',points.at(-1)))
    }
    check(panel.bar.hidden&&panel.row.hidden&&!panel.launcher.hidden,t('默认收起'))
    draw('pen',[[10,10],[30,30]])
    check(!board.lines.length,t('阅读防误触'))
    panel.edit.click()
    check(panel.prefs.mode==='select',tr('默认工具','Default tool'))
    check(!panel.bar.hidden&&panel.launcher.hidden,t('展开菜单'))
    check(panel.row.previousElementSibling===panel.viewport&&panel.row.contains(panel.palette)&&
      panel.row.contains(panel.inkGroup)===panel.tablet&&panel.bar.contains(panel.shapeGroup)!==panel.tablet,
      tr('工具栏位置','Toolbar placement'))
    if(panel.tablet){
      panel.tools.get('pen').click()
      panel.widthButtons[2].click()
      check(panel.prefs.width===8&&panel.widthButtons[2].offsetWidth>=44,tr('笔粗直选','Quick width'))
      panel.widthButtons[1].click()
      check(panel.historyGroup.parentElement===panel.bar&&panel.back.offsetWidth>=44&&panel.helpBtn.hidden,tr('平板布局','Tablet layout'))
    }else{
      for(const key of ['r','p']){
        panel.canvas.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
        check(panel.prefs.mode===(key==='r'?'rect':'pen'),tr('电脑快捷键','Desktop shortcuts'))
      }
    }
    for(let i=0;i<8;i++){
      panel.paperBtn.click()
      const pixels=panel.ctx.getImageData(0,0,100,100).data
      check(panel.paper===(i+1)%4&&pixels.some(v=>v!==0)===(panel.paper!==3),chinese?'纸张循环':'Paper cycle')
    }
    panel.shapeTab.click()
    check(!panel.shapeGroup.hidden&&!panel.inkGroup.hidden,t('图形分组'))
    panel.tools.get('rect').click()
    panel.tools.get('erase').click()
    check(panel.prefs.mode==='erase'&&panel.tools.get('erase').offsetWidth>0,t('整笔擦除'))
    panel.tools.get('erase').click()
    check(panel.prefs.mode==='rect',t('矩形'))
    panel.inkTab.click()
    draw('pen',[[100,100,.2],[300,110,.5],[500,100,.9]])
    const [l]=decode(encode(board.lines))
    check(l.widths[0]<l.widths.at(-1)&&l.points[1][1]<110,t('压感与平滑'))
    draw('cut',[[300,80],[300,150]])
    check(board.lines.length===2,t('局部擦除'))
    panel.history(false)
    check(board.lines.length===1,t('撤销'))
    panel.done.click()
    check(panel.bar.hidden&&board.lines.length===1,t('完成编辑'))
    panel.edit.click()
    let result=(panel.tablet?tr('平板布局','Tablet layout'):tr('电脑快捷键','Desktop shortcuts'))+' · '+t('收起、编辑、完成、压感、平滑、局部擦除')
    draw('lasso',[[50,30],[550,30],[550,190],[50,190],[50,30]])
    check(panel.selection().length===1,t('套索'))
    panel.zoomTo(1,{x:0,y:0},{x:1350,y:0})
    draw('text',[[200,300]])
    panel.textDialog.querySelector('textarea').value='图 A & B'
    panel.textDialog.querySelector('.mod-cta').click()
    const label=decode(encode(board.lines)).at(-1)
    check(label.text==='图 A & B'&&label.points[0][0]<0,t('文字与自由画布'))
    panel.history(false)
    panel.fitBtn.click()
    check(panel.zoom>2&&Math.abs(panel.world(600,320)[0]-300)<2,t('适应全部'))
    Object.assign(panel,{zoom:1,x:0,y:0})
    panel.zoomBtn.click()
    check(panel.zoom===2&&panel.canvas.width===2400,t('缩放'))
    Object.assign(panel,{zoom:1,x:0,y:0})
    panel.paint()
    result+=' · '+(chinese?'适应全部、纸张循环':'Fit all and paper cycle')
    result+=' · '+t('文字与自由画布')
    draw('auto',[[100,300],[225,304],[300,302],[301,400],[100,399],[102,302]])
    const node=board.lines.at(-1)
    check(ports(node).length===4,t('手绘矩形'))
    draw('auto',geometry('oval',[600,300],[800,400]))
    check(board.lines.at(-1).points.length===81,t('手绘椭圆'))
    draw('connect',[[306,355],[598,349]])
    const arrow=decode(encode(board.lines)).at(-1)
    check(arrow.link.startsWith(node.id)&&arrow.points[1][0]===600,t('端点吸附'))
    panel.selected=new Set([node.id])
    panel.transform(20,30)
    check(board.lines.at(-1).points[0][0]===arrow.points[0][0]+20,t('连接跟随'))
    result+=t('、识别、连接跟随')
    panel.tools.get('curve').click()
    panel.prefs.heads='both'
    draw('curve',[[40,500],[480,500]])
    const curve=decode(encode(board.lines)).at(-1)
    check(curve.points.length===55&&curve.points[27][1]<500,tr('双向曲线','Double arrow curve'))
    panel.tools.get('select').click()
    panel.selected=new Set([curve.id])
    panel.draw()
    draw('select',[[260,390],[260,310]])
    check(routeInfo(decode(encode(board.lines)).at(-1))?.mid?.[1]===310,tr('曲线控制点','Curve handle'))
    panel.lineOption('route','step')
    check(routeInfo(board.lines.at(-1))?.route==='step',tr('折线编辑','Edit route'))
    panel.history(false)
    panel.history(false)
    panel.history(false)
    result+=tr('、双向曲线与控制点',' · Curved arrows and handles')
    panel.prefs.dash=1
    draw('rect',[[900,440],[1100,580]])
    check(decode(encode(board.lines)).at(-1).dash===1,tr('虚线','Dash'))
    draw('select',[[1000,510],[1000,510]])
    check(panel.selection()[0]===board.lines.at(-1)&&!panel.remove.disabled,tr('点选','Select'))
    const count=board.lines.length
    panel.copy.click()
    check(board.lines.length===count+1,tr('复制','Copy'))
    panel.remove.click()
    check(board.lines.length===count,tr('删除','Delete'))
    panel.selected=new Set(board.lines.slice(-2).map(l=>l.id))
    panel.arrange('group')
    check(units(decode(encode(panel.selection()))).length===1,tr('组合','Group'))
    panel.arrange('ungroup')
    check(units(panel.selection()).length===2,tr('解组','Ungroup'))
    result+=tr('、组合与排版',' · Groups and layout')
    for(const type of ['list','tree','flow']){
      const sample=decode(encode(diagram(type,panel.ctx)))
      check(sample.filter(l=>l.link).length===(type==='tree'?6:2),tr('图形模板','Templates'))
    }
    result+=tr('、图形模板',' · Templates')
    panel.tools.get('pen').click()
    panel.prefs.width=8
    panel.choosePen('save')
    panel.prefs.width=2
    panel.choosePen('use0')
    check(panel.prefs.width===8,tr('常用笔','Pens'))
    panel.tools.get('cut').click()
    panel.radiusButtons[2].click()
    check(board.plugin.eraserRadius===24&&!panel.radii.hidden,tr('橡皮大小','Eraser size'))
    result+=tr('、常用笔与橡皮大小',' · Pens and eraser size')
    result+=tr('、点选、复制、删除、线型',' · Select, duplicate, delete, dash')
    if(plugin.options.live&&typeof RTCPeerConnection!=='undefined'){
      const key=randomSecret()
      const testDevice={app:{},boards:new Map()}
      const writer=new DeviceLink(testDevice,{key,sender:true}),viewer=new DeviceLink(testDevice,{key,sender:false})
      await Promise.all([writer.init(),viewer.init()])
      const probe=uid()
      const message=await viewer.open(await writer.seal({probe}))
      check(message?.probe===probe,tr('设备配对加密','Pairing encryption'))
      const qr=el.createEl('canvas')
      drawQR(qr,'obsidian://sketchleaf-lan?key='+key+'&until='+(Date.now()+180000)+'&lan=192.168.1.2%3A50123')
      check(qr.width>100&&qr.width===qr.height,tr('二维码','QR'))
      result+=tr('、二维码与加密配对',' · QR and encryption')
      await mirrorTest(plugin)
      result+=t('、WebRTC 双端收发')+(chinese?'与多画板并行':' and simultaneous boards')
    }
    new Notice('Sketchleaf '+plugin.manifest.version+t(' 自检通过 · ')+result,12000)
    return result
  }catch(e){new Notice(t('Sketchleaf 自检失败 · ')+e.message,15000);console.error(e)}
  finally{panel.unload();el.remove()}
}
const defaults=Object.freeze({paper:0,ink:0,width:4,pressure:true,straighten:true,autoResume:false,openNew:true,live:true})
function readOptions(raw){
  const data={...defaults}
  for(const k of Object.keys(defaults)){
    const value=raw?.[k]
    if(typeof defaults[k]==='boolean' ? typeof value==='boolean' : (k==='width'?[2,4,8]:[0,1,2,3]).includes(value))data[k]=value
  }
  return data
}
class SketchleafSettings extends PluginSettingTab {
  constructor(plugin){super(plugin.app,plugin);this.plugin=plugin}
  hide(){this.plugin.refreshSession=null}
  refreshControls(){
    if(typeof this.update==='function')this.update()
    else this.display()
  }
  // Both the legacy tab and the searchable settings renderer use the same rows.
  display(){
    const el=this.containerEl
    el.empty()
    for(const group of this.getSettingDefinitions()){
      new Setting(el).setName(group.heading).setHeading()
      for(const row of group.items)row.render(new Setting(el).setName(row.name).setDesc(row.desc||''))
    }
  }
  getSettingDefinitions(){
    const p=this.plugin,{tr:label,t,value:language}=settingsLocale(p),groups=[]
    const heading=(cn,en)=>groups.push({type:'group',heading:label(cn,en),items:[]})
    const item=(cn,en,desc,help)=>{
      const row={name:label(cn,en),desc:label(desc,help)}
      groups.at(-1).items.push(row)
      return {
        addToggle:fn=>{row.render=setting=>{setting.addToggle(fn)}},
        addDropdown:fn=>{row.render=setting=>{setting.addDropdown(fn)}}
      }
    }
    const toggle=(key,...args)=>item(...args).addToggle(c=>c.setValue(p.options[key]).onChange(value=>p.update({[key]:value})))
    const pick=(key,choices,...args)=>item(...args).addDropdown(c=>{
      for(const [value,title] of Object.entries(choices))c.addOption(value,title)
      c.setValue(String(p.options[key])).onChange(value=>p.update({[key]:Number(value)}))
    })
    heading('本机操作','Input on this device')
    item('设置语言','Settings language','仅影响本机的设置、配对和自检，不改变画板工具栏语言。','Applies to settings, pairing and diagnostics on this device. Board tools follow Obsidian.').addDropdown(c=>{
      c.addOption('auto',label('跟随 Obsidian','Follow Obsidian')).addOption('zh','简体中文').addOption('en','English')
      c.setValue(language).onChange(value=>{
        try{p.app.saveLocalStorage(settingsLanguageKey,value)}
        catch{new Notice(label('设置语言未保存','Could not save settings language'))}
        this.refreshControls()
      })
    })
    item('操作模式','Input mode','仅保存在本机。电脑支持快捷键和鼠标中键，平板用笔绘图，单指平移，双指缩放。','Local only. Desktop adds shortcuts and middle drag. Draw with a pen on tablets. Drag with one finger and pinch to zoom.').addDropdown(c=>{
      c.addOption('auto',label('自动识别','Automatic')).addOption('desktop',label('电脑 · 鼠标和键盘','Desktop · Mouse and keyboard')).addOption('tablet',label('平板 · 手指和笔','Tablet · Touch and pen'))
      c.setValue(profileName(p)).onChange(mode=>{setInput(p,profileKey,mode);this.refreshControls()})
    })
    item('画布外观','Canvas appearance','仅保存在本机。深色画布仅调整屏幕显示，保存的 SVG 文件仍保持浅色纸张配色，便于导出和打印。','Local only. Dark canvas adapts on-screen colors while keeping saved SVG files light-paper friendly.').addDropdown(c=>{
      c.addOption('auto',label('跟随 Obsidian 主题','Follow Obsidian theme')).addOption('light',label('浅色纸张','Light paper')).addOption('dark',label('深色画布','Dark canvas'))
      c.setValue(canvasThemeName(p)).onChange(mode=>setInput(p,canvasThemeKey,mode))
    })
    if(p.inputTablet){
      item('平板工具栏位置','Tablet dock position','仅保存在本机。右手持笔推荐放在左侧，便于左手拇指切换工具并防止手掌误触底部。','Local only. Left dock is ideal for right-handed Apple Pencil use and keeps the bottom edge clear for your palm.').addDropdown(c=>{
        c.addOption('bottom',label('底部居中','Bottom')).addOption('left',label('左侧悬浮（右手持笔推荐）','Left side (right-handed)')).addOption('right',label('右侧悬浮（左手持笔推荐）','Right side (left-handed)'))
        c.setValue(padDockPos(p)).onChange(pos=>setInput(p,dockPosKey,pos))
      })
      item('加强防误触','Enhanced palm rejection','画笔和荧光笔模式下，画布只接受笔输入。切换到手掌工具可用手指平移和缩放。仅保存在本机。','Ignore finger gestures on the canvas with the pen or highlighter selected. Switch to the hand tool to pan and pinch. Local to this device.').addToggle(c=>{
        c.setValue(localInput(p,palmKey)==='yes').onChange(on=>setInput(p,palmKey,on?'yes':'no'))
      })
    }
    heading('画板默认值','Board defaults')
    pick('paper',paperNames.map(t),'纸张','Paper','单独换过纸张的画板会保留原来的选择。','Boards with a local paper override keep it.')
    pick('ink',penNames.map(t),'画笔颜色','Pen color','重新打开画板后生效。','Applies when you reopen a board.')
    pick('width',{2:t('细'),4:t('中'),8:t('粗')},'笔画粗细','Stroke width','只影响之后绘制的笔迹。','Applies to new strokes after reopening a board.')
    toggle('openNew','插入后直接编辑','Edit new boards immediately','关闭后需点击画板右下角的编辑按钮。','Turn off to start in viewing mode.')
    heading('书写','Drawing')
    toggle('pressure','触控笔压感','Pen pressure','根据笔压调整线宽，需设备支持。','Vary the width of new pen strokes on supported devices.')
    if(p.inputTablet)toggle('autoResume','擦完自动返回','Resume after erasing','触控笔擦除后回到上一个工具。','Return to the previous tool after a successful pen erase.')
    toggle('straighten','停笔拉直','Hold to straighten','直线附近停笔约半秒后自动拉直。','Pause at the end of a nearly straight stroke for half a second.')
    heading('跨设备','Devices')
    toggle('live','双向实时编辑','Live editing','点完成后发送本机草稿，由扫码设备保存。关闭保留配对。','Tap Done to send local edits. The scanning device saves. Turning this off keeps the pairing.')
    groups.at(-1).items.push({
      name:label('配对与维护','Pairing and maintenance'),
      aliases:['Cloudflare','QR','WebRTC','Diagnostics','Reset','自检','重置','配对','自动重连'],
      render:setting=>{
        setting.settingEl.classList.add('ii-settings-host')
        // Obsidian can reuse the row when update() refreshes the search index.
        setting.settingEl.querySelector(':scope > .ii-device-settings')?.remove()
        const el=setting.settingEl.createDiv({cls:'ii-device-settings'})
        this.renderDevices(el)
        const refresh=p.refreshSession
        return ()=>{
          el.remove()
          if(p.refreshSession===refresh)p.refreshSession=null
        }
      }
    })
    return groups
  }
  renderDevices(el){
    const p=this.plugin,{tr:label}=settingsLocale(p)
    const item=(cn,en,desc,help)=>new Setting(el).setName(label(cn,en)).setDesc(label(desc,help))
    const section=(cn,en)=>{
      const box=el.createEl('details',{cls:'ii-settings-more'})
      box.createEl('summary').textContent=label(cn,en)
      return box
    }
    const device=item('设备连接','Device connection','','')
    let primary,auto
    device.addButton(btn=>{
      primary=btn.onClick(()=>{
        if(p.link||p.session)disconnect(p)
        else if(p.device)connectDevice(p,p.device)
        else deviceDialog(p,null,el.ownerDocument)
      })
    })
    const companion=item('伴随模式','Companion mode','允许 Mac 在此设备全屏打开共享画板。','Let Mac open shared boards full screen here.')
      .addButton(btn=>btn.setButtonText(label('进入伴随模式','Start companion')).onClick(()=>p.session?.accompany()))
    const more=section('连接选项','Connection options')
    const reconnect=new Setting(more).setName(label('自动重连','Reconnect automatically')).addToggle(btn=>{
      auto=btn.onChange(value=>{
        if(p.device)remember(p,{...p.device,auto:value})
        if(!value)window.clearTimeout(p.reconnect)
      })
    })
    const forget=new Setting(more).setName(label('更换设备','Change device'))
      .setDesc(label('移除前请先确认改动已保存。','Wait for saved changes before removing.'))
      .addButton(btn=>btn.setButtonText(label('移除配对','Forget')).onClick(()=>disconnect(p,true)))
    const canConfigure=!!require('obsidian').Platform?.isDesktopApp&&!!p.app.secretStorage
    let relayFields
    const createRelayFields=()=>{
      let origin,key
      const config=new Setting(more).setName(label('Cloudflare Worker（Beta 实验功能）','Cloudflare Worker (Beta)'))
        .setDesc(label('可选。输入自己的 Worker 地址及密钥，保存在 Obsidian 密钥存储。请先断开连接。','Optional. Disconnect first. Save your Worker origin and key in Obsidian secret storage.'))
      config.settingEl.classList.add('ii-relay-fields')
      const files=config.settingEl.createEl('input',{attr:{type:'file',multiple:''}})
      files.hidden=true
      files.onchange=async()=>{
        const selected=Array.from(files.files)
        files.value=''
        try{
          const imported=await readRelayFiles(selected,origin.getValue().trim())
          if(!config.settingEl.isConnected)return
          origin.setValue(imported.origin)
          key.setValue(imported.secret)
          new Notice(label('已读取旧配置。核对地址后点保存中继。','Check the imported origin, then select Save relay.'))
        }catch{new Notice(label('请选择 origin 和 signal.json，或先填写地址再选 signal.json','Choose origin and signal.json together, or enter the origin and select signal.json'))}
      }
      config.addText(c=>{origin=c.setPlaceholder('https://…workers.dev').setValue(p.owner?.origin||p.device?.cloud||'')})
        .addText(c=>{key=c.setPlaceholder('SIGNAL_KEY');c.inputEl.type='password';c.inputEl.autocomplete='off'})
        .addButton(c=>c.setButtonText(label('导入旧配置','Import files')).onClick(()=>files.click()))
        .addButton(c=>c.setButtonText(label('保存中继','Save relay')).onClick(()=>{
          try{
            saveRelay(p,origin.getValue().trim(),key.getValue().trim())
            key.setValue('')
            this.refreshControls()
            new Notice(label('已保存私有中继','Private relay saved'))
          }catch{new Notice(label('请断开连接，核对中继地址、64 位十六进制密钥和密钥存储','Disconnect and check the origin, 64-digit hex key and secret storage'))}
        }))
      return config.settingEl
    }
    const desktop=!!require('obsidian').Platform?.isDesktopApp
    let method,network
    if(desktop){
      method=new Setting(more).setName(label('新配对方式','New pairing method'))
        .setDesc(label('仅用于新配对，默认使用局域网直连。','Applies to new pairings. Local network is the default.'))
        .addDropdown(c=>{
          c.addOption('lan',label('局域网直连（默认）','Local network (default)'))
          if(canConfigure||p.owner)c.addOption('worker',label('Cloudflare Worker（Beta 实验功能）','Cloudflare Worker (Beta)'))
          c.setValue(pairingMethod(p)).onChange(value=>{p.app.saveLocalStorage(pairingPreference,value);p.refreshSession?.()})
        })
      let addresses=[]
      try{addresses=lanAddresses()}catch{ /* The QR dialog reports unavailable network interfaces. */ }
      if(addresses.length>1)network=new Setting(more).setName(label('局域网地址','Local network address')).addDropdown(c=>{
        for(const ip of addresses)c.addOption(ip,ip)
        const saved=p.app.loadLocalStorage('sketchleaf:lan-ip')
        c.setValue(addresses.includes(saved)?saved:addresses[0]).onChange(ip=>p.app.saveLocalStorage('sketchleaf:lan-ip',ip))
      })
    }
    p.refreshSession=()=>{
      const session=p.session,paired=!!p.device,active=!!session||!!p.link,enabled=p.options.live
      const mobile=!!require('obsidian').Platform?.isMobile
      device.settingEl.hidden=!enabled
      companion.settingEl.hidden=!enabled||!session?.paired||!session.sender||!!p.companion
      more.hidden=!enabled||(!paired&&!desktop)
      const retired=retiredPair(p.device)
      forget.settingEl.hidden=!paired
      reconnect.settingEl.hidden=!paired||retired
      if(method)method.settingEl.hidden=paired||active
      const mode=p.device||p.link?.device||session?.link?.device
      const choice=mode?(mode.cloud?'worker':mode.lan?'lan':null):pairingMethod(p)
      if(network)network.settingEl.hidden=paired||active||choice!=='lan'
      if(canConfigure&&enabled&&choice==='worker'){
        relayFields??=createRelayFields()
      }else if(relayFields){
        relayFields.remove()
        relayFields=null
      }
      auto.setValue(!!p.device?.auto)
      primary.buttonEl.hidden=retired||mobile&&!paired&&!active
      primary.setButtonText(active?(session?.paired?label('断开','Disconnect'):label('取消','Cancel')):
        paired?label('连接','Connect'):label('显示二维码','Show QR'))
      const peer=peerDetail(session,label)
      const compatNote=session?.paired&&!session.peerInfo?.decimal?label(' · 对端为旧版，已启用兼容模式',' · Legacy peer compatibility active'):''
      const state=p.link?.statusFor?.(label)||p.link?.status||(session?.paired?
        label('已连接 · '+peer+' · 全部画板自动同步'+compatNote,'Connected · '+peer+' · All boards sync automatically'+compatNote):
        active?label('正在连接…','Connecting…'):paired?label('已配对 · 未连接','Paired · Offline'):
        mobile?label('用相机扫描 Mac 上的二维码。','Scan the QR on Mac with Camera.'):
        label('两端打开同一仓库，连接可互通的局域网后扫码。','Scan on the same local network with the same vault open.'))
      device.settingEl.dataset.conn=session?.paired?'connected':active?'connecting':paired?'offline':'unpaired'
      device.setDesc(retired?retiredHelp(label):mode?state+' · '+(mode.lan?label('局域网直连','Local network'):label('Cloudflare Worker（Beta 实验功能）','Cloudflare Worker (Beta)')):state)
    }
    p.refreshSession()
    const maintenance=section('自检与重置','Diagnostics and reset')
    const utility=(cn,en,desc,help)=>new Setting(maintenance).setName(label(cn,en)).setDesc(label(desc,help))
    utility('恢复默认设置','Restore defaults','保留笔迹、单张画板纸张和联网偏好。','Keep drawings, paper overrides and connection preferences.').addButton(c=>c.setButtonText(label('恢复默认','Reset')).onClick(async()=>{
      await p.update({...defaults,live:p.options.live})
      this.refreshControls()
    }))
    utility('画板功能自检','Run diagnostics','使用临时画板测试绘图和本机双向连接。','Tests a temporary board and two local peers.').addButton(c=>c.setButtonText(label('运行自检','Run checks')).onClick(async()=>{
      c.setDisabled(true)
      try{await p.runDiagnostics()}finally{c.setDisabled(false)}
    }))
  }
}
module.exports=class Sketchleaf extends Plugin {
  runDiagnostics(){return diagnose(this)}
  updateStatusBar(){
    const el=this.statusBarEl
    if(!el)return
    const session=this.session,active=!!session||!!this.link,paired=!!this.device
    const show=!!this.options?.live&&(active||paired)
    el.hidden=!show
    if(!show)return
    const state=session?.paired?'connected':active?'connecting':'offline'
    el.dataset.conn=state
    const peer=peerLabel(session)
    const text=state==='connected'?tr('Sketchleaf · 已连接 '+peer,'Sketchleaf · '+peer):
      state==='connecting'?tr('Sketchleaf · 连接中…','Sketchleaf · Connecting…'):
      tr('Sketchleaf · 未连接','Sketchleaf · Offline')
    el.textContent=''
    el.createEl('span',{cls:'ii-status-dot'})
    el.createEl('span').textContent=text
    el.title=retiredPair(this.device)?retiredHelp(tr):state==='connected'?tr('已连接 '+peerDetail(session)+' · 点击管理或断开','Connected to '+peerDetail(session)+' · Click to manage'):
      state==='connecting'?(this.link?.status||tr('正在连接…','Connecting…')):
      tr('已配对（未连接）· 点击重连或管理','Paired (offline) · Click to reconnect')
  }
  showConnectionMenu(e){
    const Menu=require('obsidian').Menu
    if(!Menu){
      if(this.session||this.link)disconnect(this)
      else if(this.device)connectDevice(this,this.device)
      return
    }
    const menu=new Menu()
    const session=this.session,active=!!session||!!this.link,paired=!!this.device
    const summary=retiredPair(this.device)?tr('旧配对方式已停用','Pairing method retired'):session?.paired?tr('已连接：'+peerDetail(session),'Connected: '+peerDetail(session)):
      active?(this.link?.status||tr('正在连接…','Connecting…')):
      paired?tr('已配对 · 当前未连接','Paired · Offline'):tr('未配对设备','Not paired')
    menu.addItem(item=>item.setTitle(summary).setDisabled(true))
    menu.addSeparator()
    if(session?.paired){
      if(session.sender&&!this.companion)menu.addItem(item=>item.setTitle(tr('进入伴随模式','Start companion')).setIcon('tablet').onClick(()=>session.accompany()))
      menu.addItem(item=>item.setTitle(tr('断开连接（两端同时断开）','Disconnect both devices')).setIcon('unplug').onClick(()=>disconnect(this)))
    }else if(active){
      menu.addItem(item=>item.setTitle(tr('取消连接','Cancel connection')).setIcon('x').onClick(()=>disconnect(this)))
    }else if(paired){
      if(!retiredPair(this.device))menu.addItem(item=>item.setTitle(tr('重新连接','Reconnect')).setIcon('link').onClick(()=>connectDevice(this,this.device)))
    }else{
      menu.addItem(item=>item.setTitle(tr('显示配对二维码','Show pairing QR')).setIcon('qr-code').onClick(()=>deviceDialog(this)))
    }
    if(paired)menu.addItem(item=>item.setTitle(tr('移除配对','Forget device')).setIcon('trash-2').onClick(()=>disconnect(this,true)))
    menu.addItem(item=>item.setTitle(tr('打开 Sketchleaf 设置','Open Sketchleaf settings')).setIcon('settings').onClick(()=>{
      const settings=this.app.setting
      if(!settings?.open||!settings.openTabById)return new Notice(tr('请打开设置 → Sketchleaf','Go to Settings → Sketchleaf'))
      settings.open()
      settings.openTabById(this.manifest.id)
    }))
    if(e?.clientX!==undefined)menu.showAtMouseEvent(e)
    else menu.showAtPosition({x:window.innerWidth-20,y:window.innerHeight-36})
  }
  async update(patch){
    const wasLive=this.options.live
    this.options=readOptions({...this.options,...patch})
    if(!this.options.live)disconnect(this)
    else if(!wasLive&&this.device)connectDevice(this,this.device)
    this.refreshSession?.()
    this.updateStatusBar()
    for(const b of this.boards.values()){
      b.render()
    }
    const snapshot={...this.options}
    if(this.app.saveLocalStorage)try{
      this.app.saveLocalStorage('sketchleaf:live',String(snapshot.live))
      delete snapshot.live
    }catch{ /* The live preference remains in the plugin settings as a fallback. */ }
    this.saving=Promise.resolve(this.saving).then(()=>this.saveData(snapshot)).catch(()=>{
      new Notice(settingsLocale(this).tr('设置未保存，请检查仓库写入权限。','Could not save settings. Check vault write access.'))
    })
    await this.saving
  }
  onunload(){
    for(const b of this.boards.values())if(b.inkTimer)b.sync()
    disconnect(this)
    this.companion?.close()
  }
  async onload() {
    this.boards=new Map()
    this.options=readOptions(await this.loadData())
    try{
      const live=this.app.loadLocalStorage('sketchleaf:live')
      if(live==='true'||live==='false')this.options.live=live==='true'
    }catch{ /* Keep the saved plugin preference. */ }
    this.inputTablet=tabletMode(this)
    this.owner=loadOwner(this.app)
    this.device=localDevice(this)
    if(retiredPair(this.device))this.offline=true
    if(this.addStatusBarItem){
      this.statusBarEl=this.addStatusBarItem()
      this.statusBarEl.classList.add('ii-statusbar','mod-clickable')
      this.statusBarEl.addEventListener('click',e=>this.showConnectionMenu(e))
      this.updateStatusBar()
    }
    this.registerObsidianProtocolHandler?.('sketchleaf-pair',args=>{if(args.lan===undefined)deviceDialog(this,args)})
    this.registerObsidianProtocolHandler?.('sketchleaf-lan',args=>{
      if(validLan(args.lan)&&isSecret(args.key))deviceDialog(this,args)
      else new Notice(tr('无效的局域网二维码','Invalid LAN QR code'))
    })
    if(this.options.live&&this.device?.auto)connectDevice(this,this.device)
    this.addSettingTab(new SketchleafSettings(this))
    const vault=this.app.vault
    const insert=async editor=>{
      const id=uid()
      const cursor=editor.getCursor()
      const original=editor.getValue()
      try {
        if(!vault.getAbstractFileByPath(folder))await vault.createFolder(folder)
        await vault.create(pathOf(id),encode([]))
        const block='\n\n```sketchleaf\n'+id+'\n```\n\n'
        if(editor.getValue()!==original) {
          new Notice(t('正文已变化，请手动插入画板代码块 ')+id,10000)
          return
        }
        if(this.session?.paired&&!this.session.sender){
          const b=new Board(this,id)
          b.newLocal=true
          this.boards.set(b.path,b)
        }
        if(this.options.openNew)this.fresh=pathOf(id)
        editor.replaceRange(block,cursor)
        editor.setCursor({line:cursor.line+6,ch:0})
      } catch(e){new Notice(t('画板插入失败 · ')+e.message)}
    }
    this.addCommand({id:'insert',name:t('插入画板'),editorCallback:insert})
    this.registerEvent(this.app.workspace.on('css-change',()=>{
      for(const board of this.boards.values())for(const view of board.views){view.inkLayer=null;view.draw()}
    }))
    this.registerEvent(this.app.workspace.on('editor-menu',(menu,editor)=>menu.addItem(item=>item.setTitle(t('插入画板')).setIcon('pen-tool').onClick(()=>insert(editor)))))
    const render=legacy=>(source,el,ctx)=>{
      const id=source.trim()
      if(!/^[a-f0-9]{24}$/.test(id)){el.textContent=t('画板编号无效');return}
      const path=pathOf(id,legacy)
      const board=this.boards.get(path)||new Board(this,id,legacy)
      this.boards.set(path,board)
      ctx.addChild(new Panel(el,board))
    }
    this.registerMarkdownCodeBlockProcessor('sketchleaf',render(false))
    // Only opt into the private prototype format in vaults with its SVG folder.
    if(vault.getAbstractFileByPath('Inline Ink'))this.registerMarkdownCodeBlockProcessor('inline-ink',render(true))
    const refresh=file=>this.boards.get(file.path)?.sync()
    for(const event of ['create','modify','delete'])this.registerEvent(vault.on(event,refresh))
    this.registerEvent(vault.on('rename',(file,old)=>{this.boards.get(old)?.sync();refresh(file)}))
    const mainDoc=window.document
    this.registerDomEvent(mainDoc,'visibilitychange',()=>{
      if(!mainDoc.hidden&&this.options.live&&this.device?.auto&&!this.offline)connectDevice(this,this.device)
      for(const board of this.boards.values()){
        if(mainDoc.hidden) for(const view of board.views){
          view.clearGesture()
          if(view.active?.mode==='pen'||view.active?.mode==='marker')view.finish()
          else view.abort()
        }
        if(!mainDoc.hidden||board.inkTimer)board.sync()
      }
    })
  }
}
