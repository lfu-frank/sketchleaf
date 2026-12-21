// Local LaTeX rendering and external handwriting recognition.
const mathSymbols={
  alpha:'α',beta:'β',gamma:'γ',delta:'δ',epsilon:'ε',varepsilon:'ε',zeta:'ζ',eta:'η',theta:'θ',iota:'ι',
  kappa:'κ',lambda:'λ',mu:'μ',nu:'ν',xi:'ξ',pi:'π',rho:'ρ',sigma:'σ',tau:'τ',upsilon:'υ',phi:'φ',varphi:'φ',
  chi:'χ',psi:'ψ',omega:'ω',Gamma:'Γ',Delta:'Δ',Theta:'Θ',Lambda:'Λ',Xi:'Ξ',Pi:'Π',Sigma:'Σ',Phi:'Φ',Psi:'Ψ',Omega:'Ω',
  le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',neq:'≠',approx:'≈',equiv:'≡',sim:'∼',pm:'±',mp:'∓',times:'×',cdot:'·',div:'÷',
  infty:'∞',to:'→',rightarrow:'→',leftarrow:'←',Rightarrow:'⇒',Leftarrow:'⇐',leftrightarrow:'↔',Leftrightarrow:'⇔',
  in:'∈',notin:'∉',subset:'⊂',subseteq:'⊆',supset:'⊃',cup:'∪',cap:'∩',forall:'∀',exists:'∃',partial:'∂',nabla:'∇',
  ldots:'…',cdots:'⋯',dots:'…',circ:'∘',deg:'°',angle:'∠',perp:'⊥',parallel:'∥',propto:'∝',neg:'¬',land:'∧',lor:'∨',
  langle:'⟨',rangle:'⟩',lfloor:'⌊',rfloor:'⌋',lceil:'⌈',rceil:'⌉',lbrace:'{',rbrace:'}',vert:'|',Vert:'‖',mid:'|',backslash:'\\'
}
const mathBbold={R:'ℝ',Z:'ℤ',N:'ℕ',Q:'ℚ',C:'ℂ',P:'ℙ',E:'𝔼'}
const mathFuncs=new Set(['log','ln','lg','sin','cos','tan','cot','sec','csc','lim','max','min','arg','det','gcd','exp','mod','bmod','Pr'])
const mathBigOps={sum:'∑',prod:'∏',int:'∫',oint:'∮',bigcup:'⋃',bigcap:'⋂'}
const mathImgCache=new Map()
let mathJaxRequested=false

function ensureMathJax(onReady){
  if(window.MathJax?.tex2svg)return true
  if(mathJaxRequested)return false
  mathJaxRequested=true
  try{
    const loader=require('obsidian').loadMathJax
    if(typeof loader==='function')Promise.resolve(loader()).then(()=>{if(window.MathJax?.tex2svg)onReady?.()}).catch(()=>{})
  }catch{ /* Native math layout renderer handles environments without MathJax. */ }
  return false
}

function prepareMathJaxTex(src){
  const s=src.trim()
  if(!s)return s
  let depth=0,env=0,hasBreak=false,out=''
  for(let i=0;i<s.length;i++){
    if(s.startsWith('\\begin{',i)){env++;out+='\\begin{';i+=6;continue}
    if(s.startsWith('\\end{',i)){env=Math.max(0,env-1);out+='\\end{';i+=4;continue}
    if(s[i]==='\\'&&s[i+1]==='\\'){
      if(!depth&&!env)hasBreak=true
      out+='\\\\';i++;continue
    }
    if(s[i]==='\\'&&i+1<s.length){out+=s[i]+s[i+1];i++;continue}
    if(s[i]==='{')depth++
    else if(s[i]==='}')depth=Math.max(0,depth-1)
    if(s[i]==='\n'&&!depth&&!env){
      const prev=out.trimEnd(),rest=s.slice(i+1).trimStart()
      if(prev&&rest&&!prev.endsWith('\\\\')&&!rest.startsWith('\\\\')){
        hasBreak=true;out+=' \\\\ ';continue
      }
    }
    out+=s[i]
  }
  return hasBreak?'\\begin{gathered}'+out+'\\end{gathered}':s
}

function getMathImage(latex,color,size,onLoad){
  if(!window.MathJax?.tex2svg)return null
  const key=latex+'|'+color+'|'+size
  const cached=mathImgCache.get(key)
  if(cached)return cached.ready?cached:null
  try{
    const node=window.MathJax.tex2svg(prepareMathJaxTex(latex),{display:true})
    const svg=node?.querySelector?.('svg')
    if(!svg)return null
    const clone=svg.cloneNode(true)
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg')
    clone.setAttribute('xmlns:xlink','http://www.w3.org/1999/xlink')
    // Inline referenced glyph paths from MathJax's global SVG font cache so standalone data:image/svg+xml renders braces & symbols reliably.
    const cacheDefs=currentDoc().querySelector('#MJX-SVG-global-cache defs')||window.document?.querySelector?.('#MJX-SVG-global-cache defs')
    if(cacheDefs){
      const uses=clone.querySelectorAll('use')
      if(uses.length){
        let defs=clone.querySelector('defs')
        if(!defs){defs=clone.ownerDocument.createElementNS('http://www.w3.org/2000/svg','defs');clone.prepend(defs)}
        const seen=new Set(Array.from(defs.querySelectorAll('[id]'),el=>el.id))
        for(const u of uses){
          const ref=u.getAttribute('xlink:href')||u.getAttribute('href')||''
          if(!ref.startsWith('#'))continue
          const id=ref.slice(1)
          if(seen.has(id))continue
          const glyph=cacheDefs.querySelector('[id="'+CSS.escape(id)+'"]')
          if(glyph){defs.appendChild(glyph.cloneNode(true));seen.add(id)}
        }
      }
    }
    const vb=(clone.getAttribute('viewBox')||'').trim().split(/\s+/).map(Number)
    if(vb.length!==4||!vb[2]||!vb[3])return null
    const pxPerEx=size*0.52
    const wAttr=parseFloat(clone.getAttribute('width'))||vb[2]/500
    const hAttr=parseFloat(clone.getAttribute('height'))||vb[3]/500
    const w=Math.max(16,Math.round(wAttr*pxPerEx)),h=Math.max(18,Math.round(hAttr*pxPerEx))
    clone.setAttribute('width',String(w))
    clone.setAttribute('height',String(h))
    clone.style.color=color
    const xml=new XMLSerializer().serializeToString(clone).replaceAll('currentColor',color)
    const entry={img:new Image(),w,h,ready:false}
    entry.img.onload=()=>{entry.ready=true;onLoad?.()}
    entry.img.onerror=()=>{entry.failed=true}
    entry.img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
    if(mathImgCache.size>256)mathImgCache.delete(mathImgCache.keys().next().value)
    mathImgCache.set(key,entry)
    return entry.ready?entry:null
  }catch{return null}
}

