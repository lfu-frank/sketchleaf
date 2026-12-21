class Board {
  constructor(plugin,id,legacy=false) {
    this.plugin=plugin
    this.vault=plugin.app.vault
    this.id=id
    this.legacy=legacy
    this.path=pathOf(id,legacy)
    this.recoveryKey='sketchleaf:unsaved:v1:'+this.path
    this.views=new Set()
    this.disk=[]
    this.outbox=[]
    this.applied=new Set()
    this.pending=[]
    this.undo=[]
    this.redo=[]
    this.status=t('正在读取')
    this.ready=false
  }
  get committedLines(){return this.shared??this.disk}
  get lines(){
    if(!this.localDraft)return this.committedLines
    if(this.draftBase!==this.committedLines){
      this.draftBase=this.committedLines
      this.draftLines=apply(this.draftBase,this.localDraft)
    }
    return this.draftLines
  }
  get draftKey(){return 'sketchleaf:local-draft:v1:'+this.path}
  restoreDraft(){
    if(this.diagnostic||this.draftLoaded)return
    const raw=this.plugin.app.loadLocalStorage?.(this.draftKey)
    if(raw)this.localDraft=validateEdit(JSON.parse(raw))
    this.draftLoaded=true
  }
  storeDraft(){
    try{
      this.plugin.app.saveLocalStorage(this.draftKey,this.localDraft?JSON.stringify(this.localDraft):null)
      this.draftError=false
    }catch{
      if(!this.draftError)new Notice(tr('草稿暂存失败，请在退出前点完成','Draft storage unavailable. Tap Done before leaving.'))
      this.draftError=true
    }
  }
  edit(delta,history=true,ink=false){
    if(this.diagnostic||!(this.localDraft||this.mirror||this.shared||this.plugin.options?.live&&this.plugin.device&&!this.plugin.offline))
      return this.change(delta,history,ink)
    if(history)this.record(delta)
    const draft=this.localDraft??={op:uid(),remove:[],add:[]}
    const draftAddIds=new Set(draft.add.map(l=>l.id))
    const committed=new Map(this.committedLines.map(l=>[l.id,l]))
    const removed=new Set(draft.remove.map(l=>l.id))
    for(const l of delta.remove){
      if(!draftAddIds.has(l.id)||committed.has(l.id))removed.add(l.id)
    }
    const add=[]
    for(const l of delta.add){
      const base=removed.has(l.id)?committed.get(l.id):null
      if(base&&(base===l||encode([base])===encode([l]))){
        removed.delete(l.id)
      }else add.push(l)
    }
    draft.remove=Array.from(removed,id=>({id}))
    draft.add=apply(draft.add,{remove:delta.remove,add})
    if(!draft.remove.length&&!draft.add.length)this.localDraft=null
    this.draftBase=this.draftLines=null
    this.storeDraft()
    this.refreshViews()
  }
  submit(){
    const draft=this.localDraft
    if(!draft)return true
    if(this.waiting&&!this.canQueueInk){
      new Notice(tr('草稿已保留，请连接后再点完成','Draft retained. Reconnect and tap Done.'))
      return false
    }
    this.localDraft=this.draftBase=this.draftLines=null
    this.change(draft,false,false,true)
    this.storeDraft()
    return true
  }
  record(delta){
    this.undo.push(delta)
    if(this.undo.length>80)this.undo.shift()
    this.redo=[]
  }
  set lines(value){this.disk=value}
  get waiting(){return this.mirror?!this.mirror.sender&&!this.mirror.lines:!!this.shared}
  get canQueueInk(){
    const device=this.plugin.device
    return !!(this.ready&&this.shared&&device?.queueId&&!device.sender&&this.plugin.options.live&&
      !this.plugin.offline&&this.queueKey==='sketchleaf:pending:'+device.queueId+':'+this.path)
  }
  // A client never races the host to write the same SVG. Keep unacknowledged
  // operations local, scoped to the paired room and board, across reloads.
  join(session){
    const room=this.plugin.device?.queueId||session.link?.room
    const key=room?'sketchleaf:pending:'+room+':'+this.path:null
    if(key!==this.queueKey){
      this.queueKey=key
      this.outbox=[]
      if(key)try{
        const raw=this.plugin.app.loadLocalStorage(key)
        if(raw)this.outbox=JSON.parse(raw).map(validateEdit)
      }catch{new Notice(tr('未能恢复待同步改动','Cannot restore pending changes'))}
    }
    const index=this.outbox.findIndex(d=>d.op===session.ack)
    if(index>=0){
      for(const d of this.outbox.splice(0,index+1))session.sent?.delete(d.op)
      this.persist()
    }
    // Receipt allows optimistic display, but only a disk acknowledgement
    // above can remove an operation from the persistent replay queue.
    const seen=this.outbox.findIndex(d=>d.op===session.received)
    this.shared=this.outbox.slice(seen+1).reduce(apply,session.lines)
    session.sendNext(this)
  }
  persist(){
    if(!this.queueKey)return
    try{this.plugin.app.saveLocalStorage(this.queueKey,this.outbox.length?JSON.stringify(this.outbox):null)}
    catch{new Notice(tr('待同步改动只保留在内存，请勿退出','Pending edits are in memory only. Keep this app open.'))}
  }
  restorePending(){
    if(this.recoveryLoaded||this.diagnostic)return
    const raw=this.plugin.app.loadLocalStorage?.(this.recoveryKey)
    if(raw){
      try{
        const edits=JSON.parse(raw).map(({remove,add})=>{
          if(!Array.isArray(remove)||!remove.every(validId)||!Array.isArray(add)||!add.every(l=>validId(l?.id)))throw Error()
          return {remove:remove.map(id=>({id})),add:decode(encode(add))}
        })
        this.pending.unshift(...edits)
      }catch{throw Error(tr('本机恢复记录损坏，已停止写入','Invalid recovery data. Saving stopped'))}
    }
    this.recoveryLoaded=true
  }
  journal(){
    if(!this.recoveryLoaded||this.diagnostic)return
    try{
      const data=this.pending.map(({remove,add})=>({remove:remove.map(l=>l.id),add}))
      this.plugin.app.saveLocalStorage(this.recoveryKey,data.length?JSON.stringify(data):null)
      this.journalError=false
    }catch{
      if(!this.journalError)new Notice(tr('本机恢复记录更新失败，请确认画板已保存后再退出','Recovery storage unavailable. Verify the board is saved before closing.'))
      this.journalError=true
    }
  }
  leave(){
    if(this.shared&&!this.error&&!this.outbox.length&&!this.writing&&encode(this.disk)===encode(this.shared))this.shared=null
  }
  get mirror(){
    const session=this.plugin.session
    return session?.streams?.get(this.path)
  }
  render() { this.mirror?.publish(); this.refreshViews() }
  refreshViews(){
    for(const view of this.views)view.draw(true)
  }
  get inking(){
    for(const v of this.views)if(v.inkPause||v.active?.pen&&v.active.startedAsInk)return true
    return false
  }
  get writing(){
    for(const v of this.views)if(v.active?.pen&&v.active.startedAsInk)return true
    return false
  }
  // Keep the live channel moving. Only the expensive file write waits for
  // a pause between words. Bound the delay for uninterrupted handwriting.
  scheduleInk(){
    const now=Date.now()
    this.inkDeadline??=now+3000
    window.clearTimeout(this.inkTimer)
    const flush=()=>{
      if(this.writing&&Date.now()<this.inkDeadline){
        this.inkTimer=window.setTimeout(flush,80)
      }else this.sync()
    }
    this.inkTimer=window.setTimeout(flush,Math.min(600,Math.max(0,this.inkDeadline-now)))
  }
  change(delta,history=true,batchInk=false,submitted=false) {
    const queue=this.waiting&&this.canQueueInk&&(submitted||batchInk&&!delta.remove.length)
    if(this.waiting&&!queue)return
    const peer=this.mirror
    if(peer&&!peer.sender&&!this.shared)this.join(peer)
    if(history)this.record(delta)
    if(queue||peer&&!peer.sender){
      this.outbox.push({remove:delta.remove.map(({id})=>({id})),add:delta.add,op:uid()})
      this.persist()
      this.shared=apply(this.shared,delta)
      if(peer?.lines)peer.sendNext(this)
      this.render()
      return
    }
    if(peer){
      // Retain touched IDs during a live session if file sync replays an older SVG.
      peer.touched??=new Map()
      for(const l of delta.remove){
        peer.touched.delete(l.id)
        peer.touched.set(l.id,null)
      }
      for(const l of delta.add){
        peer.touched.delete(l.id)
        peer.touched.set(l.id,l)
      }
      while(peer.touched.size>4096)peer.touched.delete(peer.touched.keys().next().value)
    }
    this.lines=apply(this.committedLines,delta)
    this.pending.push(delta)
    this.journal()
    this.status=t('保存中')
    this.render()
    // Journal each stroke immediately. Share one SVG write across rapid pen
    // lifts, without postponing the first stroke indefinitely.
    if(batchInk&&this.recoveryLoaded&&!this.journalError&&!this.error){
      if(peer)this.scheduleInk()
      else if(!this.busy){
        this.inkDeadline??=Date.now()+1500
        if(!this.inkTimer){
          const flush=()=>{
            if(this.writing&&Date.now()<this.inkDeadline)this.inkTimer=window.setTimeout(flush,80)
            else this.sync()
          }
          this.inkTimer=window.setTimeout(flush,240)
        }
      }else this.sync()
    }else this.sync()
  }
  mergeTouched(lines){
    const touched=this.mirror?.touched
    if(!touched?.size)return lines
    const ids=new Set(lines.map(l=>l.id))
    const remove=lines.filter(l=>touched.get(l.id)===null)
    const add=Array.from(touched.values()).filter(l=>l&&!ids.has(l.id))
    return remove.length||add.length?apply(lines,{remove,add}):lines
  }
  async sync() {
    window.clearTimeout(this.inkTimer)
    this.inkTimer=null
    this.inkDeadline=null
    if(this.busy) { this.again=true; return }
    this.busy=true
    do {
      this.again=false
      try {
        this.restoreDraft()
        this.restorePending()
        const batch=this.pending.slice()
        const file=this.vault.getAbstractFileByPath(this.path)
        if(!(file instanceof TFile)) throw Error(t('等待画板文件同步'))
        let data,saved
        if(!batch.length){
          data=await this.vault.read(file)
          // A local write also triggers a vault modify event.
          if(data===this.savedData&&this.savedLines)saved=this.savedLines
          else {
            const original=decode(data)
            const merged=this.mergeTouched(original)
            if(merged===original)saved=original
          }
        }
        if(!saved){
          let candidate,encoded
          data=await this.vault.process(file,old=>{
            const base=old===this.savedData&&this.savedLines?this.savedLines:decode(old)
            candidate=batch.reduce(apply,this.mergeTouched(base))
            encoded=encode(candidate)
            return encoded
          })
          // Preserve stable stroke references only for exactly our own bytes.
          saved=data===encoded&&candidate?candidate:decode(data)
        }
        this.savedData=data
        this.savedLines=saved
        if(batch.length){
          this.pending.splice(0,batch.length)
          this.mirror?.committed?.(batch)
          this.journal()
        }
        this.lines=this.pending.reduce(apply,saved)
        this.error=false
        if(this.mirror&&!this.mirror.sender&&this.mirror.lines)this.join(this.mirror)
        else this.leave()
        this.ready=true
        this.status=this.pending.length?t('保存中'):t('已存本地')
      } catch(e) {
        this.status=(this.pending.length?t('未保存 · '):'')+e.message+t(' · 重试')
        this.error=true
        this.again=false
        console.warn('Sketchleaf',e)
      }
      this.render()
    } while(!this.inkTimer&&(this.again || (!this.error && this.pending.length)))
    this.busy=false
    this.release()
  }
  release() {
    if(this.views.size||this.busy||this.pending.length||this.outbox.length||this.draftError)return
    if(this.mirror?.sender||this.mirror?.remoteOpen)return
    if(this.mirror)this.plugin.session.unwatch(this)
    if(this.plugin.boards.get(this.path)===this)this.plugin.boards.delete(this.path)
  }
}
