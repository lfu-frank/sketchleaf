// Only the desktop opens a temporary listener. The tablet uses Obsidian's native HTTP client.
const pairingPreference='sketchleaf:pairing-method'
function pairingMethod(p){
  const choice=p.app.loadLocalStorage?.(pairingPreference)
  return choice==='worker'&&(p.owner||p.app.secretStorage)?choice:'lan'
}
function privateIPv4(ip){
  if(typeof ip!=='string'||!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip))return false
  const parts=ip.split('.').map(Number)
  const [a,b]=parts
  return parts.join('.')===ip&&parts.every(n=>n<=255)&&
    (a===10||a===172&&b>=16&&b<=31||a===192&&b===168)
}
function validLan(value){
  if(typeof value!=='string')return false
  const [ip,port,...extra]=value.split(':')
  return !extra.length&&privateIPv4(ip)&&/^\d{5}$/.test(port)&&Number(port)>=49152&&Number(port)<=65535
}
function lanAddresses(){
  if(!require('obsidian').Platform?.isDesktopApp)return []
  const interfaces=require('os').networkInterfaces()
  return Object.entries(interfaces).filter(([name])=>!/^(utun|tun|tap|veth|docker|vmnet|bridge|awdl|llw|tailscale)/i.test(name))
    .flatMap(([,list])=>list||[]).filter(v=>!v.internal&&privateIPv4(v.address)).map(v=>v.address)
}
function lanTarget(p){
  const addresses=lanAddresses()
  const preferred=p.app.loadLocalStorage?.('sketchleaf:lan-ip')
  const ip=addresses.includes(preferred)?preferred:addresses[0]
  if(!ip)return
  return ip+':'+(49152+crypto.getRandomValues(new Uint16Array(1))[0]%16384)
}
// Request authentication is independent of the AES-GCM key. Never put the key in HTTP headers or paths.
async function lanRequest(link,body){
  const envelope=JSON.stringify([Date.now(),uid(),body||''])
  const mac=hexText(await crypto.subtle.sign('HMAC',link.auth,utf8.encode(envelope)))
  let timer
  try{
    const res=await Promise.race([
      require('obsidian').requestUrl({url:'http://'+link.lan+'/sketchleaf/v1',method:'POST',
        contentType:'text/plain',body:mac+envelope,throw:false}),
      new Promise((_,reject)=>{timer=window.setTimeout(()=>reject(Error('LAN timeout')),5000)})
    ])
    if(res.status!==200||res.text.length>100000)throw Error('LAN unavailable')
    return res.text
  }finally{window.clearTimeout(timer)}
}
function listenLan(target,auth){
  if(!require('obsidian').Platform?.isDesktopApp||!validLan(target))throw Error('Invalid LAN target')
  const [ip,port]=target.split(':')
  const http=require('http'),nodeCrypto=require('crypto')
  const recent=new Set()
  let count=0,minute=0
  const box={request:'',reply:''}
  const server=http.createServer({maxHeaderSize:4096,requestTimeout:5000,headersTimeout:5000},(req,res)=>{
    res.setHeader('Connection','close')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','text/plain')
    const reject=()=>{res.writeHead(403);res.end()}
    const now=Math.floor(Date.now()/60000)
    if(now!==minute){minute=now;count=0}
    if(!privateIPv4(req.socket.remoteAddress)||req.method!=='POST'||req.url!=='/sketchleaf/v1'||
      req.headers.host!==target||req.headers.origin||++count>360)return reject()
    let data=''
    req.setEncoding('utf8')
    req.on('error',()=>res.destroy())
    req.on('data',chunk=>{data+=chunk;if(data.length>101000)req.destroy()})
    req.on('end',()=>{
      try{
        const tag=data.slice(0,64),payload=data.slice(64)
        if(!/^[0-9a-f]{64}$/.test(tag)||recent.has(tag))return reject()
        const expected=nodeCrypto.createHmac('sha256',auth).update(payload).digest()
        if(!nodeCrypto.timingSafeEqual(expected,hexBytes(tag)))return reject()
        const [at,nonce,body]=JSON.parse(payload)
        if(!Number.isSafeInteger(at)||Math.abs(Date.now()-at)>180000||!validId(nonce)||
          typeof body!=='string'||body.length>100000)return reject()
        recent.add(tag)
        if(recent.size>2048)recent.delete(recent.values().next().value)
        if(body)box.request=body
        res.end(box.reply)
      }catch{reject()}
    })
  })
  server.maxConnections=12
  server.setTimeout(5000,socket=>socket.destroy())
  box.close=()=>{box.closed=true;server.close();server.closeAllConnections?.();box.request=box.reply=''}
  box.ready=new Promise((resolve,reject)=>{
    server.on('error',reject)
    server.listen(Number(port),ip,()=>{if(box.closed)server.close();resolve()})
  })
  return box
}