// Parse a LaTeX expression into a lightweight AST with exact [start, end) source offsets for surgical partial replacement.
function parseLatexAst(src){
  let i=0
  const n=src.length
  const skipWs=()=>{while(i<n&&/\s/.test(src[i]))i++}
  const readDelim=()=>{
    skipWs()
    if(i>=n)return ''
    if(src[i]==='\\'){
      if(i+1<n&&!/[a-zA-Z]/.test(src[i+1])){const ch=src[i+1];i+=2;return ch}
      const start=i;i++
      let cmd='';while(i<n&&/[a-zA-Z]/.test(src[i]))cmd+=src[i++]
      if(cmd==='lbrace')return '{'
      if(cmd==='rbrace')return '}'
      if(cmd==='vert')return '|'
      if(cmd==='Vert')return '‖'
      if(cmd==='langle')return '⟨'
      if(cmd==='rangle')return '⟩'
      if(cmd==='lfloor')return '⌊'
      if(cmd==='rfloor')return '⌋'
      if(cmd==='lceil')return '⌈'
      if(cmd==='rceil')return '⌉'
      i=start;return ''
    }
    return src[i++]
  }
  const readBraceText=()=>{
    skipWs()
    if(src[i]!=='{')return ''
    i++
    let out='',depth=1
    while(i<n&&depth>0){
      if(src[i]==='{')depth++
      else if(src[i]==='}'){depth--;if(!depth){i++;break}}
      out+=src[i++]
    }
    return out.trim()
  }
  const readGroup=()=>{
    skipWs()
    const s=i
    if(i>=n)return {type:'row',items:[],start:s,end:s}
    if(src[i]==='{'){
      i++
      const innerStart=i
      const row=readRow('}')
      const innerEnd=i
      if(src[i]==='}')i++
      return {...row,start:innerStart,end:innerEnd,outerStart:s,outerEnd:i}
    }
    return readAtom()
  }
  const readAtom=()=>{
    skipWs()
    const start=i
    if(i>=n)return null
    const ch=src[i]
    if(ch==='{')return readGroup()
    if(ch==='\\'){
      i++
      if(i<n&&!/[a-zA-Z]/.test(src[i])){
        const sym=src[i++]
        if(sym==='\\')return {type:'br',start,end:i}
        if(sym===','||sym===';'||sym===':'||sym===' ')return {type:'space',em:.25,start,end:i}
        if(sym==='!')return {type:'space',em:-.1,start,end:i}
        return {type:'op',text:sym,start,end:i}
      }
      let cmd=''
      while(i<n&&/[a-zA-Z]/.test(src[i]))cmd+=src[i++]
      if(cmd==='begin'){
        const env=readBraceText()
        if(env==='array'){skipWs();if(src[i]==='{')readBraceText()}
        const rows=[],curRow=[],curCell=[]
        const flushCell=()=>{
          const s0=curCell[0]?.start??i,e0=curCell.at(-1)?.end??i
          curRow.push({type:'row',items:curCell.splice(0),start:s0,end:e0})
        }
        const flushRow=()=>{flushCell();rows.push(curRow.splice(0))}
        while(i<n){
          skipWs()
          if(src.startsWith('\\end',i)&&!/[a-zA-Z]/.test(src[i+4]||'')){
            i+=4;readBraceText();break
          }
          if(src[i]==='&'){i++;flushCell();continue}
          if(src[i]==='\\'&&src[i+1]==='\\'){
            i+=2;skipWs()
            if(src[i]==='['){while(i<n&&src[i]!==']')i++;if(src[i]===']')i++}
            flushRow();continue
          }
          const atom=readAtom()
          if(!atom)break
          let sup=null,sub=null
          for(let k=0;k<2;k++){
            skipWs()
            if(src[i]==='^'&&!sup){i++;sup=readGroup()}
            else if(src[i]==='_'&&!sub){i++;sub=readGroup()}
            else break
          }
          const end=Math.max(atom.end,sup?.outerEnd??sup?.end??0,sub?.outerEnd??sub?.end??0)
          curCell.push(sup||sub?{type:'script',base:atom,sup,sub,start:atom.start,end}:atom)
        }
        if(curCell.length||curRow.length)flushRow()
        return {type:'matrix',env,rows,start,end:i}
      }
      if(cmd==='frac'||cmd==='dfrac'||cmd==='tfrac'){
        const num=readGroup(),den=readGroup()
        return {type:'frac',num,den,start,end:i}
      }
      if(cmd==='sqrt'){
        skipWs()
        let root=null
        if(src[i]==='['){i++;root=readRow(']');if(src[i]===']')i++}
        return {type:'sqrt',root,body:readGroup(),start,end:i}
      }
      if(cmd==='underbrace'||cmd==='overbrace'){
        const body=readGroup()
        skipWs()
        let note=null
        if(cmd==='underbrace'&&src[i]==='_'){i++;note=readGroup()}
        else if(cmd==='overbrace'&&src[i]==='^'){i++;note=readGroup()}
        return {type:'brace',dir:cmd==='underbrace'?'under':'over',body,note,start,end:i}
      }
      if(cmd==='left'){
        const left=readDelim()
        const body=readRow('right')
        const right=src.startsWith('\\right',i)?(i+=6,readDelim()):''
        return {type:'delim',left:left==='.'?'':left,right:right==='.'?'':right,body,start,end:i}
      }
      if(cmd==='right'){
        const d=readDelim()
        return !d||d==='.'?null:{type:'op',text:d,start,end:i}
      }
      if(cmd==='mathbb'){
        const g=readGroup()
        const mapNode=nd=>{
          if(!nd)return nd
          if(nd.type==='row')return {...nd,items:nd.items.map(mapNode)}
          if(nd.text&&Object.hasOwn(mathBbold,nd.text))return {...nd,type:'op',text:mathBbold[nd.text]}
          return nd
        }
        return {...mapNode(g),start,end:i}
      }
      if(cmd==='text'||cmd==='mathrm'||cmd==='mathbf'||cmd==='operatorname'||cmd==='mathcal'){
        const g=readGroup()
        return {type:'upright',body:g,start,end:i}
      }
      if(cmd==='newline')return {type:'br',start,end:i}
      if(cmd==='quad'||cmd==='qquad')return {type:'space',em:cmd==='qquad'?1.2:.6,start,end:i}
      if(Object.hasOwn(mathBigOps,cmd))return {type:'bigop',text:mathBigOps[cmd],start,end:i}
      if(mathFuncs.has(cmd))return {type:'func',text:cmd==='bmod'?'mod':cmd,start,end:i}
      if(Object.hasOwn(mathSymbols,cmd))return {type:'op',text:mathSymbols[cmd],start,end:i}
      return {type:'func',text:cmd,start,end:i}
    }
    i++
    if(/[0-9]/.test(ch)){
      let s=ch
      while(i<n&&/[0-9.]/.test(src[i]))s+=src[i++]
      return {type:'num',text:s,start,end:i}
    }
    if(/[a-zA-Z]/.test(ch))return {type:'var',text:ch,start,end:i}
    if('+-=<>*/(),[]|!:;{}'.includes(ch))return {type:'op',text:ch==='-'?'−':ch,start,end:i}
    return {type:'op',text:ch,start,end:i}
  }
  const readRow=(stop='')=>{
    const items=[],rowStart=i
    while(i<n){
      let sawNl=false
      while(i<n&&/\s/.test(src[i])){if(src[i]==='\n')sawNl=true;i++}
      if(i>=n)break
      if(stop==='right'&&src.startsWith('\\right',i)&&!/[a-zA-Z]/.test(src[i+6]||''))break
      if(stop&&stop!=='right'&&src[i]===stop)break
      if(!stop&&sawNl&&items.length&&items.at(-1).type!=='br'&&!(src[i]==='\\'&&src[i+1]==='\\')){
        items.push({type:'br',start:i-1,end:i})
      }
      const atom=readAtom()
      if(!atom)continue
      let sup=null,sub=null
      for(let k=0;k<2;k++){
        skipWs()
        if(src[i]==='^'&&!sup){i++;sup=readGroup()}
        else if(src[i]==='_'&&!sub){i++;sub=readGroup()}
        else break
      }
      const end=Math.max(atom.end,sup?.outerEnd??sup?.end??0,sub?.outerEnd??sub?.end??0)
      items.push(sup||sub?{type:'script',base:atom,sup,sub,start:atom.start,end}:atom)
    }
    if(!stop&&items.some(it=>it.type==='br')){
      const lines=[]
      let cur=[]
      const flush=()=>{
        if(!cur.length)return
        lines.push({type:'row',items:cur,start:cur[0].start,end:cur.at(-1).end})
        cur=[]
      }
      for(const it of items){if(it.type==='br')flush();else cur.push(it)}
      flush()
      if(lines.length>1)return {type:'stack',lines,start:lines[0].start,end:lines.at(-1).end}
      if(lines.length===1)return lines[0]
    }
    return {type:'row',items,start:items[0]?.start??rowStart,end:items.at(-1)?.end??i}
  }
  return readRow()
}

