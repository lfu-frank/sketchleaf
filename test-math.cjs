// Network-free provider contract tests. Never access the user's settings.
module.exports=async()=>{
  const keys=new Map(),store=new Map()
  const plugin={app:{loadLocalStorage:k=>store.get(k),saveLocalStorage:(k,v)=>store.set(k,v),
    secretStorage:{getSecret:k=>keys.get(k),setSecret:(k,v)=>keys.set(k,v)}}}
  const vision={url:'https://vision.invalid/v1/chat/completions',model:'qwen3.5-flash'}
  store.set(mathAiConfigKey,JSON.stringify(vision))
  keys.set(mathAiSecretId,'fixture')
  if(loadMathAiConfig(plugin)?.provider!=='vision')throw Error('legacy config missing')
  saveMathAiConfig(plugin,vision,'')
  const original=window.require
  const strokes=[{points:[[10,15],[50,45]]},{points:[[50,15],[10,45]]}]
  try{
    let request
    window.require=id=>({...original(id),requestUrl:async req=>{
      request=req
      const body=req.headers.app_id?{latex_styled:'X^{2}'}:{choices:[{message:{content:'$$x$$'}}]}
      return {status:200,text:JSON.stringify(body)}
    }})
    const tex=await recognizeMathWithAI(loadMathAiConfig(plugin),strokes)
    const body=JSON.parse(request.body)
    if(tex!=='x'||request.headers.Authorization!=='Bearer fixture'||body.enable_thinking!==false||body.reasoning_effort!==undefined||
      !body.messages[0].content[1].image_url.url.startsWith('data:image/png'))throw Error('vision request')
    const gem=mathAiPresets.find(p=>p.id==='gemini-lite')
    saveMathAiConfig(plugin,{provider:'vision',url:gem.url,model:gem.model},'gem-key')
    if(matchMathPreset(loadMathAiConfig(plugin))!=='gemini-lite')throw Error('preset match failed')
    const probe=await testMathAiConfig(loadMathAiConfig(plugin))
    const gemBody=JSON.parse(request.body)
    if(probe.tex!=='x'||gemBody.reasoning_effort!==undefined||gemBody.enable_thinking!==undefined||gemBody.max_tokens!==1024)throw Error('gemini request payload mismatch')
    // GPT-5.4 Nano uses max_completion_tokens and omits custom temperature.
    saveMathAiConfig(plugin,{provider:'vision',url:'https://api.openai.com/v1/chat/completions',model:'gpt-5.4-nano'},'oai-key')
    if(matchMathVendor(loadMathAiConfig(plugin))!=='openai')throw Error('openai vendor match failed')
    await recognizeMathWithAI(loadMathAiConfig(plugin),strokes)
    const gpt5Body=JSON.parse(request.body)
    if(gpt5Body.max_completion_tokens!==1024||gpt5Body.max_tokens!==undefined||gpt5Body.temperature!==undefined)throw Error('gpt-5 payload mismatch')
    if(!isLocalMathEndpoint({provider:'vision',url:'http://localhost:11434/v1/chat/completions',model:'qwen2.5vl:7b'})||isLocalMathEndpoint(loadMathAiConfig(plugin)))throw Error('localhost detection')
    let rejected=false
    try{validateMathAiPacket({provider:'vision',url:'https://user:pass@example.com/v1',model:'m'})}catch{rejected=true}
    if(!rejected)throw Error('credentialed URL accepted')
    saveMathAiConfig(plugin,{...vision,url:'https://other.invalid'},'')
    if(loadMathAiConfig(plugin).key)throw Error('key leaked across endpoints')
    saveMathAiConfig(plugin,{provider:'mathpix',appId:'abc'},'sample-key')
    const result=await recognizeMathWithAI(loadMathAiConfig(plugin),strokes)
    if(result!=='X^{2}'||request.url!=='https://api.mathpix.com/v3/strokes'||request.headers.Authorization||
      request.headers.app_id!=='abc'||request.headers.app_key!=='sample-key'||store.get(mathAiConfigKey).includes('sample-key')||
      JSON.stringify(JSON.parse(request.body).strokes.strokes)!==JSON.stringify({x:[[10,50],[50,10]],y:[[15,45],[15,45]]}))throw Error('Mathpix contract')
    // Encrypted paired peer config push: accept, decline, and legacy peer guard (zero vault writes).
    const keysB=new Map(),storeB=new Map()
    const pluginA={app:plugin.app,boards:new Map(),manifest:{version:'0.48.0'}}
    const pluginB={app:{loadLocalStorage:k=>storeB.get(k),saveLocalStorage:(k,v)=>storeB.set(k,v),
      secretStorage:{getSecret:k=>keysB.get(k),setSecret:(k,v)=>keysB.set(k,v)}},boards:new Map(),manifest:{version:'0.48.0'}}
    const notices=window.__notices=[]
    let a,b
    try{
      saveMathAiConfig(pluginA,{provider:'vision',url:gem.url,model:'gemini-3.5-flash-lite'},'secret-gemini-xyz')
      a=new Mirror({plugin:pluginA,path:null},true)
      b=new Mirror({plugin:pluginB,path:null},false)
      await b.remote(await a.local())
      await a.remote(await b.local())
      await new Promise((res,rej)=>{
        const t=setTimeout(()=>rej(Error('mathai loopback timeout')),4000)
        const check=()=>{if(a.paired&&b.paired){clearTimeout(t);res()}else setTimeout(check,20)}
        check()
      })
      if(!a.peerInfo?.mathAiSync||!b.peerInfo?.mathAiSync)throw Error('mathAiSync capability missing')
      if(!a.pushMathAiConfig(loadMathAiConfig(pluginA)))throw Error('pushMathAiConfig failed')
      await new Promise((res,rej)=>{
        const t=setTimeout(()=>rej(Error('mathAiDialog timeout')),3000)
        const check=()=>{if(pluginB.mathAiDialog?.open){clearTimeout(t);res()}else setTimeout(check,15)}
        check()
      })
      if(pluginB.mathAiDialog.innerText.includes('secret-gemini-xyz'))throw Error('raw API key leaked in confirmation dialog')
      pluginB.mathAiDialog.querySelector('.mod-cta').click()
      await new Promise((res,rej)=>{
        const t=setTimeout(()=>rej(Error('mathai-ack saved timeout')),3000)
        const check=()=>{if(notices.some(n=>n.includes('已保存 LaTeX 识别配置'))){clearTimeout(t);res()}else setTimeout(check,15)}
        check()
      })
      const synced=loadMathAiConfig(pluginB)
      if(synced?.model!=='gemini-3.5-flash-lite'||synced?.key!=='secret-gemini-xyz'||storeB.get(mathAiConfigKey).includes('secret-gemini-xyz'))throw Error('peer config save mismatch')
      // Decline path keeps existing config untouched.
      saveMathAiConfig(pluginA,{provider:'vision',url:'https://api.openai.com/v1/chat/completions',model:'gpt-4o-mini'},'other-key')
      a.pushMathAiConfig(loadMathAiConfig(pluginA))
      await new Promise((res,rej)=>{
        const t=setTimeout(()=>rej(Error('decline dialog timeout')),3000)
        const check=()=>{if(pluginB.mathAiDialog?.open){clearTimeout(t);res()}else setTimeout(check,15)}
        check()
      })
      pluginB.mathAiDialog.close()
      await new Promise((res,rej)=>{
        const t=setTimeout(()=>rej(Error('mathai-ack declined timeout')),3000)
        const check=()=>{if(notices.some(n=>n.includes('已取消保存配置'))){clearTimeout(t);res()}else setTimeout(check,15)}
        check()
      })
      if(loadMathAiConfig(pluginB)?.model!=='gemini-3.5-flash-lite')throw Error('declined config overwrote existing')
      // Legacy peer guard blocks push without disconnecting.
      a.peerInfo.mathAiSync=false
      if(a.pushMathAiConfig(loadMathAiConfig(pluginA))||a.closed||b.closed)throw Error('legacy peer guard failed')
    }finally{
      a?.stop();b?.stop()
      delete window.__notices
    }
    saveMathAiConfig(plugin,null,'')
    if(loadMathAiConfig(plugin)||keys.get(mathAiSecretId))throw Error('clear AI settings')

    // --- P0: MathJax 3 + #MJX-SVG-global-cache integration & hit-box alignment test ---
    const origMathJax=window.MathJax
    const cacheHost=document.createElementNS('http://www.w3.org/2000/svg','svg')
    cacheHost.id='MJX-SVG-global-cache'
    const cacheDefs=document.createElementNS('http://www.w3.org/2000/svg','defs')
    const glyphPath=document.createElementNS('http://www.w3.org/2000/svg','path')
    glyphPath.id='MJX-1-TEX-S3-7B'
    glyphPath.setAttribute('d','M120 100 L60 500 L120 900 L180 900 L120 500 L180 100 Z')
    cacheDefs.appendChild(glyphPath)
    cacheHost.appendChild(cacheDefs)
    document.body.appendChild(cacheHost)
    const mjSeen=[]
    window.MathJax={
      tex2svg(tex){
        mjSeen.push(tex)
        const wrap=document.createElement('span')
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
        svg.setAttribute('viewBox','0 0 1200 600')
        svg.setAttribute('width','8ex')
        svg.setAttribute('height','4ex')
        const g=document.createElementNS('http://www.w3.org/2000/svg','g')
        g.setAttribute('fill','currentColor')
        const use=document.createElementNS('http://www.w3.org/2000/svg','use')
        use.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#MJX-1-TEX-S3-7B')
        g.appendChild(use)
        svg.appendChild(g)
        wrap.appendChild(svg)
        return wrap
      }
    }
    try{
      mathImgCache.clear()
      // 1. prepareMathJaxTex wraps top-level multi-line equations in \begin{gathered}, preserves \begin{cases} and single-line equations.
      if(prepareMathJaxTex('a + b = c \\\\ x + y = z')!=='\\begin{gathered}a + b = c \\\\ x + y = z\\end{gathered}')throw Error('prepareMathJaxTex failed on \\\\')
      if(prepareMathJaxTex('a = 1\nb = 2')!=='\\begin{gathered}a = 1 \\\\ b = 2\\end{gathered}')throw Error('prepareMathJaxTex failed on newline')
      const casesTex='\\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}'
      if(prepareMathJaxTex(casesTex)!==casesTex)throw Error('prepareMathJaxTex double-wrapped cases')
      if(prepareMathJaxTex('x^{2} + 1')!=='x^{2} + 1')throw Error('prepareMathJaxTex altered single-line')
      // 2. getMathImage inlines #MJX-1-TEX-S3-7B from global cache, replaces currentColor, and decodes cleanly as a real SVG data URL in Chromium!
      const loaded=await new Promise((res,rej)=>{
        const timer=setTimeout(()=>rej(Error('MathJax SVG Image onload timeout')),3000)
        const hit=getMathImage('\\left\\{ a \\right\\}','#2563eb',32,()=>{clearTimeout(timer);res(true)})
        if(hit){clearTimeout(timer);res(true)}
      })
      const cachedMj=getMathImage('\\left\\{ a \\right\\}','#2563eb',32)
      if(!loaded||!cachedMj?.ready||cachedMj.failed||!cachedMj.img.naturalWidth)throw Error('MathJax SVG data URI failed to decode')
      const decodedSvg=decodeURIComponent(cachedMj.img.src.split(',')[1]||'')
      if(!decodedSvg.includes('xmlns:xlink')||!decodedSvg.includes('MJX-1-TEX-S3-7B')||!decodedSvg.includes('M120 100')||!decodedSvg.includes('#2563eb'))throw Error('MathJax SVG glyph inlining or color substitution failed')
      // 3. paintMath draws real pixels using MathJax image; collectMathHits stays dry (0 pixels) and stays inside rendered box.
      const mjCv=document.createElement('canvas');mjCv.width=260;mjCv.height=100
      const mjCtx=mjCv.getContext('2d')
      const mjHits=collectMathHits(mjCtx,'\\left\\{ a \\right\\}',32,20,10,cachedMj.w,cachedMj.h)
      if(mjCtx.getImageData(0,0,260,100).data.some(v=>v!==0))throw Error('collectMathHits painted during MathJax test')
      if(!mjHits.length||mjHits.some(h=>h.x<18||h.y<8||h.x>20+cachedMj.w+12))throw Error('MathJax hit boxes misaligned')
      paintMath(mjCtx,{latex:'\\left\\{ a \\right\\}',size:32,points:[[20,10],[20+cachedMj.w,10+cachedMj.h]]},'#2563eb')
      if(!mjCtx.getImageData(0,0,260,100).data.some(v=>v!==0))throw Error('paintMath with MathJax drew zero pixels')
      // Trigger multi-line through getMathImage to confirm wrapped tex reached MathJax.tex2svg.
      getMathImage('a=1 \\\\ b=2','#111827',32)
      if(!mjSeen.includes('\\begin{gathered}a=1 \\\\ b=2\\end{gathered}'))throw Error('MathJax did not receive gathered wrapper for multi-line')
    }finally{
      window.MathJax=origMathJax
      cacheHost.remove()
      mathImgCache.clear()
    }

    // --- P1: deleteMathRange & insertMathRange edge matrix ---
    if(deleteMathRange('x^{2} + 1',{start:3,end:4})!=='x + 1')throw Error('delete braced superscript failed')
    if(deleteMathRange('x_{i} + y',{start:3,end:4})!=='x + y')throw Error('delete braced subscript failed')
    if(deleteMathRange('x^2 + 1',{start:2,end:3})!=='x + 1')throw Error('delete unbraced superscript failed')
    if(deleteMathRange('a = 1 \\\\ b = 2',{start:9,end:14})!=='a = 1')throw Error('delete trailing line left dangling \\\\')
    if(deleteMathRange('x',{start:0,end:1})!=='')throw Error('full delete failed')
    if(insertMathRange('a + b',{start:4,end:5},'before','2')!=='a + 2 b')throw Error('insert before failed')
    if(insertMathRange('x^{2}',{start:3,end:4},'after','+ 1')!=='x^{2 + 1}')throw Error('insert inside braces failed')

    // --- P1: guessLocalMathChar 35-symbol noisy handwriting benchmark & complex expression rejection ---
    const jitter=(strokes,dx,dy,sc,seed)=>{
      let s=seed
      const rnd=()=>{s=(s*1664525+1013904223)>>>0;return (s/4294967296)-0.5}
      return strokes.map(pts=>({points:pts.map(([x,y])=>[dx+x*sc+rnd()*4.5,dy+y*sc+rnd()*4.5])}))
    }
    const benchSamples=[
      ['0',[[[50,12],[24,50],[50,88],[76,50],[50,12]]]],
      ['1',[[[50,10],[50,90]]]],
      ['2',[[[24,30],[48,12],[74,28],[66,52],[22,86],[80,86]]]],
      ['3',[[[26,20],[58,12],[76,30],[44,48],[78,68],[56,88],[24,80]]]],
      ['4',[[[64,14],[64,88]],[[58,12],[20,62],[82,62]]]], // intentionally swapped stroke order!
      ['5',[[[76,14],[30,14],[26,46],[62,44],[78,68],[52,88],[24,80]]]],
      ['6',[[[68,14],[34,36],[22,68],[48,88],[76,68],[54,48],[24,64]]]],
      ['7',[[[22,16],[78,16],[40,88]]]],
      ['8',[[[52,14],[26,30],[52,50],[78,70],[50,88],[24,70],[50,50],[74,30],[52,14]]]],
      ['9',[[[74,34],[48,14],[24,32],[46,54],[74,36],[64,88]]]],
      ['a',[[[74,30],[46,20],[22,44],[42,78],[74,50],[74,24],[74,80]]]],
      ['b',[[[24,8],[24,88],[28,50],[58,36],[80,58],[58,86],[26,84]]]],
      ['c',[[[78,74],[46,84],[22,48],[48,14],[78,24]]]], // intentionally reversed stroke direction!
      ['d',[[[72,42],[44,32],[22,56],[44,84],[74,64],[74,10],[74,86]]]],
      ['e',[[[24,52],[78,50],[72,26],[44,20],[22,48],[46,82],[80,74]]]],
      ['f',[[[22,46],[68,46]],[[74,16],[52,10],[40,34],[40,88]]]], // swapped stroke order
      ['h',[[[26,10],[26,86],[30,48],[58,38],[76,56],[76,86]]]],
      ['i',[[[50,16],[50,20]],[[50,36],[50,86]]]], // dot drawn before stem
      ['k',[[[26,10],[26,88]],[[76,34],[28,58],[78,86]]]],
      ['m',[[[14,82],[16,32],[32,26],[48,46],[48,82],[52,40],[68,26],[86,46],[86,82]]]],
      ['n',[[[24,84],[24,30],[48,22],[74,42],[74,84]]]],
      ['p',[[[26,22],[26,94],[28,36],[58,22],[78,44],[56,66],[28,62]]]],
      ['r',[[[28,84],[28,30],[44,24],[74,28]]]],
      ['s',[[[76,22],[44,14],[24,30],[50,50],[78,68],[54,86],[22,78]]]],
      ['t',[[[22,38],[72,38]],[[46,12],[46,78],[64,86]]]],
      ['u',[[[24,24],[24,72],[48,84],[74,72],[74,24]]]],
      ['v',[[[22,22],[50,84],[78,22]]]],
      ['w',[[[12,24],[30,82],[50,36],[70,82],[88,24]]]],
      ['x',[[[78,22],[22,78]],[[22,22],[78,78]]]],
      ['y',[[[22,22],[52,60]],[[78,22],[30,92]]]],
      ['z',[[[22,24],[78,24],[22,78],[78,78]]]],
      ['+',[[[16,50],[84,50]],[[50,16],[50,84]]]],
      ['-',[[[86,50],[14,50]]]], // right-to-left minus
      ['=',[[[16,64],[84,64]],[[16,36],[84,36]]]],
      ['<',[[[74,20],[24,50],[74,80]]]],
      ['>',[[[26,20],[76,50],[26,80]]]],
      ['(',[[[64,12],[36,50],[64,88]]]],
      [')',[[[36,12],[64,50],[36,88]]]],
      ['\\alpha',[[[78,24],[46,78],[22,52],[46,24],[78,78]]]],
      ['\\pi',[[[66,26],[68,84]],[[14,24],[86,24]],[[34,26],[30,84]]]], // 3-stroke permutation
      ['\\theta',[[[26,50],[74,50]],[[50,12],[26,50],[50,88],[74,50],[50,12]]]],
      ['\\lambda',[[[28,14],[74,86]],[[50,50],[24,86]]]],
      ['\\Delta',[[[50,14],[16,84],[84,84],[50,14]]]],
      ['\\infty',[[[50,50],[26,26],[14,50],[26,74],[50,50],[74,26],[86,50],[74,74],[50,50]]]],
      ['\\pm',[[[20,82],[80,82]],[[50,12],[50,62]],[[20,37],[80,37]]]]
    ]
    const benchStart=performance.now()
    let top1=0,top4=0
    const misses=[]
    benchSamples.forEach(([expected,raw],idx)=>{
      const res=guessLocalMathChar(jitter(raw,120+idx*3,60,1.4,1000+idx*97))
      if(res[0]?.latex===expected)top1++
      if(res.some(c=>c.latex===expected))top4++
      else misses.push({expected,got:res.map(c=>c.latex)})
    })
    const benchMs=performance.now()-benchStart
    if(top4<benchSamples.length||top1/benchSamples.length<0.85||benchMs>120){
      throw Error('local recognizer benchmark failed: '+JSON.stringify({top1,top4,total:benchSamples.length,benchMs:Math.round(benchMs),misses}))
    }
    // Real-world human handwriting variants: 2-stroke letters, 3/9-o'clock loops, print/cursive a, uppercase, tilted minus & stray micro-dot.
    const humanVariants=[
      ['a',[[[30,22],[60,16],[72,40],[72,82]],[[72,48],[34,48],[22,68],[44,82],[72,72]]]], // print 2-stroke a
      ['a',[[[26,30],[50,18],[74,36],[74,80],[50,82],[24,62],[48,46],[74,48]]]], // cursive top-left a
      ['a',[[[74,30],[46,20],[22,44],[42,78],[74,50],[74,24],[74,80]],[[15,15],[16,15]]]], // a + accidental stray micro-dot
      ['b',[[[24,8],[24,88]],[[24,48],[58,36],[80,58],[58,86],[24,86]]]], // 2-stroke b
      ['d',[[[74,10],[74,86]],[[74,42],[44,32],[22,56],[44,84],[74,64]]]], // 2-stroke d
      ['h',[[[26,10],[26,86]],[[26,48],[56,36],[76,56],[76,86]]]], // 2-stroke h
      ['n',[[[24,26],[24,84]],[[24,40],[48,22],[74,42],[74,84]]]], // 2-stroke n
      ['p',[[[26,22],[26,94]],[[26,30],[60,22],[78,44],[56,66],[26,62]]]], // 2-stroke p
      ['r',[[[28,26],[28,84]],[[28,40],[48,24],[74,28]]]], // 2-stroke r
      ['u',[[[24,24],[24,72],[48,84],[74,66]],[[74,24],[74,84]]]], // 2-stroke u
      ['o',[[[78,50],[50,82],[22,50],[50,18],[78,50]]]], // 3-o'clock CW o
      ['o',[[[22,50],[50,82],[78,50],[50,18],[22,50]]]], // 9-o'clock CCW o
      ['0',[[[74,50],[50,90],[26,50],[50,10],[74,50]]]], // 3-o'clock 0
      ['y',[[[20,20],[48,55],[76,20]],[[48,55],[48,90]]]], // 2-stroke V+stem y
      ['y',[[[24,22],[28,56],[52,62],[74,42],[74,22],[72,82],[44,94],[24,84]]]], // 1-stroke cursive y
      ['-',[[[14,44],[86,56]]]], // slightly tilted minus
      ['B',[[[22,10],[22,86]],[[22,12],[64,16],[66,44],[24,48],[70,54],[70,82],[22,86]]]],
      ['D',[[[22,10],[22,86]],[[22,12],[68,26],[70,70],[22,86]]]],
      ['G',[[[76,24],[44,12],[18,50],[44,88],[76,74],[76,52],[50,52]]]],
      ['R',[[[24,10],[24,88]],[[24,12],[68,14],[68,46],[24,50],[74,88]]]]
    ]
    let hTop1=0,hTop4=0
    const hMisses=[]
    humanVariants.forEach(([expected,raw],idx)=>{
      const res=guessLocalMathChar(jitter(raw,140+idx*4,70,1.3,5000+idx*131))
      if(res[0]?.latex===expected)hTop1++
      if(res.some(c=>c.latex===expected))hTop4++
      else hMisses.push({expected,got:res.map(c=>c.latex)})
    })
    if(hTop4<humanVariants.length||hTop1/humanVariants.length<0.8){
      throw Error('human handwriting variants failed: '+JSON.stringify({hTop1,hTop4,total:humanVariants.length,hMisses}))
    }
    // Tall-skinny (0.65x width) and wide-flat (1.45x width) handwriting aspect ratios must still match cleanly.
    const stretchChecks=[
      ['x',[[[22,22],[78,78]],[[78,22],[22,78]]]],
      ['a',[[[30,22],[60,16],[72,40],[72,82]],[[72,48],[34,48],[22,68],[44,82],[72,72]]]],
      ['b',[[[24,8],[24,88]],[[24,48],[58,36],[80,58],[58,86],[24,86]]]],
      ['n',[[[24,26],[24,84]],[[24,40],[48,22],[74,42],[74,84]]]]
    ]
    for(const [exp,raw] of stretchChecks){
      for(const [sx,sy] of [[0.65,1.0],[1.45,1.0]]){
        const s=raw.map(pts=>({points:pts.map(([x,y])=>[100+x*sx,50+y*sy])}))
        const got=guessLocalMathChar(s)
        if(!got.some(c=>c.latex===exp))throw Error(`aspect-stretched ${exp} (${sx}x${sy}) missed: `+JSON.stringify(got))
      }
    }
    // Complex multi-stroke / wide expressions must be cleanly rejected ([] -> send to AI).
    const complexExpr=[
      {points:[[10,40],[40,40]]},{points:[[25,25],[25,55]]},
      {points:[[90,30],[120,50]]},{points:[[180,30],[240,30]]},{points:[[180,50],[240,50]]}
    ]
    if(guessLocalMathChar(complexExpr).length!==0)throw Error('complex 5-stroke expression should be rejected by local char matcher')
    const wide3=[{points:[[10,40],[40,40]]},{points:[[120,40],[150,40]]},{points:[[260,40],[290,40]]}]
    if(guessLocalMathChar(wide3).length!==0)throw Error('wide multi-character expression should be rejected by local char matcher')
    // Accidental 0-5px micro-dots must never produce false ". ," previews.
    if(guessLocalMathChar([{points:[[100,100]]}]).length!==0||guessLocalMathChar([{points:[[100,100],[102,101]]}]).length!==0)throw Error('micro-dot produced false punctuation preview')
  }finally{window.require=original}
}
