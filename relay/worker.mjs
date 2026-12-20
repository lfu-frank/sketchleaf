// Verify scoped, room-specific capabilities before allocating any storage.
const response=(status,body=null)=>new Response(body,{status,headers:{'Cache-Control':'no-store'}})
const bytes=hex=>Uint8Array.from(hex.match(/../g),s=>parseInt(s,16))
const valid=s=>/^[0-9a-f]{64}$/.test(s)
export default {
  async fetch(request,env){
    const {pathname}=new URL(request.url)
    if(pathname==='/health'&&request.method==='GET')return response(200,'sketchleaf-v2')
    const match=pathname.match(/^\/v2\/([0-9a-f]{64})\/(viewer|writer)$/)
    if(!match)return response(404)
    if(!['GET','PUT'].includes(request.method))return response(405)
    const ip=request.headers.get('CF-Connecting-IP')||'local'
    if(!(await env.LIMITER.limit({key:ip})).success)return response(429)
    if(!valid(env.SIGNAL_KEY))return response(503)
    const [,room,slot]=match
    const role=request.method==='PUT'?slot:slot==='viewer'?'writer':'viewer'
    const ticket=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1]
    if(!ticket)return response(401)
    const key=await crypto.subtle.importKey('raw',bytes(env.SIGNAL_KEY),{name:'HMAC',hash:'SHA-256'},false,['verify'])
    const ok=await crypto.subtle.verify('HMAC',key,bytes(ticket),new TextEncoder().encode(role+':'+room))
    if(!ok)return response(403)
    return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request)
  }
}
export class Room {
  constructor(ctx){this.storage=ctx.storage}
  async fetch(request){
    const key=new URL(request.url).pathname.split('/').pop()
    if(request.method==='GET'){
      const msg=await this.storage.get(key)
      return msg?.expires>Date.now()?response(200,msg.body):response(404)
    }
    const length=Number(request.headers.get('content-length'))
    if(!(length>0&&length<=100000))return response(413)
    const body=await request.text()
    if(!/^\{"iv":"[A-Za-z0-9+/]{16}","data":"[A-Za-z0-9+/]+=*"\}$/.test(body))return response(400)
    const expires=Date.now()+180000
    await this.storage.put(key,{expires,body})
    await this.storage.setAlarm(expires)
    return response(204)
  }
  async alarm(){
    for(const key of ['viewer','writer']){
      const msg=await this.storage.get(key)
      if(!msg)continue
      if(msg.expires<=Date.now())await this.storage.delete(key)
      else await this.storage.setAlarm(msg.expires)
    }
  }
}