function latexToPlain(latex){
  const supMap={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','n':'ⁿ','i':'ⁱ'}
  const subMap={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋','i':'ᵢ','j':'ⱼ','n':'ₙ','k':'ₖ'}
  const flat=node=>{
    if(!node)return ''
    if(node.type==='stack')return node.lines.map(flat).join('; ')
    if(node.type==='row')return node.items.map(flat).join('')
    if(node.type==='br')return '; '
    if(node.type==='space')return ' '
    if(node.type==='upright')return flat(node.body)
    if(node.type==='delim')return (node.left||'')+flat(node.body)+(node.right||'')
    if(node.type==='brace')return flat(node.body)+(node.note?' ('+flat(node.note)+')':'')
    if(node.type==='matrix')return '{'+node.rows.map(r=>r.map(flat).join(', ')).join('; ')+'}'
    if(node.type==='frac')return '('+flat(node.num)+')/('+flat(node.den)+')'
    if(node.type==='sqrt')return '√('+flat(node.body)+')'
    if(node.type==='script'){
      const b=flat(node.base)
      const s=node.sub?flat(node.sub):'',p=node.sup?flat(node.sup):''
      const subStr=s?([...s].every(c=>subMap[c])?[...s].map(c=>subMap[c]).join(''):'_('+s+')'):''
      const supStr=p?([...p].every(c=>supMap[c])?[...p].map(c=>supMap[c]).join(''):'^('+p+')'):''
      return b+subStr+supStr
    }
    if(node.type==='op'&&'+=−<>≤≥≠≈→⇒'.includes(node.text))return ' '+node.text+' '
    return node.text||''
  }
  const text=flat(parseLatexAst(latex)).replace(/\s+/g,' ').trim()
  return (text||latex).slice(0,2000)
}

function drawStretchyDelim(c,ch,x,topY,h,w){
  if(!ch)return
  c.save()
  c.lineWidth=Math.max(1.5,Math.min(2.4,w*.18))
  c.lineCap='round';c.lineJoin='round'
  const botY=topY+h,midY=topY+h/2
  if(ch==='{'||ch==='}'){
    const left=ch==='{'
    const tip=left?x+w*.12:x+w*.88
    const spine=x+w*.54
    const end=left?x+w*.9:x+w*.1
    const r=Math.min(w*.45,h*.16)
    c.beginPath()
    c.moveTo(end,topY+1)
    c.quadraticCurveTo(spine,topY+1,spine,topY+r)
    c.lineTo(spine,midY-r)
    c.quadraticCurveTo(spine,midY,tip,midY)
    c.quadraticCurveTo(spine,midY,spine,midY+r)
    c.lineTo(spine,botY-r)
    c.quadraticCurveTo(spine,botY-1,end,botY-1)
    c.stroke()
  }else if(ch==='('||ch===')'){
    const left=ch==='('
    const edge=left?x+w*.85:x+w*.15,ctrl=left?x+w*.05:x+w*.95
    c.beginPath();c.moveTo(edge,topY+1);c.quadraticCurveTo(ctrl,midY,edge,botY-1);c.stroke()
  }else if(ch==='['||ch===']'){
    const left=ch==='['
    const edge=left?x+w*.85:x+w*.15,spine=left?x+w*.25:x+w*.75
    c.beginPath();c.moveTo(edge,topY+1);c.lineTo(spine,topY+1);c.lineTo(spine,botY-1);c.lineTo(edge,botY-1);c.stroke()
  }else if(ch==='|'||ch==='‖'){
    const cx=x+w/2
    c.beginPath()
    if(ch==='‖'){c.moveTo(cx-2,topY+1);c.lineTo(cx-2,botY-1);c.moveTo(cx+2,topY+1);c.lineTo(cx+2,botY-1)}
    else{c.moveTo(cx,topY+1);c.lineTo(cx,botY-1)}
    c.stroke()
  }else{
    c.font=Math.max(12,Math.round(h*.85))+'px Georgia, serif'
    c.textBaseline='middle';c.fillText(ch,x,midY)
  }
  c.restore()
}

function drawHorizBrace(c,dir,x,y,w,bh){
  c.save()
  c.lineWidth=Math.max(1.4,bh*.18);c.lineCap='round';c.lineJoin='round'
  const midX=x+w/2,under=dir==='under'
  const edgeY=under?y:y+bh,midY=under?y+bh*.5:y+bh*.5,tipY=under?y+bh:y
  const r=Math.min(bh*.55,w*.18)
  c.beginPath()
  c.moveTo(x+1,edgeY)
  c.quadraticCurveTo(x+1,midY,x+r,midY)
  c.lineTo(midX-r,midY)
  c.quadraticCurveTo(midX,midY,midX,tipY)
  c.quadraticCurveTo(midX,midY,midX+r,midY)
  c.lineTo(x+w-r,midY)
  c.quadraticCurveTo(x+w-1,midY,x+w-1,edgeY)
  c.stroke()
  c.restore()
}

function layoutMathNode(c,node,size,upright=false,hits=null,depth=0,dry=false){
  const font=(style,sz)=>(style?style+' ':'')+Math.max(10,Math.round(sz))+'px Georgia, "Times New Roman", serif'
  const wrap=res=>{
    if(!hits||!node||node.start===undefined||node.end===undefined||node.end<=node.start)return res
    const origDraw=res.draw
    return {...res,draw:(x,baseY)=>{
      hits.push({start:node.start,end:node.end,type:node.type,depth,x,y:baseY-res.ascent,w:res.w,h:res.h})
      origDraw(x,baseY)
    }}
  }
  if(!node)return {w:0,h:size,ascent:size*.75,draw(){}}
  if(node.type==='br')return {w:size*.35,h:size,ascent:size*.75,draw(){}}
  if(node.type==='space')return {w:Math.max(0,size*node.em),h:size,ascent:size*.75,draw(){}}
  if(node.type==='upright')return wrap(layoutMathNode(c,node.body,size,true,hits,depth+1,dry))
  if(node.type==='stack'){
    const laid=node.lines.map(ln=>layoutMathNode(c,ln,size,upright,hits,depth+1,dry))
    const gap=Math.max(8,size*.34)
    const w=Math.max(1,...laid.map(l=>l.w))
    const h=laid.reduce((s,l)=>s+l.h,0)+Math.max(0,laid.length-1)*gap
    const ascent=laid[0]?.ascent??size*.75
    return wrap({w,h,ascent,draw:(x,baseY)=>{
      let cy=baseY-ascent
      for(const l of laid){
        l.draw(x+(w-l.w)/2,cy+l.ascent)
        cy+=l.h+gap
      }
    }})
  }
  if(node.type==='delim'){
    const inner=layoutMathNode(c,node.body,size,upright,hits,depth+1,dry)
    const dh=Math.max(size*1.1,inner.h+4)
    const lw=node.left?Math.max(size*.42,Math.min(size*.72,dh*.22)):0
    const rw=node.right?Math.max(size*.42,Math.min(size*.72,dh*.22)):0
    const pad=size*.08
    const w=lw+(lw?pad:0)+inner.w+(rw?pad:0)+rw
    const ascent=inner.ascent+2,descent=(inner.h-inner.ascent)+2
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const topY=baseY-ascent
      if(!dry&&node.left)drawStretchyDelim(c,node.left,x,topY,ascent+descent,lw)
      inner.draw(x+lw+(lw?pad:0),baseY)
      if(!dry&&node.right)drawStretchyDelim(c,node.right,x+lw+(lw?pad:0)+inner.w+pad,topY,ascent+descent,rw)
    }})
  }
  if(node.type==='brace'){
    const body=layoutMathNode(c,node.body,size,upright,hits,depth+1,dry)
    const note=node.note?layoutMathNode(c,node.note,Math.max(11,size*.68),upright,hits,depth+1,dry):null
    const bh=Math.max(8,size*.26),gap=3
    const w=Math.max(body.w,note?.w||0)
    const extra=bh+gap+(note?note.h+gap:0)
    const ascent=body.ascent+(node.dir==='over'?extra:0)
    const descent=(body.h-body.ascent)+(node.dir==='under'?extra:0)
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      body.draw(x+(w-body.w)/2,baseY)
      if(node.dir==='under'){
        const by=baseY+(body.h-body.ascent)+gap
        if(!dry)drawHorizBrace(c,'under',x+(w-body.w)/2,by,body.w,bh)
        if(note)note.draw(x+(w-note.w)/2,by+bh+gap+note.ascent)
      }else{
        const by=baseY-body.ascent-gap-bh
        if(!dry)drawHorizBrace(c,'over',x+(w-body.w)/2,by,body.w,bh)
        if(note)note.draw(x+(w-note.w)/2,by-gap-(note.h-note.ascent))
      }
    }})
  }
  if(node.type==='matrix'){
    const env=node.env
    const delims=env==='cases'?['{','']:env==='rcases'?['','}']:env==='pmatrix'?['(',')']:env==='bmatrix'?['[',']']:env==='Bmatrix'?['{','}']:env==='vmatrix'?['|','|']:env==='Vmatrix'?['‖','‖']:['','']
    const cellSz=node.rows.length>1?Math.max(12,size*.88):size
    const grid=node.rows.map(r=>r.map(cell=>layoutMathNode(c,cell,cellSz,upright,hits,depth+1,dry)))
    const cols=Math.max(1,...grid.map(r=>r.length))
    const colW=Array(cols).fill(0)
    for(const r of grid)r.forEach((cell,ci)=>{colW[ci]=Math.max(colW[ci],cell.w)})
    const colGap=size*.55,rowGap=Math.max(6,size*.28)
    const rowAsc=grid.map(r=>Math.max(cellSz*.74,...r.map(cell=>cell.ascent)))
    const rowDesc=grid.map(r=>Math.max(cellSz*.26,...r.map(cell=>cell.h-cell.ascent)))
    const rowH=grid.map((_,ri)=>Math.max(cellSz,rowAsc[ri]+rowDesc[ri]))
    const innerW=colW.reduce((a,b)=>a+b,0)+Math.max(0,cols-1)*colGap
    const innerH=rowH.reduce((a,b)=>a+b,0)+Math.max(0,grid.length-1)*rowGap
    const lw=delims[0]?Math.max(size*.48,Math.min(size*.85,innerH*.22)):0
    const rw=delims[1]?Math.max(size*.48,Math.min(size*.85,innerH*.22)):0
    const pad=size*.12
    const w=lw+(lw?pad:0)+innerW+(rw?pad:0)+rw
    const midOff=size*.32
    const ascent=innerH/2+midOff,descent=Math.max(0,innerH/2-midOff)
    const leftAlign=env==='cases'||env==='aligned'||env==='align'||env==='align*'
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const topY=baseY-ascent
      if(!dry&&delims[0])drawStretchyDelim(c,delims[0],x,topY,innerH,lw)
      let cy=topY
      grid.forEach((r,ri)=>{
        let cx=x+lw+(lw?pad:0)
        r.forEach((cell,ci)=>{
          const ox=leftAlign?0:(colW[ci]-cell.w)/2
          cell.draw(cx+ox,cy+rowAsc[ri])
          cx+=colW[ci]+colGap
        })
        cy+=rowH[ri]+rowGap
      })
      if(!dry&&delims[1])drawStretchyDelim(c,delims[1],x+lw+(lw?pad:0)+innerW+pad,topY,innerH,rw)
    }})
  }
  if(node.type==='row'){
    const kids=node.items.map(it=>layoutMathNode(c,it,size,upright,hits,depth+1,dry))
    let w=0,ascent=size*.72,descent=size*.28
    const xs=[]
    for(let idx=0;idx<kids.length;idx++){
      const cur=node.items[idx],prev=idx?node.items[idx-1]:null
      const binOp=cur.type==='op'&&'+−=<>≤≥≠≈≡→⇒⇔∈∉⊂⊆∪∩×'.includes(cur.text)
      const prevBin=prev?.type==='op'&&'+−=<>≤≥≠≈≡→⇒⇔∈∉⊂⊆∪∩×'.includes(prev.text)
      if(idx&&(binOp||prevBin||prev?.type==='func'))w+=size*.18
      xs.push(w)
      w+=kids[idx].w
      ascent=Math.max(ascent,kids[idx].ascent)
      descent=Math.max(descent,kids[idx].h-kids[idx].ascent)
    }
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      kids.forEach((k,idx)=>k.draw(x+xs[idx],baseY))
    }})
  }
  if(node.type==='frac'){
    const subSz=Math.max(12,size*.82)
    const num=layoutMathNode(c,node.num,subSz,upright,hits,depth+1,dry)
    const den=layoutMathNode(c,node.den,subSz,upright,hits,depth+1,dry)
    const pad=Math.max(4,size*.16),gap=Math.max(3,size*.12)
    const w=Math.max(num.w,den.w)+pad*2
    const midOff=size*.32
    const ascent=midOff+gap+num.h,descent=Math.max(0,gap+den.h-midOff)
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const barY=baseY-midOff
      num.draw(x+(w-num.w)/2,barY-gap-(num.h-num.ascent))
      if(!dry){c.save();c.lineWidth=Math.max(1.3,size*.055);c.beginPath();c.moveTo(x+2,barY);c.lineTo(x+w-2,barY);c.stroke();c.restore()}
      den.draw(x+(w-den.w)/2,barY+gap+den.ascent)
    }})
  }
  if(node.type==='sqrt'){
    const body=layoutMathNode(c,node.body,size,upright,hits,depth+1,dry)
    const hookW=size*.55,topPad=Math.max(4,size*.16),rightPad=size*.12
    const w=hookW+body.w+rightPad
    const ascent=body.ascent+topPad,descent=body.h-body.ascent
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      const topY=baseY-ascent+Math.max(1.5,size*.06),botY=baseY+descent*.6
      if(!dry){
        c.save();c.lineWidth=Math.max(1.4,size*.055);c.lineCap=c.lineJoin='round'
        c.beginPath()
        c.moveTo(x+1,baseY-size*.22)
        c.lineTo(x+hookW*.28,baseY-size*.28)
        c.lineTo(x+hookW*.55,botY)
        c.lineTo(x+hookW,topY)
        c.lineTo(x+w-1,topY)
        c.stroke();c.restore()
      }
      body.draw(x+hookW,baseY)
    }})
  }
  if(node.type==='script'){
    const base=layoutMathNode(c,node.base,size,upright,hits,depth+1,dry)
    const scriptSz=Math.max(11,size*.64)
    const sup=node.sup?layoutMathNode(c,node.sup,scriptSz,upright,hits,depth+1,dry):null
    const sub=node.sub?layoutMathNode(c,node.sub,scriptSz,upright,hits,depth+1,dry):null
    if(node.base.type==='bigop'){
      const w=Math.max(base.w,sup?.w||0,sub?.w||0)+size*.1
      const gap=size*.08
      const ascent=base.ascent+(sup?sup.h+gap:0)
      const descent=(base.h-base.ascent)+(sub?sub.h+gap:0)
      return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
        base.draw(x+(w-base.w)/2,baseY)
        if(sup)sup.draw(x+(w-sup.w)/2,baseY-base.ascent-gap-(sup.h-sup.ascent))
        if(sub)sub.draw(x+(w-sub.w)/2,baseY+(base.h-base.ascent)+gap+sub.ascent)
      }})
    }
    const supShift=size*.46,subShift=size*.26
    const w=base.w+Math.max(sup?.w||0,sub?.w||0)+size*.04
    const ascent=Math.max(base.ascent,sup?supShift+sup.ascent:0)
    const descent=Math.max(base.h-base.ascent,sub?subShift+(sub.h-sub.ascent):0)
    return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
      base.draw(x,baseY)
      if(sup)sup.draw(x+base.w+size*.03,baseY-supShift)
      if(sub)sub.draw(x+base.w+size*.02,baseY+subShift)
    }})
  }
  const sz=node.type==='bigop'?size*1.38:size
  const style=!upright&&node.type==='var'?'italic':''
  const f=font(style,sz)
  c.save();c.font=f
  const w=c.measureText(node.text).width
  c.restore()
  const ascent=sz*(node.type==='bigop'?.78:.74),descent=sz*.26
  return wrap({w,h:ascent+descent,ascent,draw:(x,baseY)=>{
    if(!dry){c.save();c.font=f;c.textBaseline='alphabetic';c.fillText(node.text,x,baseY);c.restore()}
  }})
}

