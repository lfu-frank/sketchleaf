// One device session per plugin. One independent stream per board opened by the non-saving peer.
// Never render peer-supplied markup or interpret filenames from peers.
const wireLimit=4000000
function checkStrokeIds(lines){
  const ids=new Set()
  for(const line of lines){
    if(!validId(line?.id)||ids.has(line.id)||line.link!==undefined&&
      (typeof line.link!=='string'||!/^(?:_|[a-f0-9]{24}[0-3]):(?:_|[a-f0-9]{24}[0-3])$/.test(line.link)))throw Error(t('画板数据无效'))
    ids.add(line.id)
  }
}
function parseFrame(data){
  const {height,lines}=typeof data==="string"?JSON.parse(data):data
  if(![640,1280,1920,2560].includes(height)||!Array.isArray(lines)||lines.length>25000)throw Error(t('画板数据无效'))
  checkStrokeIds(lines)
  for(const l of lines){
    if(l.text!==undefined&&(!cleanText(l.text)||![18,24,32,40,56,72].includes(l.size)||l.points?.length!==2||(l.latex!==undefined&&!cleanText(l.latex))))throw Error(t('画板数据无效'))
    if(l.dash!==undefined&&(![1,2].includes(l.dash)||l.widths||l.text))throw Error(t('笔迹无效'))
    if(l.fill!==undefined&&(typeof l.fill!=='string'||!/^#[a-f0-9]{6}$/.test(l.fill)||l.text||l.marker||l.widths))throw Error(t('笔迹无效'))
    if(l.rx!==undefined&&(![12,24].includes(l.rx)||l.text||l.marker||l.widths))throw Error(t('笔迹无效'))
    if(l.locked!==undefined&&typeof l.locked!=='boolean')throw Error(t('笔迹无效'))
    if(typeof l.color!=='string'||!/^#[a-f0-9]{6}$/.test(l.color)||!Number.isInteger(l.width)||l.width<1||l.width>64||
      !Array.isArray(l.points)||!l.points.length||!l.points.every(validPoint)||
      (l.widths!==undefined&&(!Array.isArray(l.widths)||l.widths.length!==l.points.length||l.widths.some(w=>!Number.isInteger(w)||w<1||w>32))))throw Error(t('笔迹无效'))
  }
  return Object.assign(lines,{height})
}
const tr=(zh,en)=>chinese?zh:en
const quantizeLines=lines=>lines.map(l=>l.points.some(([x,y])=>!Number.isInteger(x)||!Number.isInteger(y))?{...l,points:l.points.map(([x,y])=>[Math.round(x),Math.round(y)])}:l)
function localPeerInfo(p){
  const Platform=require('obsidian').Platform
  const tablet=p?.inputTablet??!!Platform?.isMobile
  const name=Platform?.isIosApp?'iPad':Platform?.isAndroidApp?'Android':Platform?.isMacOS?'Mac':Platform?.isWin?'Windows':tablet?'Tablet':'Desktop'
  return {name,tablet,version:String(p?.manifest?.version||'0.30.0').replace(/[^\x20-\x7e]/g,'').slice(0,24),decimal:true,byeForget:true,styleV1:true,mathAiSync:true}
}
const peerLabel=(s,label=tr)=>{
  const raw=s?.peerInfo?.name||(s?.sender?'Mac':'iPad')
  return raw==='Tablet'?label('平板','Tablet'):raw==='Desktop'?label('电脑','Desktop'):raw
}
const peerDetail=(s,label=tr)=>{
  const name=peerLabel(s,label),ver=s?.peerInfo?.version
  return ver?name+' (v'+ver+')':name
}
const deviceKey='sketchleaf:device-v1'
const isSecret=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
const randomSecret=()=>uid()+uid()+uid().slice(0,16)
const asBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const asString=bytes=>btoa(Array.from(bytes,c=>String.fromCharCode(c)).join(''))
const utf8=new TextEncoder()
const validBoard=f=>typeof f?.id==='string'&&/^[a-f0-9]{24}$/.test(f.id)&&typeof f.legacy==='boolean'
function localDevice(p){
  try{
    const raw=p.app.loadLocalStorage?.(deviceKey)
    if(!raw)return
    const v=JSON.parse(raw)
    if(isSecret(v?.key)&&typeof v.sender==='boolean')return v
  }catch{new Notice(settingsLocale(p).tr('读取设备配对失败，请保留本机数据','Could not read the pairing. Keep local data intact.'))}
}
function remember(p,device){
  p.device=device
  try{p.app.saveLocalStorage(deviceKey,JSON.stringify(device||null))}
  catch{new Notice(settingsLocale(p).tr('无法保存设备，请重新配对','Device could not be saved. Pair again next time.'))}
  p.refreshSession?.()
  p.updateStatusBar?.()
}
const workerOrigin=url=>typeof url==='string'&&/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(url)
const hexBytes=s=>Uint8Array.from(s.match(/../g),v=>parseInt(v,16))
const hexText=buf=>Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('')
async function roomName(key){return hexText(await crypto.subtle.digest('SHA-256',hexBytes(key)))}
async function signTicket(owner,key,role){
  const signer=await crypto.subtle.importKey('raw',hexBytes(owner.secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  return hexText(await crypto.subtle.sign('HMAC',signer,utf8.encode(role+':'+await roomName(key))))
}
// Only an explicitly provisioned desktop can issue new room tickets.
const relaySecretId='sketchleaf-signal'
function loadOwner(app){
  if(!require('obsidian').Platform?.isDesktopApp)return
  try{
    const raw=app.secretStorage?.getSecret(relaySecretId)
    if(!raw)return
    const {origin,secret}=JSON.parse(raw)
    if(workerOrigin(origin)&&isSecret(secret))return {origin,secret}
  }catch{ /* Report malformed or unavailable settings without exposing secrets. */ }
  new Notice(settingsLocale({app}).tr('无法读取私有中继配置，请检查连接选项','Check the private relay in Connection options'))
}
async function readRelayFiles(files,fallback){
  const config=files.find(f=>f.name==='signal.json')
  const host=files.find(f=>f.name==='origin')
  if(!config||files.length!==(host?2:1)||files.some(f=>f.size>4096))throw Error('Unexpected relay files')
  const origin=host?(await host.text()).trim():fallback
  const secret=JSON.parse(await config.text()).SIGNAL_KEY
  if(!workerOrigin(origin)||!isSecret(secret))throw Error('Invalid relay files')
  return {origin,secret}
}
function saveRelay(p,origin,secret){
  if(!workerOrigin(origin)||!isSecret(secret)||p.link||p.session||p.qr||
    p.device?.cloud&&!p.device.sender&&p.device.cloud!==origin)throw Error('Invalid relay configuration')
  const raw=JSON.stringify({origin,secret})
  p.app.secretStorage.setSecret(relaySecretId,raw)
  if(p.app.secretStorage.getSecret(relaySecretId)!==raw)throw Error('Relay storage unavailable')
  p.owner={origin,secret}
}
// Keep old pairing credentials and queue IDs intact until the user explicitly forgets the device.
const retiredPair=device=>!!device&&!device.lan&&!device.cloud
const retiredHelp=label=>label('旧配对方式已停用。请确认两端改动已保存，再在连接选项移除配对并重新扫码。','This pairing method was retired. Confirm edits are saved on both devices, then forget the pairing in Connection options and scan again.')
class DeviceLink {
  constructor(plugin,device,until=0){
    this.plugin=plugin
    this.device=device
    this.until=until
    this.sender=device.sender
    this.role=this.sender?'writer':'viewer'
    this.other=this.sender?'viewer':'writer'
    this.cloud=device.cloud
    this.lan=device.lan
    if(this.lan!==undefined&&(!validLan(this.lan)||this.cloud))throw Error('Invalid LAN address')
    if(this.cloud&&!workerOrigin(this.cloud))throw Error('Invalid relay')
    if(this.cloud&&!this.sender&&this.cloud!==plugin.owner?.origin)throw Error('Relay configuration missing')
    this.started=Date.now()
    this.maxAge=180000
    this.deadline=until||this.started+300000
    this.progress(tr=>this.sender?tr('正在连接 Mac','Connecting to Mac'):
      !this.until?tr('正在重连 · 请在另一台设备打开同一仓库','Reconnecting · Open the same vault on the other device'):
      tr('等待 iPad 扫码确认','Waiting for iPad confirmation'))
  }
  progress(format){
    if(this.closed)return
    const label=settingsLocale(this.plugin).tr
    this.statusFor=format
    this.status=format(label)
    if(this.plugin.qrStatus)this.plugin.qrStatus.textContent=this.status
    this.plugin.refreshSession?.()
    this.plugin.updateStatusBar?.()
  }
  async init(){
    const raw=Uint8Array.from(this.device.key.match(/../g),s=>parseInt(s,16))
    this.key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
    if(this.cloud){
      this.ticket=this.sender?this.device.ticket:await signTicket(this.plugin.owner,this.device.key,this.role)
      if(!isSecret(this.ticket))throw Error('Missing ticket')
    }
    if(this.lan){
      const secret=hexBytes(await signTicket({secret:this.device.key},this.device.key,'lan-v1'))
      if(this.closed)return
      if(this.sender)this.auth=await crypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-256'},false,['sign'])
      else{
        this.box=listenLan(this.lan,secret)
        await this.box.ready
        if(this.closed)return
      }
    }
    this.room=await roomName(this.device.key)
  }
  async seal(message){
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const data=utf8.encode(JSON.stringify({...message,at:Date.now()}))
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf8.encode(this.role)},this.key,data)
    return JSON.stringify({iv:asString(iv),data:asString(new Uint8Array(cipher))})
  }
  async open(text){
    if(!text||text.length>100000)return
    const {iv,data}=JSON.parse(text)
    const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:asBytes(iv),additionalData:utf8.encode(this.other)},this.key,asBytes(data))
    const msg=JSON.parse(new TextDecoder().decode(bytes))
    if(Number.isFinite(msg.at)&&Math.abs(Date.now()-msg.at)<this.maxAge)return msg
  }
  async mailbox(role,body){
    if(this.closed)return
    if(this.lan){
      if(this.sender)return lanRequest(this,body)
      if(body)this.box.reply=body
      return this.box.request
    }
    if(!this.cloud)throw Error('Missing signaling address')
    const headers={Authorization:'Bearer '+this.ticket}
    const res=await require('obsidian').requestUrl({url:this.cloud+'/v2/'+this.room+'/'+role,method:body?'PUT':'GET',headers,body,throw:false})
    if([401,403,429].includes(res.status))throw Object.assign(Error('relay'),{name:res.status===429?'RateLimit':'Unauthorized'})
    if(res.status===404&&!body)return
    if(res.status!==200&&res.status!==204)throw Error('relay')
    return res.text
  }
  close(){
    this.closed=true
    this.box?.close()
    window.clearTimeout(this.timer)
    if(this.plugin.link===this)this.plugin.link=null
    this.plugin.refreshSession?.()
    this.plugin.updateStatusBar?.()
  }
  async tick(){
    const p=this.plugin
    if(this.closed||p.session?.live)return
    if(!this.until&&Date.now()>this.deadline){
      this.close()
      p.session?.stop()
      if(p.device?.auto&&p.options.live){
        p.reconnect=window.setTimeout(()=>connectDevice(p,p.device),30000)
        return
      }
      new Notice(settingsLocale(p).tr('设备暂未上线，请稍后点「连接」','Device unavailable. Tap Connect to try again.'))
      return
    }
    if(this.until&&Date.now()>this.deadline){
      this.close()
      p.session?.stop()
      p.qr?.close()
      new Notice(settingsLocale(p).tr('配对超时，请重新扫码','Pairing expired. Scan again.'))
      return
    }
    try{
      if(!this.room)await this.init()
      if(this.closed)return
      const text=await this.mailbox(this.other)
      if(this.closed)return
      const msg=await this.open(text).catch(()=>null)
      if(text&&!msg&&this.until)this.progress(tr=>tr('连接信息已过期或无法解密，请重新扫码','Expired or unreadable message. Scan again.'))
      if(this.closed||p.session?.live)return
      let s=p.session
      if(this.sender){
        if(!s){
          s=this.create()
          this.nonce=uid()
          this.progress(tr=>tr('正在创建 WebRTC 请求','Creating WebRTC request'))
          const code=await s.local()
          if(s.closed)throw Error()
          this.progress(tr=>tr('正在写入加密请求','Saving encrypted request'))
          await this.mailbox(this.role,await this.seal({code,nonce:this.nonce}))
          this.progress(tr=>this.lan?tr('等待局域网应答','Waiting for LAN reply'):tr('等待 Mac 应答','Waiting for Mac'))
        }else if(msg?.nonce===this.nonce&&msg.code&&!s.pc.remoteDescription){
          this.progress(tr=>tr('已收到 Mac 应答 · 正在建立直连，请检查局域网权限','Reply received · Connecting. Check local network access'))
          await s.remote(msg.code)
        }
      }else if(msg?.code&&typeof msg.nonce==='string'&&msg.nonce!==this.seen){
        if(this.until&&msg.at>this.until+10000)throw Error('expired')
        this.progress(tr=>tr('已收到 iPad 请求 · 正在生成应答','Request received · Preparing reply'))
        if(s?.live)return
        s?.stop()
        s=this.create()
        await s.remote(msg.code)
        const code=await s.local()
        if(!s.closed)await this.mailbox(this.role,await this.seal({code,nonce:msg.nonce}))
        this.seen=msg.nonce
        this.progress(tr=>tr('应答已发送，等待直连','Reply sent. Waiting for connection'))
      }
      this.failed=false
    }catch(error){
      if(!this.closed){
        if(error?.name==='VersionMismatch'){
          this.progress(tr=>tr('请将两端升级至 0.19.1 或更高版本','Update both devices to 0.19.1 or later.'))
          this.failed=true
          if(p.session?.link===this)p.session.stop()
          this.timer=window.setTimeout(()=>this.tick(),8000)
          return
        }
        if(error?.name==='Unauthorized'){
          this.progress(tr=>tr('配对授权失效，请重新配对','Authorization expired. Pair again.'))
          this.failed=true
          this.plugin.session?.stop()
          this.timer=window.setTimeout(()=>this.tick(),15000)
          return
        }
        if(this.lan){
          this.progress(tr=>this.sender?tr('请检查本地网络权限和 Mac 地址，稍后重试','Check local network access and the Mac address. Retrying'):
            tr('无法监听局域网地址，请检查 Wi-Fi、地址或重新配对','Cannot listen on this address. Check Wi-Fi or pair again'))
        }
        const kind=String(error?.name||'Error').replace(/[^a-zA-Z]/g,'').slice(0,32)
        if(!this.lan){
          const prefix=this.statusFor
          const zh=prefix(cn=>cn).split(' · ')[0],en=prefix((cn,en)=>en).split(' · ')[0]
          this.progress(tr=>tr(zh,en)+' · '+kind+tr('，8 秒后重试',' · Retrying in 8s'))
        }
        this.failed=true
        if(p.session?.link===this&&!p.session.live)p.session.stop()
      }
    }
    if(!this.closed){
      p.refreshSession?.()
      this.timer=window.setTimeout(()=>this.tick(),this.failed?(this.lan?3000:8000):this.lan?700:1100)
    }
  }
  create(){
    const s=new Mirror({plugin:this.plugin,path:null},this.sender)
    s.link=this
    window.clearTimeout(s.timer)
    s.timer=window.setTimeout(()=>s.stop(),Math.max(1,this.deadline-Date.now()))
    s.onlive=()=>{
      this.close()
      if(this.until)s.timer=window.setTimeout(()=>s.stop(),15000)
      if(this.until&&this.sender){
        s.pendingKey=randomSecret()
        s.channel.send('key:'+s.pendingKey)
      }
      if(!this.until)s.connected()
    }
    return s
  }
}
function connectDevice(p,device,until=0){
  if(!p.options.live||p.session||p.link||!device||retiredPair(device))return
  const {tr:label}=settingsLocale(p)
  if(!window.crypto?.subtle||typeof RTCPeerConnection==='undefined')return new Notice(label('当前环境无法使用设备连接','Device connections unavailable'))
  window.clearTimeout(p.reconnect)
  if(device.cloud&&!device.sender&&p.owner?.origin!==device.cloud)return new Notice(label('未找到 Mac 信令配置，请检查服务设置','Missing desktop relay configuration'))
  if(device.lan!==undefined&&(!validLan(device.lan)||device.cloud))return new Notice(label('无效的局域网配对，请重新扫码','Invalid LAN pairing. Scan again.'))
  p.offline=false
  p.link=new DeviceLink(p,device,until)
  p.refreshSession?.()
  p.updateStatusBar?.()
  p.link.tick()
}
function disconnect(p,forget=false){
  if(forget&&[...p.boards.values()].some(b=>b.outbox.length||b.pending.length||b.localDraft||b.writing)){
    new Notice(settingsLocale(p).tr('请先提交草稿并等待保存确认，再移除配对','Submit drafts and wait for save confirmation before forgetting this device'))
    return
  }
  p.offline=true
  window.clearTimeout(p.reconnect)
  p.resumeCompanion=null
  p.companion?.close()
  p.link?.close()
  const s=p.session
  if(s){
    s.intentional=true
    let sent=false
    if(s.live&&s.channel?.readyState==='open'){
      try{
        s.channel.send(forget&&s.peerInfo?.byeForget?'bye:forget':'bye')
        sent=true
      }catch{ /* The peer may already have disconnected. */ }
    }
    s.stop(undefined,sent)
  }
  p.qr?.close()
  if(forget)remember(p,null)
  p.refreshSession?.()
  p.updateStatusBar?.()
}
function deviceDialog(p,incoming,doc=currentDoc()){
  const {tr,t}=settingsLocale(p)
  if(!p.options.live)return new Notice(tr('请在 Sketchleaf 设置中开启双向实时编辑','Enable Live editing in Sketchleaf settings'))
  if(p.session?.paired)return new Notice(tr('设备已连接，画板自动同步','Connected. Boards sync automatically.'))
  if(retiredPair(p.device))return new Notice(retiredHelp(tr))
  if(incoming&&!incoming.cloud&&!incoming.lan)return new Notice(tr('旧版二维码已停用，请使用局域网直连重新扫码','This QR code is obsolete. Scan a new local network code.'))
  if(p.device)return new Notice(tr('本机已有配对，请在设备连接中重连。更换设备前请先保存改动。','Already paired. Reconnect in settings. Save edits before changing devices.'))
  if(p.session||p.link||p.qr)return new Notice(tr('正在配对，请先完成或取消本次配对','Pairing in progress. Finish or cancel it first.'))
  const key=incoming?.key||randomSecret(),until=incoming?Number(incoming.until):Date.now()+180000
  if(!isSecret(key)||!Number.isSafeInteger(until)||until<Date.now()||until>Date.now()+200000)return new Notice(tr('二维码无效或已过期','Invalid or expired QR code'))
  const method=incoming?null:pairingMethod(p)
  if(method==='worker'&&!p.owner)return new Notice(tr('请先在连接选项中保存 Worker 地址和密钥','Save the Worker address and key in Connection options first.'))
  const cloud=incoming?incoming.cloud:method==='worker'?p.owner.origin:undefined
  let lan=incoming?.lan
  if(method==='lan'){
    try{lan=lanTarget(p)}catch{ /* No desktop networking. */ }
    if(!lan)return new Notice(tr('未找到局域网 IPv4 地址。请检查无线或有线网络。','No private IPv4 address. Check Wi-Fi or Ethernet.'))
  }
  if(lan!==undefined&&(!validLan(lan)||cloud!==undefined||incoming?.ticket!==undefined))return new Notice(tr('无效的局域网地址','Invalid LAN address'))
  if((cloud!==undefined&&(!workerOrigin(cloud)||incoming&&!isSecret(incoming.ticket)))||(!cloud&&incoming?.ticket))return new Notice(tr('信令地址或授权无效','Invalid relay or ticket'))
  const d=p.qr=doc.body.createEl('dialog',{cls:'ii-dialog ii-pair'})
  const close=()=>{d.remove();if(p.qr===d)p.qr=null}
  d.onclose=()=>{
    if(p.qr===d)p.qrStatus=null
    close()
    if(d.background)return
    if(p.link?.until||p.session?.link?.until&&!p.session.paired)disconnect(p)
  }
  d.createEl('h3').textContent=incoming?tr('配对此 Mac？','Pair this Mac?'):tr('用 iPad 相机扫码','Scan with the iPad camera')
  d.createEl('p').textContent=tr('两端打开同一仓库并连接可互通的局域网。对方可读取和修改仓库中的所有画板，仅与自己的设备配对。','Pair only your own devices on the same local network and vault. Both can read and edit all boards in the vault.')+' '+(lan?tr('局域网直连 · 仅确认自己 Mac 上显示的地址 ','Local network · Verify the address on your Mac ')+lan:tr('Cloudflare Worker（Beta） ','Cloudflare Worker (Beta) ')+cloud)
  const status=p.qrStatus=d.createEl('p',{attr:{'aria-live':'polite'}})
  const hide=d.createEl('button')
  hide.textContent=tr('收起并继续配对','Keep pairing')
  hide.hidden=true
  hide.onclick=()=>{d.background=true;d.close()}
  const begin=()=>{
    status.textContent=tr('正在准备连接','Preparing connection')
    connectDevice(p,{key,sender:!!incoming,auto:true,cloud,lan,ticket:incoming?.ticket},until)
    hide.hidden=!p.link
    if(!p.link)status.textContent=tr('设备缺少 WebRTC 或加密支持','WebRTC or encryption unavailable')
  }
  if(!incoming){
    let url='obsidian://sketchleaf-pair?key='+key+'&until='+until
    if(lan)url='obsidian://sketchleaf-lan?key='+key+'&until='+until+'&lan='+encodeURIComponent(lan)
    d.createEl('small').textContent=lan?tr('两端需 0.44.0+。3 分钟内扫码，允许本地网络访问，无需同步连接文件。','Both devices need 0.44.0+. Scan within 3 minutes and allow local network access. No file sync needed.'):tr('请在 3 分钟内扫码确认。','Scan and confirm within 3 minutes.')
    const canvas=d.createEl('canvas',{cls:'ii-qr'})
    if(cloud){
      canvas.hidden=true
      signTicket(p.owner,key,'writer').then(ticket=>{
        if(p.qr!==d||!d.open)return
        url+='&cloud='+encodeURIComponent(cloud)+'&ticket='+ticket
        drawQR(canvas,url)
        canvas.hidden=false
        begin()
      }).catch(()=>{status.textContent=tr('授权生成失败，请检查本机配置','Could not issue a ticket. Check local configuration.')})
    }else{drawQR(canvas,url);begin()}
  }else{
    const yes=d.createEl('button',{cls:'mod-cta'})
    yes.textContent=tr('确认配对','Pair')
    yes.onclick=()=>{if(Date.now()>until){d.close();new Notice(tr('请重新扫码','Scan again'));return}yes.disabled=true;begin()}
  }
  const cancel=d.createEl('button')
  cancel.textContent=t('取消')
  cancel.onclick=()=>d.close()
  d.showModal()
  const win=doc.defaultView
  if(win&&doc!==window.document){
    const cancel=()=>{if(p.qr===d&&!d.background)disconnect(p)}
    win.addEventListener('pagehide',cancel,{once:true})
    d.addEventListener('close',()=>win.removeEventListener('pagehide',cancel),{once:true})
  }
}
function drawQR(canvas,url){
  const qr=makeQR(0,'M')
  qr.addData(url)
  qr.make()
  const n=qr.getModuleCount()
  canvas.width=canvas.height=(n+8)*7
  const c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle='#000'
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))c.fillRect((j+4)*7,(i+4)*7,7,7)
}
function receiveMathAiConfig(session,packet,doc=currentDoc()){
  const p=session.plugin,{tr:label,t}=settingsLocale(p)
  if(p.mathAiDialog){p.mathAiDialog.replaced=true;p.mathAiDialog.close()}
  const d=p.mathAiDialog=doc.body.createEl('dialog',{cls:'ii-dialog ii-pair ii-math-sync-dialog'})
  const ack=status=>{
    if(!session.closed&&session.channel?.readyState==='open')try{session.channel.send('mathai-ack:'+status)}catch{ /* Peer may have disconnected. */ }
  }
  let handled=false
  d.onclose=()=>{
    d.remove()
    if(p.mathAiDialog===d)p.mathAiDialog=null
    if(!handled&&!d.replaced)ack('declined')
  }
  const peer=peerLabel(session,label)
  d.createEl('h3').textContent=label('接收 LaTeX 识别配置？','Save LaTeX recognition settings?')
  d.createEl('p').textContent=label(peer+' 发来外接 AI 配置：','Received AI settings from '+peer+': ')+
    describeMathAiConfig(packet.cfg)+' · '+(packet.key?label('含密钥','includes key'):label('无密钥','no key'))
  d.createEl('small').textContent=label('仅保存在本机（不写入仓库文件），确认后将替换本机现有的手写识别配置。','Saved on this device only (never written to vault files). Confirming replaces any existing local recognition settings.')
  if(isLocalMathEndpoint(packet.cfg)){
    d.createEl('small').textContent=label('注意：该地址指向 localhost，通常仅在发送端电脑本机可访问。','Note: this URL points to localhost and usually only works on the sending computer.')
  }
  const yes=d.createEl('button',{cls:'mod-cta'})
  yes.textContent=label('保存到本机','Save on this device')
  yes.onclick=()=>{
    handled=true
    try{
      saveMathAiConfig(p,packet.cfg,packet.key)
      p.refreshMathAi?.()
      new Notice(label('已保存来自 '+peer+' 的 LaTeX 识别配置','Saved LaTeX recognition settings from '+peer))
      ack('saved')
    }catch{
      new Notice(label('保存失败，请检查本机 Obsidian 密钥存储','Save failed. Check Obsidian secret storage on this device.'))
      ack('failed')
    }
    d.close()
  }
  const cancel=d.createEl('button')
  cancel.textContent=t('取消')
  cancel.onclick=()=>d.close()
  d.showModal()
}

