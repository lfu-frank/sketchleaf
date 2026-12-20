// Bridge Chrome's synthetic Obsidian host to the desktop's actual Node listener.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
module.exports=async function testLan(page){
  const api=vm.runInNewContext(fs.readFileSync(__dirname+'/src/lan.js','utf8')+'\n;({lanAddresses,listenLan})',{
    require:name=>name==='obsidian'?{Platform:{isDesktopApp:true}}:require(name),
    validId:s=>/^[a-f0-9]{24}$/.test(s),hexBytes:s=>Buffer.from(s,'hex')
  })
  const ip=api.lanAddresses()[0]
  assert.ok(ip,'A private address is required for the LAN integration test')
  let box,target,count=0
  await page.exposeFunction('startLan',async(address,key)=>{
    assert.equal(address.split(':')[0],ip)
    target=address
    box=api.listenLan(address,Uint8Array.from(key))
    await box.ready
  })
  await page.exposeFunction('stopLan',()=>box.close())
  await page.exposeFunction('testPost',async({url,body},reply)=>{
    assert.equal(url,'http://'+target+'/sketchleaf/v1')
    assert.doesNotMatch(body,/sdp|candidate|ink-v3/)
    box.reply=reply
    const send=data=>fetch(url,{method:'POST',body:data,redirect:'error',signal:AbortSignal.timeout(2500)})
    if(count===0)assert.equal((await send('0'.repeat(64)+body.slice(64))).status,403)
    const res=await send(body)
    assert.equal(res.status,200)
    if(count++===0)assert.equal((await send(body)).status,403)
    return {status:res.status,text:await res.text(),request:box.request}
  })
  try{
    await page.evaluate(ip=>{
      const base=window.require,original=listenLan
      window.restoreLan=()=>{window.require=base;listenLan=original}
      let box
      listenLan=(target,key)=>box={request:'',reply:'',ready:startLan(target,[...key]),close:()=>stopLan()}
      window.require=name=>name==='os'?{networkInterfaces:()=>({en0:[{address:ip}]})}:{
        ...base(name),Platform:{isDesktopApp:true},requestUrl:async opts=>{
          const response=await testPost(opts,box.reply)
          box.request=response.request
          return response
        }}
      for(const bad of ['127.0.0.1:50000','8.8.8.8:50000','10.0.0.1:80','10.0.0.1:50000/path','172.32.1.2:50000','192.168.01.1:50000'])
        if(validLan(bad))throw Error('invalid target')
      window.lanMail=[...mail.values()].map(x=>x.data).join()
      reader.app.saveLocalStorage(pairingPreference,null)
      deviceDialog(reader)
      const c=reader.qr.querySelector('canvas')
      const url=new URL(jsQR(c.getContext('2d').getImageData(0,0,c.width,c.height).data,c.width,c.height).data)
      const args=Object.fromEntries(url.searchParams)
      if(url.hostname!=='sketchleaf-lan'||!validLan(args.lan)||args.cloud)throw Error('LAN QR')
      window.lanInvite=args.key
      deviceDialog(writer,args)
      writer.qr.querySelector('.mod-cta').click()
    },ip)
    const connected=()=>page.waitForFunction(()=>reader.session?.paired&&writer.session?.paired&&viewer.board.mirror,null,{timeout:20000})
    await connected()
    assert.ok(box.closed)
    const first=count
    await page.evaluate(()=>{
      const a=localDevice(reader),b=localDevice(writer)
      if(!a.lan||a.lan!==b.lan||a.key!==b.key||a.key===lanInvite||!a.auto||!b.auto)throw Error('LAN pairing persistence')
      writer.session.stop()
      reader.session.stop()
    })
    await connected()
    assert.ok(count>first&&box.closed)
    await page.evaluate(()=>{
      if(lanMail!==[...mail.values()].map(x=>x.data).join())throw Error('LAN wrote vault mail')
      disconnect(reader,true)
    })
    await page.waitForFunction(()=>!writer.session&&!reader.session&&!localDevice(writer))
    console.log('PASS LAN QR, real HTTP authentication, replay rejection, WebRTC, listener cleanup, automatic reconnect and no vault signaling')
  }finally{
    box?.close()
    await page.evaluate(()=>window.restoreLan?.())
  }
}