// Compute AST hit regions mapped into preview canvas coordinates (dry-run: never paints onto c) & select the cleanest valid LaTeX range covering a lasso/box.
function collectMathHits(c,latex,size,destX,destY,destW,destH){
  const hits=[]
  const lay=layoutMathNode(c,parseLatexAst(latex),size,false,hits,0,true)
  lay.draw(0,lay.ascent)
  const sx=lay.w>0?destW/lay.w:1,sy=lay.h>0?destH/lay.h:1
  return hits.map(h=>({...h,x:destX+h.x*sx,y:destY+h.y*sy,w:Math.max(8,h.w*sx),h:Math.max(10,h.h*sy)}))
}
function pickMathPatchRange(latex,hits,selBox){
  if(!hits?.length||!selBox)return null
  const isDrag=(selBox.right-selBox.left)>10||(selBox.bottom-selBox.top)>10
  const pad=isDrag?1:4
  const overlapsBox=h=>h.x<=selBox.right+pad&&h.x+h.w>=selBox.left-pad&&h.y<=selBox.bottom+pad&&h.y+h.h>=selBox.top-pad
  const stronglyInside=h=>{
    const cx=h.x+h.w/2,cy=h.y+h.h/2
    if(cx>=selBox.left&&cx<=selBox.right&&cy>=selBox.top&&cy<=selBox.bottom)return true
    const ix=Math.max(0,Math.min(h.x+h.w,selBox.right)-Math.max(h.x,selBox.left))
    const iy=Math.max(0,Math.min(h.y+h.h,selBox.bottom)-Math.max(h.y,selBox.top))
    return (ix*iy)/Math.max(1,h.w*h.h)>=0.45
  }
  const insideHits=hits.filter(h=>h.type!=='row'&&h.type!=='stack'&&(isDrag?stronglyInside(h):overlapsBox(h)))
  const fallbackHits=insideHits.length?insideHits:hits.filter(h=>h.type!=='row'&&h.type!=='stack'&&overlapsBox(h))
  if(!fallbackHits.length)return null
  // Prefer leaf/deepest tokens overlapped by the user's circle, then snap to a syntactically balanced AST span.
  const leafTypes=new Set(['num','var','op','func','bigop'])
  let chosen=fallbackHits.filter(h=>leafTypes.has(h.type))
  if(!chosen.length)chosen=fallbackHits
  let s=Math.min(...chosen.map(h=>h.start)),e=Math.max(...chosen.map(h=>h.end))
  // Expand to the tightest balanced AST node if [s,e) cuts across a command/group boundary.
  const balanced=str=>{
    let depth=0
    for(let k=0;k<str.length;k++){
      if(str[k]==='\\'&&k+1<str.length){k++;continue}
      if(str[k]==='{')depth++
      else if(str[k]==='}'){depth--;if(depth<0)return false}
    }
    return depth===0
  }
  const slice=latex.slice(s,e)
  const leftCount=(slice.match(/\\left\b/g)||[]).length,rightCount=(slice.match(/\\right\b/g)||[]).length
  const beginCount=(slice.match(/\\begin\b/g)||[]).length,endCount=(slice.match(/\\end\b/g)||[]).length
  if(!balanced(slice)||leftCount!==rightCount||beginCount!==endCount){
    const enclosing=hits.filter(h=>h.start<=s&&h.end>=e).sort((a,b)=>(a.end-a.start)-(b.end-b.start))
    if(enclosing.length){s=enclosing[0].start;e=enclosing[0].end}
  }
  // Compute visual highlight box for [s, e).
  const vis=hits.filter(h=>h.start>=s&&h.end<=e)
  const bx=vis.length?Math.min(...vis.map(h=>h.x)):selBox.left
  const by=vis.length?Math.min(...vis.map(h=>h.y)):selBox.top
  const br=vis.length?Math.max(...vis.map(h=>h.x+h.w)):selBox.right
  const bb=vis.length?Math.max(...vis.map(h=>h.y+h.h)):selBox.bottom
  return {start:s,end:e,box:{x:bx,y:by,w:Math.max(12,br-bx),h:Math.max(14,bb-by)}}
}
function spliceMathLatex(full,range,replacement){
  const pre=full.slice(0,range.start),post=full.slice(range.end)
  const rep=replacement.trim()
  const needBefore=/\\[a-zA-Z]+$/.test(pre)&&/^[a-zA-Z]/.test(rep)?' ':''
  const needAfter=/\\[a-zA-Z]+$/.test(rep)&&/^[a-zA-Z]/.test(post)?' ':''
  return (pre+needBefore+rep+needAfter+post).trim()
}
function deleteMathRange(full,range){
  let pre=full.slice(0,range.start),post=full.slice(range.end)
  // Remove now-empty superscript/subscript wrappers like x^{2} -> x or x^2 -> x.
  if(/(\^|_)\s*\{\s*$/.test(pre)&&/^\s*\}/.test(post)){
    pre=pre.replace(/(\^|_)\s*\{\s*$/,'')
    post=post.replace(/^\s*\}/,'')
  }else if(/(\^|_)\s*$/.test(pre)&&!/^\s*\{/.test(post)){
    pre=pre.replace(/(\^|_)\s*$/,'')
  }
  const needSpace=/\\[a-zA-Z]+$/.test(pre)&&/^[a-zA-Z]/.test(post)?' ':''
  return (pre+needSpace+post)
    .replace(/[ \t]{2,}/g,' ')
    .replace(/^\s*\\\\\s*|\s*\\\\\s*$/g,'')
    .replace(/\\\\\s*\\\\/g,'\\\\')
    .trim()
}
function insertMathRange(full,range,pos,insertion){
  const idx=pos==='before'?range.start:range.end
  const rep=insertion.trim()
  if(!rep)return full.trim()
  const pre=full.slice(0,idx),post=full.slice(idx)
  const gapBefore=pre&&!/[\s({[\^_]$/.test(pre)&&!/^[\s)}\],.;:^_]/.test(rep)?' ':''
  const gapAfter=post&&!/[\s({[\^_]$/.test(rep)&&!/^[\s)}\],.;:^_]/.test(post)?' ':''
  return (pre+gapBefore+rep+gapAfter+post).replace(/[ \t]{2,}/g,' ').trim()
}

function measureMath(c,latex,size){
  const lay=layoutMathNode(c,parseLatexAst(latex),size)
  return {w:Math.max(24,Math.ceil(lay.w)+12),h:Math.max(Math.round(size*1.35),Math.ceil(lay.h)+10)}
}

function paintMath(c,line,color,onAsyncReady){
  const [x,y]=line.points[0],[u,v]=line.points[1]
  const boxW=Math.max(24,u-x),boxH=Math.max(20,v-y)
  ensureMathJax(onAsyncReady)
  const mj=getMathImage(line.latex,color,line.size,onAsyncReady)
  if(mj){
    const scale=Math.min(boxW/mj.w,boxH/mj.h,1.2)
    const dw=mj.w*scale,dh=mj.h*scale
    c.drawImage(mj.img,x+(boxW-dw)/2,y+(boxH-dh)/2,dw,dh)
    return
  }
  const lay=layoutMathNode(c,parseLatexAst(line.latex),line.size)
  c.save()
  c.fillStyle=color
  c.strokeStyle=color
  const dx=x+Math.max(4,(boxW-lay.w)/2)
  const dy=y+Math.max(0,(boxH-lay.h)/2)+lay.ascent
  lay.draw(dx,dy)
  c.restore()
}

const mathAiConfigKey='sketchleaf:math-ai-config'
const mathAiSecretId='sketchleaf-math-ai-key'
const mathAiVendors=[
  {
    id:'gemini',zh:'Google Gemini',en:'Google Gemini',
    url:'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    host:'generativelanguage.googleapis.com',
    keyHintZh:'粘贴 Google AI Studio API Key（AIza…）',
    keyHintEn:'Paste Google AI Studio API Key (AIza…)',
    models:[
      {id:'gemini-3.5-flash-lite',presetId:'gemini-lite',zh:'Gemini 3.5 Flash-Lite（推荐 · 极速高性价比）',en:'Gemini 3.5 Flash-Lite (Recommended · Fast & economical)'},
      {id:'gemini-3.8-flash',presetId:'gemini-flash',zh:'Gemini 3.8 Flash（复杂公式高精度）',en:'Gemini 3.8 Flash (High accuracy)'}
    ]
  },
  {
    id:'qwen',zh:'通义千问 Qwen（阿里百炼）',en:'Alibaba Qwen (DashScope)',
    url:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    host:'dashscope.aliyuncs.com',
    keyHintZh:'粘贴阿里云百炼 API Key（sk-…）',
    keyHintEn:'Paste Alibaba DashScope API Key (sk-…)',
    models:[
      {id:'qwen3.5-flash',presetId:'qwen',zh:'Qwen 3.5 Flash（推荐 · 国内直连低价极速）',en:'Qwen 3.5 Flash (Recommended · Fast & economical)'},
      {id:'qwen3-vl-plus',presetId:'qwen-vl-plus',zh:'Qwen 3 VL Plus（复杂手写高精度）',en:'Qwen 3 VL Plus (High accuracy)'},
      {id:'qwen-vl-max',presetId:'qwen-vl-max',zh:'Qwen VL Max（旗舰视觉识别）',en:'Qwen VL Max (Flagship vision)'}
    ]
  },
  {
    id:'openai',zh:'OpenAI',en:'OpenAI',
    url:'https://api.openai.com/v1/chat/completions',
    host:'api.openai.com',
    keyHintZh:'粘贴 OpenAI API Key（sk-…）',
    keyHintEn:'Paste OpenAI API Key (sk-…)',
    models:[
      {id:'gpt-5.4-nano',presetId:'openai-nano',zh:'GPT-5.4 Nano（推荐 · 轻量低价）',en:'GPT-5.4 Nano (Recommended · Lightweight & economical)'},
      {id:'gpt-5.4-mini',presetId:'openai-mini',zh:'GPT-5.4 Mini（高精度均衡）',en:'GPT-5.4 Mini (Balanced accuracy)'},
      {id:'gpt-4o-mini',presetId:'openai',zh:'GPT-4o Mini（经典高性价比）',en:'GPT-4o Mini (Classic cost-effective)'}
    ]
  }
]
const mathAiPresets=mathAiVendors.flatMap(v=>v.models.map(m=>({id:m.presetId,vendor:v.id,zh:v.zh+' · '+m.zh,en:v.en+' · '+m.en,url:v.url,model:m.id})))
function matchMathVendor(cfg){
  if(cfg?.provider!=='vision')return null
  const byUrl=mathAiVendors.find(v=>v.url===cfg.url||(cfg.url&&cfg.url.includes(v.host)))
  if(byUrl)return byUrl.id
  if(/^gemini/i.test(cfg.model||''))return 'gemini'
  if(/^qwen/i.test(cfg.model||''))return 'qwen'
  if(/^gpt-/i.test(cfg.model||''))return 'openai'
  return null
}
const matchMathPreset=cfg=>cfg?.provider==='vision'?mathAiPresets.find(p=>p.url===cfg.url&&p.model===cfg.model)?.id||'custom':'custom'
function isLocalMathEndpoint(cfg){
  if(cfg?.provider!=='vision')return false
  try{return ['localhost','127.0.0.1','::1','[::1]','0.0.0.0'].includes(new URL(cfg.url).hostname.toLowerCase())}
  catch{return false}
}
function describeMathAiConfig(cfg){
  if(cfg?.provider==='mathpix')return 'Mathpix · App ID '+cfg.appId
  try{return cfg.model+' · '+new URL(cfg.url).host}catch{return cfg?.model||'Vision'}
}
function validateMathAiPacket(raw){
  if(!raw||typeof raw!=='object')throw Error('Invalid AI config')
  const provider=raw.provider==='mathpix'?'mathpix':raw.provider==='vision'?'vision':null
  if(!provider)throw Error('Invalid AI provider')
  const key=raw.key===undefined?'':typeof raw.key==='string'?raw.key.trim():null
  if(key===null||key.length>1024||/[\r\n\0]/.test(key))throw Error('Invalid AI key')
  if(provider==='mathpix'){
    const appId=typeof raw.appId==='string'?raw.appId.trim():''
    if(!appId||appId.length>128||/[\r\n\0]/.test(appId)||!key)throw Error('Invalid Mathpix config')
    return {cfg:{provider:'mathpix',appId},key}
  }
  const url=typeof raw.url==='string'?raw.url.trim():'',model=typeof raw.model==='string'?raw.model.trim():''
  if(!url||url.length>512||!model||model.length>128||/[\r\n\0]/.test(model))throw Error('Invalid Vision config')
  const u=new URL(url)
  if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error('Invalid Vision URL')
  return {cfg:{provider:'vision',url,model},key}
}

function loadMathAiConfig(plugin){
  try{
    const cfg=JSON.parse(localInput(plugin,mathAiConfigKey)||'null')
    if(!cfg)return null
    const key=plugin.app.secretStorage?.getSecret(mathAiSecretId)||''
    if(cfg.provider==='mathpix')return cfg.appId&&key?{...cfg,key}:null
    if((!cfg.provider||cfg.provider==='vision')&&/^https?:\/\//.test(cfg.url)&&cfg.model?.trim()){
      return {provider:'vision',url:cfg.url,model:cfg.model,key}
    }
  }catch{ /* Invalid or inaccessible settings disable recognition. */ }
  return null
}

function saveMathAiConfig(plugin,cfg,key){
  const storage=plugin.app.secretStorage
  const prev=loadMathAiConfig(plugin)
  if(!cfg){
    plugin.app.saveLocalStorage(mathAiConfigKey,null)
    storage?.setSecret(mathAiSecretId,'')
    return
  }
  const next=cfg.provider==='mathpix'?{provider:'mathpix',appId:cfg.appId.trim()}:
    {provider:'vision',url:cfg.url.trim(),model:cfg.model.trim()}
  if(next.provider==='vision'){
    const u=new URL(next.url)
    if(!/^https?:$/.test(u.protocol)||u.username||u.password||!next.model)throw Error('Invalid endpoint or model')
  }else if(!next.appId)throw Error('Missing App ID')
  const same=prev?.provider===next.provider&&prev.url===next.url&&prev.appId===next.appId
  const secret=key.trim()||(same?prev.key:'')
  if(next.provider==='mathpix'&&!secret)throw Error('Missing App key')
  if(secret&&!storage)throw Error('Secret storage unavailable')
  // Never send an old key to a newly configured endpoint.
  if(secret!== (prev?.key||'')||!same){
    plugin.app.saveLocalStorage(mathAiConfigKey,null)
    storage?.setSecret(mathAiSecretId,secret)
  }
  plugin.app.saveLocalStorage(mathAiConfigKey,JSON.stringify(next))
}

function renderStrokesForOcr(strokes){
  const b=bounds(strokes)
  const bw=Math.max(1,b.right-b.left),bh=Math.max(1,b.bottom-b.top)
  const pad=Math.max(18,Math.min(36,Math.max(bw,bh)*.16))
  const w=bw+pad*2,h=bh+pad*2
  const scale=Math.min(3,Math.max(1,1024/Math.max(w,h)))
  const cw=Math.max(64,Math.round(w*scale)),ch=Math.max(64,Math.round(h*scale))
  const cv=currentDoc().createElement('canvas')
  cv.width=cw;cv.height=ch
  const c=cv.getContext('2d')
  c.fillStyle='#ffffff';c.fillRect(0,0,cw,ch)
  c.scale(scale,scale);c.translate(pad-b.left,pad-b.top)
  c.strokeStyle='#111827';c.fillStyle='#111827';c.lineCap=c.lineJoin='round'
  for(const l of strokes){
    const pts=l.points
    if(!pts?.length)continue
    const box=bounds([l])
    const extent=Math.max(box.right-box.left,box.bottom-box.top)
    if(pts.length===1||extent<2/scale){
      c.beginPath()
      c.arc(pts[0][0],pts[0][1],Math.max(2.8/scale,(l.width||4)*.55),0,Math.PI*2)
      c.fill()
      continue
    }
    const baseW=Math.max(3.2/scale,Math.min(Math.max(4/scale,l.width||4),6.5/scale))
    c.lineWidth=extent<24/scale?Math.min(baseW,3.4/scale):baseW
    c.beginPath()
    c.moveTo(pts[0][0],pts[0][1])
    if(pts.length>=3){
      for(let i=1;i<pts.length-1;i++){
        const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2
        c.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)
      }
      c.lineTo(pts.at(-1)[0],pts.at(-1)[1])
    }else c.lineTo(pts[1][0],pts[1][1])
    c.stroke()
  }
  return cv.toDataURL('image/png')
}