const validId=id=>typeof id==='string'&&/^[a-f0-9]{24}$/.test(id)
function validateEdit(edit){
  if(!validId(edit?.op)||!Array.isArray(edit.remove)||edit.remove.length>25000||edit.remove.some(l=>!validId(l?.id)))throw Error('edit')
  const add=parseFrame({height:640,lines:edit.add})
  return {op:edit.op,remove:edit.remove.map(({id})=>({id})),add:decode(encode(add))}
}
class Mirror {
  constructor(board,sender){
    if(board.plugin.session)throw Error(t('设备已连接'))
    this.plugin=board.plugin
    this.streams=new Map()
    this.sender=sender
    this.pc=new RTCPeerConnection({iceServers:[]})
    this.pc.onconnectionstatechange=()=>{
      if(['failed','closed'].includes(this.pc.connectionState))this.stop(t('连接已结束'))
    }
    this.pc.ondatachannel=e=>{
      if(sender||this.channel||e.channel.label!=='ink-v3')return e.channel.close()
      this.attach(e.channel)
    }
    if(sender)this.attach(this.pc.createDataChannel('ink-v3'))
    this.timer=window.setTimeout(()=>this.stop(this.link?undefined:t('配对超时，请重新发起')),180000)
    this.plugin.session=this
    this.refresh()
  }
  stream(b){
    // Share only the transport. Each board owns its draft, timers and save acknowledgements.
    const peer=new BoardStream(this,b.path)
    this.streams.set(b.path,peer)
    return peer
  }
  visibility(b,open){
    if(!this.sender||!this.paired||this.closed)return
    try{this.channel.send((open?'open:':'hide:')+JSON.stringify({id:b.id,legacy:b.legacy}))}
    catch{this.stop(t('实时发送中断'))}
  }
  watch(b,remote=false){
    if(!this.paired||this.closed)return
    if(this.sender){if(b.views.size)this.visibility(b,true);return}
    if(this.streams.has(b.path)||(!remote&&!b.views.size&&!b.outbox.length))return
    const peer=this.stream(b)
    peer.subscription=uid()
    try{this.channel.send('watch:'+JSON.stringify({id:b.id,legacy:b.legacy,fresh:!!b.newLocal,draftOnly:true,subscription:peer.subscription}))}
    catch{this.stop(t('实时发送中断'))}
  }
  unwatch(b){
    this.drop(b.path)
    try{this.channel.send('unwatch:'+JSON.stringify({id:b.id,legacy:b.legacy}))}
    catch{this.stop(t('实时发送中断'))}
  }
  drop(path){
    const peer=this.streams.get(path)
    if(!peer)return
    this.streams.delete(path)
    peer.closed=true
    window.clearTimeout(peer.flush);window.clearTimeout(peer.retry)
    const b=peer.board
    if(!this.sender&&b)for(const v of b.views)if(v.active&&!(v.tablet&&v.active.pen&&v.active.startedAsInk&&b.canQueueInk))v.abort()
    b?.leave()
    b?.release()
  }
  refresh(){
    for(const b of this.plugin.boards.values())for(const v of b.views)v.draw()
    this.plugin.refreshSession?.()
    this.plugin.updateStatusBar?.()
  }
  connected(){
    window.clearTimeout(this.timer)
    this.paired=true
    if(this.link?.until){
      remember(this.plugin,{queueId:uid(),key:this.pendingKey,sender:this.sender,auto:true,cloud:this.link.cloud,lan:this.link.lan,ticket:this.nextTicket})
      this.pendingKey=null
      this.plugin.qr?.close()
    }
    const previous=this.plugin.resumeCompanion
    this.plugin.resumeCompanion=null
    if(this.sender&&previous?.companion?.open){
      this.companion=previous.companion
      this.companionTitle=previous.companionTitle
      this.host=previous.host
      this.pad=previous.pad
      this.bindCompanion(this.companion)
      this.companionTitle.textContent=tr('伴随模式 · 跟随 Mac','Companion · Following Mac')
      this.channel.send('follow:on')
    }
    for(const b of this.plugin.boards.values())this.watch(b)
    this.refresh()
    if(this.link)new Notice(settingsLocale(this.plugin).tr('设备已连接','Devices connected'))
  }
  control(data){
    if(data==='bye'||data==='bye:forget'){
      const forget=data==='bye:forget'
      const p=this.plugin
      this.intentional=true
      p.offline=true
      window.clearTimeout(p.reconnect)
      p.resumeCompanion=null
      p.companion?.close()
      p.link?.close()
      this.stop(forget?settingsLocale(p).tr('对端已移除配对','Peer removed pairing'):settingsLocale(p).tr('对端已断开连接','Peer disconnected'))
      if(forget)remember(p,null)
      p.updateStatusBar?.()
      return true
    }
    if(!this.paired){
      if(!this.link?.until||this.acknowledging)throw Error()
      if(!this.sender&&data.startsWith('key:')&&isSecret(data.slice(4))){
        this.pendingKey=data.slice(4)
        if(this.link.cloud){
          this.acknowledging=true
          signTicket(this.plugin.owner,this.pendingKey,'writer').then(ticket=>{
            if(this.closed)return
            this.channel.send('ok:'+ticket)
            this.connected()
          }).catch(()=>this.stop(t('连接已断开')))
          return true
        }
        this.channel.send('ok')
      }else if(!this.sender||!this.pendingKey)throw Error()
      else if(this.link.cloud){
        if(!data.startsWith('ok:')||!isSecret(data.slice(3)))throw Error()
        this.nextTicket=data.slice(3)
      }else if(data!=='ok')throw Error()
      this.connected()
      return true
    }
    if(!this.sender&&(data.startsWith('open:')||data.startsWith('hide:'))){
      const target=JSON.parse(data.slice(5))
      if(!validBoard(target))throw Error()
      const {id,legacy}=target,path=pathOf(id,legacy),p=this.plugin
      if(data.startsWith('hide:')){
        const peer=this.streams.get(path)
        if(peer){peer.remoteOpen=false;peer.board?.release()}
      }else{
        const b=p.boards.get(path)||new Board(p,id,legacy)
        p.boards.set(path,b)
        this.watch(b,true)
        const peer=this.streams.get(path)
        if(peer)peer.remoteOpen=true
      }
      return true
    }
    if(this.sender&&(data.startsWith('watch:')||data.startsWith('unwatch:'))){
      const target=JSON.parse(data.slice(data.indexOf(':')+1))
      if(!validBoard(target))throw Error()
      const {id,legacy}=target,path=pathOf(id,legacy)
      if(data.startsWith('unwatch:')){this.drop(path);return true}
      if(this.streams.has(path))return true
      const p=this.plugin
      const b=p.boards.get(path)||new Board(p,id,legacy)
      p.boards.set(path,b)
      const peer=this.stream(b)
      peer.supportsDraft=target.draftOnly===true
      if(validId(target.subscription))peer.subscription=target.subscription
      if(b.ready)peer.publish()
      else if(target.fresh===true&&!legacy&&!b.vault.getAbstractFileByPath(path))this.initializeNew(b,peer)
      else b.sync()
      return true
    }
    if(!this.sender&&['follow:on','follow:off'].includes(data)){
      this.follow=data==='follow:on'
      this.refresh()
      return true
    }
    if(this.sender&&data.startsWith('show:')){
      const target=JSON.parse(data.slice(5))
      if(!validBoard(target))throw Error()
      if(this.companion)this.showBoard(target)
      return true
    }
    if(data.startsWith('mathai:')){
      try{
        const packet=validateMathAiPacket(JSON.parse(data.slice(7)))
        receiveMathAiConfig(this,packet)
      }catch{
        try{this.channel.send('mathai-ack:failed')}catch{ /* Peer may have disconnected. */ }
      }
      return true
    }
    if(data.startsWith('mathai-ack:')){
      const {tr:label}=settingsLocale(this.plugin),status=data.slice(11),peer=peerLabel(this,label)
      if(status==='saved')new Notice(label(peer+' 已保存 LaTeX 识别配置',peer+' saved LaTeX recognition settings'))
      else if(status==='declined')new Notice(label(peer+' 已取消保存配置',peer+' declined the recognition settings'))
      else if(status==='failed')new Notice(label(peer+' 保存失败，请检查对方设备的 Obsidian 密钥存储',peer+' could not save settings. Check secret storage on that device.'))
      return true
    }
    return false
  }
  pushMathAiConfig(cfg){
    const {tr:label}=settingsLocale(this.plugin)
    if(!this.paired||!this.live||this.closed||this.channel?.readyState!=='open'){
      new Notice(label('请先连接已配对设备','Connect a paired device first'))
      return false
    }
    if(!this.peerInfo?.mathAiSync){
      new Notice(label('对端设备需要升级至 0.48.0 或更高版本才能接收配置','Update the other device to 0.48.0 or later to receive recognition settings'))
      return false
    }
    const packet=validateMathAiPacket(cfg)
    try{
      this.channel.send('mathai:'+JSON.stringify({...packet.cfg,key:packet.key}))
      new Notice(label('已发送到 '+peerLabel(this,label)+'，请在对方设备确认保存','Sent to '+peerLabel(this,label)+'. Confirm on that device to save.'))
      return true
    }catch{
      new Notice(label('发送配置失败，请重试','Could not send settings. Try again.'))
      return false
    }
  }
  async initializeNew(b,peer){
    // Only bootstrap a newly inserted, empty SVG. Never replace an existing file.
    const v=b.vault
    try{
      if(!v.getAbstractFileByPath(folder))await v.createFolder(folder)
      if(!peer.closed&&!v.getAbstractFileByPath(b.path))await v.create(b.path,encode([]))
    }catch{ /* A concurrent sync may have created it. sync() checks the file below. */ }
    if(!peer.closed)b.sync()
  }
  request(board){
    if(!this.live||!this.follow||this.sender||!board.ready||board.error||board.pending.length)return
    if([...board.views||[]].some(v=>v.active||v.textDialog))return
    this.channel.send('show:'+JSON.stringify({id:board.id,legacy:board.legacy}))
  }
  accompany(){
    if(!this.live||!this.sender||!this.paired||this.companion||this.plugin.companion)return
    const d=this.companion=currentDoc().body.createEl('dialog',{cls:'ii-companion'})
    this.plugin.companion=d
    const bar=d.createDiv({cls:'ii-companion-head'})
    const title=this.companionTitle=bar.createEl('span')
    title.textContent=tr('已连接 · 请在 Mac 选择画板','Connected · Select a board on Mac')
    const exit=bar.createEl('button')
    exit.textContent=tr('退出伴随','Exit companion')
    exit.onclick=()=>{if(!this.pad||this.pad.board.submit())d.close()}
    this.host=d.createDiv({cls:'ii-host'})
    this.bindCompanion(d)
    d.showModal()
    this.plugin.refreshSession?.()
    this.channel.send('follow:on')
  }
  bindCompanion(d){
    d.oncancel=e=>{
      if(this.pad?.textDialog?.open||this.pad?.active){e.preventDefault();return}
      if(this.pad&&!this.pad.board.submit())e.preventDefault()
    }
    d.onclose=()=>{
      window.clearTimeout(this.switchTimer)
      this.companion=null
      if(this.plugin.companion===d)this.plugin.companion=null
      this.plugin.refreshSession?.()
      this.pad?.unload()
      this.pad=null
      d.remove()
      if(this.live)this.channel.send('follow:off')
    }
  }
  showBoard(target,deadline=Date.now()+60000){
    window.clearTimeout(this.switchTimer)
    if(!this.companion?.open||!this.live)return
    const {id,legacy}=target
    const path=pathOf(id,legacy)
    const p=this.plugin,old=this.pad?.board
    const waiting=old&&(old.pending.length||[...old.views].some(v=>v.active||v.textDialog))
    if(waiting||!(p.app.vault.getAbstractFileByPath(path) instanceof TFile)){
      if(Date.now()>=deadline){
        this.companionTitle.textContent=tr('尚未切换 · 请完成保存和同步后重试','Finish saving and syncing, then try again')
        return
      }
      this.companionTitle.textContent=waiting?tr('等待编辑和保存完成','Waiting for edits to finish'):tr('等待画板文件同步','Waiting for board sync')
      this.switchTimer=window.setTimeout(()=>this.showBoard(target,deadline),400)
      return
    }
    if(this.pad?.board.path===path){
      this.companionTitle.textContent=tr('伴随模式 · 跟随 Mac','Companion · Following Mac')
      return
    }
    const b=p.boards.get(path)||new Board(p,id,legacy)
    p.boards.set(path,b)
    this.pad?.unload()
    const pad=this.pad=new Panel(this.host,b)
    pad.companion=true
    pad.load()
    pad.editing=true
    pad.draw()
    this.companionTitle.textContent=tr('伴随模式 · 跟随 Mac','Companion · Following Mac')
    const send=()=>{
      if(this.pad!==pad||!this.live||!this.companion?.open)return
      if(b.ready&&!b.error&&!b.pending.length)return
      else if(!b.error&&Date.now()<deadline)this.switchTimer=window.setTimeout(send,100)
      else this.companionTitle.textContent=tr('画板载入失败，请重试','Could not load board. Try again.')
    }
    send()
  }
  attach(channel){
    this.channel=channel
    channel.onclose=channel.onerror=()=>this.stop(t('连接已断开'))
    channel.onopen=()=>{
      if(this.closed)return
      window.clearTimeout(this.timer)
      this.live=true
      this.refresh()
      this.onlive?.()
      if(!this.link)this.connected()
    }
    let buffer=''
    channel.onmessage=e=>{
      if(this.closed)return
      try{
        if(typeof e.data!=='string'||e.data.length>16384||buffer.length+e.data.length>wireLimit+1)throw Error()
        if(!buffer&&this.control(e.data))return
        if(e.data==='!'){
          const frame=JSON.parse(buffer)
          buffer=''
          if(!validBoard(frame))throw Error()
          const path=pathOf(frame.id,frame.legacy)
          if(!this.paired)throw Error('pair')
          const peer=this.streams.get(path)
          if(peer)peer.receive(frame)
        }else{
          if(!e.data.startsWith('+'))throw Error()
          buffer+=e.data.slice(1)
        }
      }catch(err){console.warn('Sketchleaf sync error',err);this.stop(t('无效的画板数据，已断开'))}
    }
  }
  async local(){
    const pc=this.pc
    await pc.setLocalDescription(this.sender?await pc.createOffer():await pc.createAnswer())
    if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
      const timer=window.setTimeout(done,3500)
      function done(){
        window.clearTimeout(timer)
        pc.removeEventListener('icegatheringstatechange',onchange)
        resolve()
      }
      function onchange(){if(pc.iceGatheringState==='complete')done()}
      pc.addEventListener('icegatheringstatechange',onchange)
    })
    if(this.closed||!pc.localDescription)throw Error(t('会话已关闭'))
    return btoa(JSON.stringify({protocol:4,path:null,type:pc.localDescription.type,sdp:pc.localDescription.sdp,peer:localPeerInfo(this.plugin)}))
  }
  async remote(code){
    if(!code||code.length>64000)throw Error(t('设备连接数据不完整'))
    const {protocol,path,type,sdp,peer}=JSON.parse(atob(code.trim()))
    if(protocol!==4)throw Object.assign(Error(t('请将两端升级至 0.19.1 或更高版本')),{name:'VersionMismatch'})
    if(path!==null)throw Error(t('请在两端打开同一张画板'))
    if(type!==(this.sender?'answer':'offer')||typeof sdp!=='string'||!sdp.includes('m=application ')||/^m=(audio|video) /m.test(sdp))throw Error(t('连接信息不匹配'))
    if(peer&&typeof peer==='object'){
      const clean=s=>typeof s==='string'?s.replace(/[^\w .+-]/g,'').slice(0,24):''
      this.peerInfo={name:clean(peer.name),tablet:!!peer.tablet,version:clean(peer.version),decimal:peer.decimal===true,byeForget:peer.byeForget===true,mathAiSync:peer.mathAiSync===true}
    }
    await this.pc.setRemoteDescription({type,sdp})
  }
  stop(reason,flushClose=false){
    if(this.closed)return
    this.closed=true
    window.clearTimeout(this.switchTimer)
    if(this.link&&!this.paired&&this.plugin.qr&&this.link.closed)this.plugin.qr.close()
    if(this.companion)this.companionTitle.textContent=tr('连接已断开 · 本地书写','Disconnected · Drawing locally')
    const p=this.plugin
    if(this.link&&this.paired&&!this.intentional&&p.device?.auto&&p.options.live){
      window.clearTimeout(p.reconnect)
      p.reconnect=window.setTimeout(()=>connectDevice(p,p.device),3000)
    }
    window.clearTimeout(this.timer);window.clearTimeout(this.flush);window.clearTimeout(this.retry)
    if(this.companion&&!this.intentional)p.resumeCompanion=this
    for(const path of this.streams.keys())this.drop(path)
    this.live=false
    const pc=this.pc
    if(flushClose)window.setTimeout(()=>{pc.close()},80)
    else pc.close()
    if(this.plugin.session===this)this.plugin.session=null
    this.refresh()
    this.onlive=null
    if(reason)new Notice(reason)
  }
}
class BoardStream {
  constructor(session,path){
    this.session=session
    this.sent=new Set()
    this.plugin=session.plugin
    this.path=path
    this.sender=session.sender
    this.channel=session.channel
    this.live=true
    this.link=session.link
    this.stop=reason=>session.stop(reason)
  }
  get board(){return this.plugin.boards.get(this.path)}
  receive(frame){
    const b=this.board
    if(this.closed||!b)return
    if(frame.subscription&&frame.subscription!==this.subscription)return
    const draft=parseFrame({height:640,lines:frame.draft||[]})
    if(!this.sender&&frame.draftOnly===true){
      // A deferred initial snapshot must still run after an active local edit.
      if(!this.lines||this.retry)return
      this.draft=draft
      this.paintDraft(b)
      return
    }
    window.clearTimeout(this.retry)
    this.retry=null
    if(this.sender){
      if(!b.ready)return
      this.draft=draft
      if(frame.edit){
        const delta=validateEdit(frame.edit)
        this.received=delta.op
        if(!b.applied.has(delta.op)){
          delta.stream=this.subscription
          b.applied.add(delta.op)
          if(b.applied.size>2048)b.applied.delete(b.applied.values().next().value)
          b.change(delta,false,!!this.subscription&&!delta.remove.length)
        }else this.publish()
      }else this.paintDraft(b)
      return
    }
    // The data channel is reliable and ordered. Apply each splice exactly
    // once even if the initial snapshot must wait for a local edit to finish.
    this.incremental=!!this.subscription&&frame.subscription===this.subscription
    let lines=parseFrame(frame)
    if(frame.splice!==undefined){
      const base=this.wireLines
      const {start,remove,revision}=frame.splice
      if(!this.incremental||!base||revision!==this.revision||
        !Number.isSafeInteger(start)||!Number.isSafeInteger(remove)||start<0||remove<0||
        start+remove>base.length||base.length-remove+lines.length>25000)throw Error('Invalid board splice')
      lines=Object.assign(base.slice(0,start).concat(lines,base.slice(start+remove)),{height:lines.height})
      checkStrokeIds(lines)
    }
    this.wireLines=lines
    this.revision=(this.revision||0)+1
    this.accept(frame,lines,draft)
  }
  paintDraft(b){
    if(b.inking)return
    for(const v of b.views){
      if(v.dialog?.open)continue
      if(v.preview)v.preview()
      else v.paint?.()
    }
  }
  accept(frame,lines,draft){
    const b=this.board
    if(this.closed||!b)return
    if(!this.lines&&(b.pending.length||[...b.views].some(v=>v.active||v.textDialog))){
      this.retry=window.setTimeout(()=>this.accept(frame,lines,draft),50)
      return
    }
    this.retry=null
    b.newLocal=false
    b.ready=true
    this.lines=lines
    this.draft=draft
    this.saving=frame.saving
    this.saveError=frame.error
    this.ack=frame.ack
    this.received=frame.received
    b.join(this)
    b.release()
    b.refreshViews()
  }
  nextEdit(board){
    if(this.sent.size>=(this.incremental?32:1))return
    return board.outbox.find(d=>!this.sent.has(d.op))
  }
  sendNext(board){
    if(this.nextEdit(board))this.publish()
  }
  committed(batch){
    // A newer stroke may already be queued while this batch is saving.
    // Only advance through operations sent on this subscription.
    if(!this.sender||!this.subscription)return
    for(const delta of batch)if(delta.stream===this.subscription)this.ack=delta.op
  }
  snapshot(packet,b){
    const lines=b.committedLines,base=this.wireLines
    const compat=!this.session.peerInfo?.decimal
    let slice=lines
    Object.assign(packet,{height:lines.height||640,saving:!!b.pending.length,error:!!b.error})
    if(!b.pending.length&&!b.error)this.ack=this.received
    packet.ack=this.ack
    if(this.subscription){
      packet.received=this.received
      if(base){
        let start=0,tail=0
        const limit=Math.min(base.length,lines.length)
        while(start<limit&&base[start]===lines[start])start++
        while(tail<limit-start&&base[base.length-1-tail]===lines[lines.length-1-tail])tail++
        packet.splice={start,remove:base.length-start-tail,revision:this.revision}
        slice=lines.slice(start,lines.length-tail)
      }
      this.wireLines=lines
      this.revision=(this.revision||0)+1
    }
    packet.lines=compat?quantizeLines(slice):slice
  }
  publish(draftOnly=false){
    if(!draftOnly)this.snapshotNeeded=true
    if(!this.live||this.flush||this.closed)return
    this.flush=window.setTimeout(()=>{
      this.flush=null
      if(this.closed)return
      if(this.channel.bufferedAmount>128000){this.publish(true);return}
      try{
        const b=this.board
        if(!b?.ready||!this.sender&&(!this.lines||!b.views.size&&!b.outbox.length))return
        const draft=[]
        // Never include a local gesture in a control or commit packet.
        const packet={id:b.id,legacy:b.legacy,draft}
        if(this.sender&&this.subscription)packet.subscription=this.subscription
        if(this.sender&&this.supportsDraft&&!this.snapshotNeeded){
          if(!draft.length&&!this.sentDraft)return
          packet.draftOnly=true
        }else if(this.sender){
          this.snapshotNeeded=false
          this.snapshot(packet,b)
        }else{
          const edit=this.nextEdit(b)
          if(edit){
            packet.edit=this.session.peerInfo?.decimal?edit:{...edit,add:quantizeLines(edit.add)}
            this.sent.add(edit.op)
          }else if(!draft.length&&!this.sentDraft)return
        }
        this.sentDraft=!!draft.length
        const frame=JSON.stringify(packet).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
        if(frame.length>wireLimit)return this.stop(t('画板超出实时编辑容量，仍可使用文件同步'))
        for(let i=0;i<frame.length;i+=12000)this.channel.send('+'+frame.slice(i,i+12000))
        this.channel.send('!')
        if(!this.sender)this.sendNext(b)
      }catch{this.stop(t('实时发送中断'))}
    },35)
  }
}
