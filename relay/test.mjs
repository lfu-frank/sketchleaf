import worker,{Room} from './worker.mjs'
import {createHmac,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const storage=new Map()
storage.put=storage.set
storage.setAlarm=async time=>{storage.alarm=time}
const room=new Room({storage})
const SIGNAL_KEY=randomBytes(32).toString('hex')
const ticket=role=>'Bearer '+createHmac('sha256',Buffer.from(SIGNAL_KEY,'hex')).update(role+':'+'a'.repeat(64)).digest('hex')
const env={SIGNAL_KEY,LIMITER:{limit:()=>({success:true})},ROOMS:{get:()=>room,idFromName:name=>name}}
const url='https://example.test/v2/'+'a'.repeat(64)+'/writer'
const body=JSON.stringify({iv:'a'.repeat(16),data:'abc='})
const send=(method='GET',data,uri=url,authorization=ticket(method==='PUT'?'writer':'viewer'))=>worker.fetch(new Request(uri,{method,body:data,headers:{authorization,'content-length':String(data?.length||0)}}),env)
assert.equal((await send('GET',undefined,url,'')).status,401)
assert.equal((await send('GET',undefined,url,ticket('writer'))).status,403)
assert.equal((await send('GET',undefined,url.replace('a'.repeat(64),'b'.repeat(64)))).status,403)
assert.equal((await send()).status,404)
assert.equal((await send('PUT','plain')).status,400)
assert.equal((await send('PUT',body)).status,204)
assert.equal(await (await send()).text(),body)
assert.equal((await send('GET',undefined,url.replace('writer','viewer'),ticket('writer'))).status,404)
assert.ok(storage.alarm>Date.now())
storage.get('writer').expires=0
await room.alarm()
assert.equal(storage.size,0)
env.LIMITER.limit=()=>({success:false})
assert.equal((await send()).status,429)
console.log('PASS optional relay routing, expiry and envelope validation')