async function recognizeMathWithAI(cfg,strokes){
  const headers={'Content-Type':'application/json'}
  const mathpix=cfg.provider==='mathpix'
  let url,payload
  if(mathpix){
    url='https://api.mathpix.com/v3/strokes'
    headers.app_id=cfg.appId
    headers.app_key=cfg.key
    const axis=i=>strokes.map(l=>l.points.map(pt=>Math.round(pt[i])))
    payload={strokes:{strokes:{x:axis(0),y:axis(1)}},formats:['latex_styled']}
  }else{
    url=cfg.url
    if(cfg.key)headers.Authorization='Bearer '+cfg.key
    const isGpt5=/^gpt-5\b/i.test(cfg.model)
    payload={
      model:cfg.model,
      ...(isGpt5?{max_completion_tokens:1024}:{temperature:0,max_tokens:1024}),
      messages:[{role:'user',content:[
        {type:'text',text:'Transcribe the handwritten math into LaTeX without solving it. Preserve case, superscripts, subscripts and primes. If there are multiple lines or parallel equations, separate them cleanly with \\\\ inside \\begin{aligned}...\\end{aligned} or with \\\\. Return only raw LaTeX with no delimiters or explanation.'},
        {type:'image_url',image_url:{url:renderStrokesForOcr(strokes)}}
      ]}]
    }
    if(/^qwen3\.[578]-flash(?:-|$)/i.test(cfg.model))payload.enable_thinking=false
  }
  const res=await require('obsidian').requestUrl({url,method:'POST',headers,body:JSON.stringify(payload),throw:false})
  if(res.status<200||res.status>=300){
    let detail=''
    try{
      const err=JSON.parse(res.text||'{}')
      const msg=err?.error?.message||(Array.isArray(err)?err[0]?.error?.message:'')||err?.message||''
      if(typeof msg==='string'&&msg.trim())detail=' · '+msg.trim().replace(/[\r\n]+/g,' ').slice(0,100)
    }catch{ /* Non-JSON HTTP error body. */ }
    throw Error('HTTP '+res.status+detail)
  }
  const json=JSON.parse(res.text)
  const choice=json?.choices?.[0]
  if(json?.error){
    const msg=typeof json.error==='string'?json.error:json.error?.message||'API error'
    throw Error(String(msg).replace(/[\r\n]+/g,' ').slice(0,100))
  }
  if(choice?.finish_reason==='length')throw Error('Output truncated (max_tokens)')
  const raw=mathpix?json?.latex_styled:choice?.message?.content??json?.message?.content
  if(typeof raw!=='string')return null
  const tex=raw.trim()
    .replace(/^```(?:latex|tex)?\s*/i,'').replace(/\s*```$/,'').trim()
    .replace(/\$\$\s*\$\$/g,' \\\\ ')
    .replace(/\$\s*\n+\s*\$/g,' \\\\ ')
    .replace(/^\$\$?|\$\$?$/g,'').replace(/^\\[([]|\\[)\]]$/g,'').trim()
  return tex&&tex.length<=2000&&cleanText(tex)?tex:null
}
async function testMathAiConfig(cfg){
  const sample=[
    {width:4,points:[[20,18],[20,62]]},
    {width:4,points:[[48,40],[82,40]]},{width:4,points:[[65,23],[65,57]]},
    {width:4,points:[[110,18],[110,62]]}
  ]
  const started=Date.now()
  const tex=await recognizeMathWithAI(cfg,sample)
  if(!tex)throw Error('Empty LaTeX response')
  return {tex,ms:Date.now()-started}
}

// Fast zero-dependency local single-character/symbol recognizer for instant zero-AI local patch previews.
// Uses stroke-order-, stroke-count-, and start-point-invariant 16x16 blurred raster cosine similarity + aspect ratio.
let localCharTemplates=null
const LOCAL_GRID=16
function rasterizeCharStrokes(rawStrokes){
  const b=bounds(rawStrokes.map(pts=>({points:pts})))
  const bw=Math.max(1,b.right-b.left),bh=Math.max(1,b.bottom-b.top)
  const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2
  // Semi-anisotropic scaling absorbs natural tall-skinny / wide-flat handwriting ratios
  // while keeping extreme bars ('-', '1', 'i') isotropic so tiny tilt never magnifies into a diagonal.
  const sx=bw*3.8<bh?bh:Math.max(bw,bh*0.32,1),sy=bh*3.8<bw?bw:Math.max(bh,bw*0.32,1)
  const grid=new Float32Array(LOCAL_GRID*LOCAL_GRID)
  const splat=(gx,gy)=>{
    const ix=Math.round(gx),iy=Math.round(gy)
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const x=ix+dx,y=iy+dy
      if(x<0||x>=LOCAL_GRID||y<0||y>=LOCAL_GRID)continue
      const w=Math.exp(-((x-gx)*(x-gx)+(y-gy)*(y-gy))/1.15)
      const idx=y*LOCAL_GRID+x
      if(w>grid[idx])grid[idx]=w
    }
  }
  const span=LOCAL_GRID-4,half=(LOCAL_GRID-1)/2
  for(const pts of rawStrokes){
    for(let i=0;i<pts.length;i++){
      const x0=(pts[i][0]-cx)/sx*span+half
      const y0=(pts[i][1]-cy)/sy*span+half
      splat(x0,y0)
      if(i>0){
        const px=(pts[i-1][0]-cx)/sx*span+half
        const py=(pts[i-1][1]-cy)/sy*span+half
        const steps=Math.max(1,Math.ceil(Math.hypot(x0-px,y0-py)*2))
        for(let s=1;s<steps;s++)splat(px+(x0-px)*s/steps,py+(y0-py)*s/steps)
      }
    }
  }
  let mag=0
  for(let i=0;i<grid.length;i++)mag+=grid[i]*grid[i]
  mag=Math.sqrt(mag)||1
  for(let i=0;i<grid.length;i++)grid[i]/=mag
  return {grid,ar:bw/bh}
}
function buildLocalCharTemplates(){
  const raw=[
    // Digits 0-9
    ['0','0',0,[[[50,10],[26,50],[50,90],[74,50],[50,10]]]],
    ['1','1',0,[[[50,10],[50,90]]]],
    ['1','1',0,[[[32,26],[52,10],[52,90]]]],
    ['2','2',0,[[[24,30],[48,12],[74,28],[66,52],[22,86],[80,86]]]],
    ['3','3',0,[[[26,20],[58,12],[76,30],[44,48],[78,68],[56,88],[24,80]]]],
    ['4','4',0,[[[58,12],[20,62],[82,62]],[[64,14],[64,88]]]],
    ['4','4',0,[[[24,14],[24,58],[80,58]],[[66,14],[66,88]]]],
    ['5','5',0,[[[76,14],[30,14],[26,46],[62,44],[78,68],[52,88],[24,80]]]],
    ['6','6',0,[[[68,14],[34,36],[22,68],[48,88],[76,68],[54,48],[24,64]]]],
    ['7','7',0,[[[22,16],[78,16],[40,88]]]],
    ['7','7',0,[[[22,16],[78,16],[40,88]],[[36,52],[70,52]]]],
    ['8','8',0,[[[52,14],[26,30],[52,50],[78,70],[50,88],[24,70],[50,50],[74,30],[52,14]]]],
    ['9','9',0,[[[74,34],[48,14],[24,32],[46,54],[74,36],[64,88]]]],
    // Lowercase a-z (including print & cursive variants, 1-stroke & 2-stroke)
    ['a','a',0,[[[74,30],[46,20],[22,44],[42,78],[74,50],[74,24],[74,80]]]],
    ['a','a',0,[[[74,30],[46,20],[22,44],[42,78],[74,50],[74,24],[74,80],[86,82]]]],
    ['a','a',0,[[[30,22],[60,16],[72,40],[72,82]],[[72,48],[34,48],[22,68],[44,82],[72,72]]]],
    ['b','b',0,[[[24,8],[24,88],[28,50],[58,36],[80,58],[58,86],[26,84]]]],
    ['c','c',0,[[[78,24],[48,14],[22,48],[46,84],[78,74]]]],
    ['d','d',0,[[[72,42],[44,32],[22,56],[44,84],[74,64],[74,10],[74,86]]]],
    ['e','e',0,[[[24,52],[78,50],[72,26],[44,20],[22,48],[46,82],[80,74]]]],
    ['f','f',0,[[[74,16],[52,10],[40,34],[40,88]],[[22,46],[68,46]]]],
    ['g','g',0,[[[72,26],[42,16],[22,40],[46,62],[72,42],[72,22],[72,82],[44,94],[22,82]]]],
    ['h','h',0,[[[26,10],[26,86],[30,48],[58,38],[76,56],[76,86]]]],
    ['i','i',0,[[[50,36],[50,86]],[[50,16],[50,20]]]],
    ['j','j',0,[[[58,36],[58,78],[42,92],[24,82]],[[58,16],[58,20]]]],
    ['k','k',0,[[[26,10],[26,88]],[[76,34],[28,58],[78,86]]]],
    ['l','l',0.02,[[[48,10],[48,80],[64,86]]]],
    ['m','m',0,[[[14,82],[16,32],[32,26],[48,46],[48,82],[52,40],[68,26],[86,46],[86,82]]]],
    ['n','n',0,[[[24,84],[24,30],[48,22],[74,42],[74,84]]]],
    ['o','o',0,[[[50,18],[22,48],[50,82],[78,48],[50,18]]]],
    ['p','p',0,[[[26,22],[26,94],[28,36],[58,22],[78,44],[56,66],[28,62]]]],
    ['q','q',0,[[[74,34],[46,20],[22,44],[46,66],[74,44],[74,94]]]],
    ['r','r',0,[[[28,84],[28,30],[44,24],[74,28]]]],
    ['s','s',0,[[[76,22],[44,14],[24,30],[50,50],[78,68],[54,86],[22,78]]]],
    ['t','t',0,[[[46,12],[46,78],[64,86]],[[22,38],[72,38]]]],
    ['t','t',0,[[[50,12],[50,86]],[[22,34],[78,34]]]],
    ['u','u',0,[[[24,24],[24,72],[48,84],[74,66],[74,24],[74,84]]]],
    ['u','u',0,[[[24,24],[24,72],[48,84],[74,72],[74,24]]]],
    ['v','v',0,[[[22,22],[50,84],[78,22]]]],
    ['w','w',0,[[[12,24],[30,82],[50,36],[70,82],[88,24]]]],
    ['x','x',0,[[[22,22],[78,78]],[[78,22],[22,78]]]],
    ['y','y',0,[[[22,22],[52,60]],[[78,22],[30,92]]]],
    ['y','y',0,[[[20,20],[48,55],[76,20]],[[48,55],[48,90]]]],
    ['y','y',0,[[[24,22],[28,56],[52,62],[74,42],[74,22],[72,82],[44,94],[24,84]]]],
    ['z','z',0,[[[22,24],[78,24],[22,78],[78,78]]]],
    ['z','z',0,[[[22,24],[78,24],[22,78],[78,78]],[[34,52],[68,52]]]],
    // Common uppercase (tiny +0.025 tiebreak so math lowercase wins exact shape ties like c/C, p/P, x/X)
    ['A','A',0.01,[[[18,86],[50,12],[82,86]],[[30,60],[70,60]]]],
    ['B','B',0.01,[[[22,10],[22,86]],[[22,12],[64,16],[66,44],[24,48],[70,54],[70,82],[22,86]]]],
    ['C','C',0.025,[[[76,20],[42,12],[18,50],[42,88],[76,80]]]],
    ['D','D',0.01,[[[22,10],[22,86]],[[22,12],[68,26],[70,70],[22,86]]]],
    ['E','E',0.01,[[[26,14],[26,86],[78,86]],[[26,14],[76,14]],[[26,50],[68,50]]]],
    ['F','F',0.01,[[[28,14],[28,86]],[[28,14],[76,14]],[[28,48],[68,48]]]],
    ['G','G',0.01,[[[76,24],[44,12],[18,50],[44,88],[76,74],[76,52],[50,52]]]],
    ['H','H',0.01,[[[24,14],[24,86]],[[76,14],[76,86]],[[24,50],[76,50]]]],
    ['L','L',0.01,[[[26,14],[26,84],[78,84]]]],
    ['M','M',0.01,[[[16,84],[22,16],[50,62],[78,16],[84,84]]]],
    ['N','N',0.01,[[[22,84],[22,16],[78,84],[78,16]]]],
    ['P','P',0.025,[[[24,10],[24,88]],[[24,12],[68,14],[70,48],[24,52]]]],
    ['R','R',0.01,[[[24,10],[24,88]],[[24,12],[68,14],[68,46],[24,50],[74,88]]]],
    ['T','T',0.01,[[[18,18],[82,18]],[[50,18],[50,86]]]],
    // Operators, delimiters & common Greek letters
    ['-','−',0,[[[14,50],[86,50]]]],
    ['+','+',0,[[[50,16],[50,84]],[[16,50],[84,50]]]],
    ['=','=',0,[[[16,36],[84,36]],[[16,64],[84,64]]]],
    ['<','<',0,[[[74,20],[24,50],[74,80]]]],
    ['>','>',0,[[[26,20],[76,50],[26,80]]]],
    ['(','(',0,[[[64,12],[36,50],[64,88]]]],
    [')',')',0,[[[36,12],[64,50],[36,88]]]],
    ['/','/',0,[[[72,14],[28,86]]]],
    [',',',',0.02,[[[58,24],[54,58],[36,86]]]],
    ['\\times','×',0.015,[[[22,22],[78,78]],[[78,22],[22,78]]]],
    ['\\alpha','α',0.01,[[[78,24],[46,78],[22,52],[46,24],[78,78]]]],
    ['\\beta','β',0.01,[[[28,90],[32,20],[56,12],[72,28],[42,48],[76,66],[52,84],[30,78]]]],
    ['\\pi','π',0.01,[[[14,24],[86,24]],[[34,26],[30,84]],[[66,26],[68,84]]]],
    ['\\theta','θ',0.01,[[[50,12],[26,50],[50,88],[74,50],[50,12]],[[26,50],[74,50]]]],
    ['\\lambda','λ',0.01,[[[28,14],[74,86]],[[50,50],[24,86]]]],
    ['\\Delta','Δ',0.01,[[[50,14],[16,84],[84,84],[50,14]]]],
    ['\\infty','∞',0.01,[[[50,50],[26,26],[14,50],[26,74],[50,50],[74,26],[86,50],[74,74],[50,50]]]],
    ['\\pm','±',0.01,[[[50,12],[50,62]],[[20,37],[80,37]],[[20,82],[80,82]]]],
    ['\\le','≤',0.01,[[[74,16],[24,42],[74,66]],[[24,84],[76,84]]]],
    ['\\ge','≥',0.01,[[[26,16],[76,42],[26,66]],[[24,84],[76,84]]]],
    ['\\neq','≠',0.01,[[[16,36],[84,36]],[[16,64],[84,64]],[[72,14],[28,86]]]]
  ]
  return raw.map(([latex,label,bias,strokes])=>({latex,label,bias,...rasterizeCharStrokes(strokes)}))
}
function guessLocalMathChar(strokes){
  if(!strokes?.length||strokes.length>5)return []
  const valid=strokes.filter(l=>l.points?.length)
  if(!valid.length)return []
  // Drop accidental stray micro-dots unless positioned directly above a tall narrow stem (i / j).
  const real=valid.filter(l=>{const lb=bounds([l]);return Math.max(lb.right-lb.left,lb.bottom-lb.top)>=6})
  if(!real.length)return []
  const rb=bounds(real),rbW=rb.right-rb.left,rbH=Math.max(1,rb.bottom-rb.top)
  const kept=valid.filter(l=>{
    const lb=bounds([l])
    if(Math.max(lb.right-lb.left,lb.bottom-lb.top)>=6)return true
    const dotCx=(lb.left+lb.right)/2,stemCx=(rb.left+rb.right)/2
    return rbW<rbH*0.65&&lb.bottom<rb.top+12&&Math.abs(dotCx-stemCx)<Math.max(20,rbH*0.45)
  })
  if(kept.length>4)return []
  const b=bounds(kept)
  const bw=b.right-b.left,bh=b.bottom-b.top
  // Wide multi-stroke expressions (e.g. a+b or fractions) belong to AI recognition.
  if(kept.length>=3&&bw>Math.max(1,bh)*2.3)return []
  localCharTemplates??=buildLocalCharTemplates()
  const norm=rasterizeCharStrokes(kept.map(l=>l.points))
  const bestByLatex=new Map()
  for(const tpl of localCharTemplates){
    let dot=0
    for(let i=0;i<norm.grid.length;i++)dot+=norm.grid[i]*tpl.grid[i]
    const clampAr=v=>Math.min(5.5,Math.max(0.18,v))
    const arDiff=Math.abs(Math.log(clampAr(norm.ar)/clampAr(tpl.ar)))
    const score=(1-dot)+0.075*arDiff+tpl.bias
    const prev=bestByLatex.get(tpl.latex)
    if(!prev||score<prev.score)bestByLatex.set(tpl.latex,{latex:tpl.latex,label:tpl.label,score})
  }
  const ranked=[...bestByLatex.values()].sort((a,b)=>a.score-b.score)
  if(!ranked.length||ranked[0].score>0.52)return []
  return ranked.filter(c=>c.score<=Math.min(0.56,ranked[0].score+0.22)).slice(0,4)
}
