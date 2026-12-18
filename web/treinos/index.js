import { catalog,groups,gear } from './catalog.js'
import { dateKey,week,shift,empty,sample,exercise,validate,mediaURL,move,duplicate,start,record,finish,createPlan,reorder,undo,remaining } from './model.js'
import { localStore,Conflict } from './storage.js'
import { css } from './style.js'
import { figure } from './figure.js'
import { esc,button,ib,form,field,options,parameters,media,navigation,planner,filters,results,live,historyView,fmt,title } from './views.js'
export { localStore,httpStore } from './storage.js'

const clean=()=>({query:'',group:'',gear:''})
const filterBar=()=>button('custom','Cadastrar exercício','plus','link')
const confirmForm=(action,message,label)=>form(action,'<p>'+message+'</p>',label)
const dateInput=(value,label='Data')=>field('day',label,value,'date','min="1000-01-01" max="9999-12-31"')
const params=(f,prefix='')=>Object.fromEntries(['sets','min','max','rest','kg'].map(k=>[k,Number(f.get(prefix+k))]))

export class TrainingPlanner extends HTMLElement {
  constructor(){
    super()
    this.root=this.attachShadow({mode:'open'})
    // A folha construída não depende de liberar estilos inline na política do host.
    const folha = new CSSStyleSheet()
    folha.replaceSync(css)
    this.root.adoptedStyleSheets = [folha]
    this.root.innerHTML='<div class="shell"></div><dialog></dialog>'
    this.shell=this.root.querySelector('.shell')
    this.dialog=this.root.querySelector('dialog')
    this.q=clean()
    this.day=dateKey()
    this.tab='week'
    this.find=id=>this.list.find(x=>x.id===id)
    this.root.addEventListener('click',ev=>{
      const b=ev.target.closest('[data-act]')
      if(b) this.run(()=>this.action(b.dataset.act,b.dataset.value))
    })
    this.root.addEventListener('submit',ev=>{
      ev.preventDefault()
      const form=ev.target
      this.run(()=>this.submit(form.dataset.form,new FormData(form)))
    })
    this.root.addEventListener('input',ev=>{
      const el=ev.target
      if(el.closest('.filters')){
        this.q[el.name]=el.value
        this.refreshResults()
      }
      if(el.closest('[data-form=items]')){
        this.dirty=true
        this.shell.querySelector('.status span').textContent='Alterações pendentes'
      }
    })
    this.root.addEventListener('error',ev=>{
      if(ev.target.matches?.('video,img')){
        const msg=document.createElement('small')
        msg.textContent='Mídia indisponível'
        ev.target.replaceWith(msg)
      }
    },true)
    this.dialog.addEventListener('cancel',ev=>{ ev.preventDefault(); if(!this.busy)this.close() })
    this.root.addEventListener('dragstart',ev=>{
      const grip=ev.target.closest('.grip')
      if(!grip) return ev.preventDefault()
      const row=grip.closest('.item')
      this.drag=Number(row.dataset.index)
      ev.dataTransfer.setData('text/plain',String(this.drag))
      row.classList.add('dragging')
    })
    this.root.addEventListener('dragover',ev=>{if(this.drag!=null && ev.target.closest('.item')) ev.preventDefault()})
    this.root.addEventListener('drop',ev=>{
      const row=ev.target.closest('.item'),from=this.drag
      if(row && from!=null){
        ev.preventDefault()
        this.run(()=>this.reorder(from,Number(row.dataset.index)))
      }
    })
    this.root.addEventListener('dragend',()=>{
      this.drag=null
      this.root.querySelector('.dragging')?.classList.remove('dragging')
    })
    this.beforeUnload=ev=>{if(this.dirty){ev.preventDefault();ev.returnValue=true}}
    this.onFocus=()=>{
      if(!this.busy && !this.dirty && !this.dialog.open && this.tab!=='live' && this.data && !this.root.activeElement?.closest('.filters'))
        this.refreshOnFocus()
    }
  }
  encerrar(){
    this.encerrado=true
    this.remove()
    this.dialog.close()
    this.dialog.replaceChildren()
    this.shell.replaceChildren()
    this.data=null
    this.list=[]
    this.q=clean()
    this.dirty=false
    this.store=null
    this.aoConfirmar=null
    this.addId=null
    this.rev=undefined
  }
  connectedCallback(){
    if(this.encerrado) return
    this.store??=localStore()
    this.timer=setInterval(()=>this.tick(),500)
    window.addEventListener('focus',this.onFocus)
    window.addEventListener('beforeunload',this.beforeUnload)
    this.run(()=>this.load(!this.data))
  }
  disconnectedCallback(){
    clearInterval(this.timer)
    cancelAnimationFrame(this.frame)
    window.removeEventListener('focus',this.onFocus)
    window.removeEventListener('beforeunload',this.beforeUnload)
    this.dialog.close()
  }
  async run(fn){
    if(this.busy || this.encerrado) return
    this.busy=true
    this.setAttribute('aria-busy','true')
    const region=this.dialog.open?this.dialog:this.shell
    region.querySelector('.error')?.replaceChildren()
    try { await fn() }
    catch(e){
      if(this.encerrado) return
      const target=(this.dialog.open?this.dialog:this.shell).querySelector('.error')
      if(target){
        if(!this.data) this.shell.querySelector('p')?.remove()
        const reload=e instanceof Conflict || !this.data
        target.innerHTML='<span class="errmsg">'+esc(e.message||'Falha ao salvar.')+'</span>'+(reload?button('reload','Recarregar'):'')
        target.scrollIntoView({block:'nearest'})
      }
      this.dispatchEvent(new CustomEvent('treino-error',{detail:e}))
    }
    finally{ this.busy=false;this.removeAttribute('aria-busy') }
  }
  // A consulta em segundo plano não deve bloquear nem interromper um clique.
  async refreshOnFocus(){
    const previous=this.rev
    try{
      const {data,revision}=await this.store.load()
      if(!this.isConnected || this.busy || this.dirty || this.dialog.open ||
         this.tab==='live' || this.root.activeElement?.closest('.filters') ||
         previous!==this.rev || revision<=previous) return
      this.data=validate(data)
      this.rev=revision
      this.render()
    }catch(e){
      if(this.encerrado) return
      this.dispatchEvent(new CustomEvent('treino-error',{detail:e}))
      const label=this.shell.querySelector('.status span')
      if(label&&!this.busy&&!this.dirty) label.textContent='Sem atualização'
    }
  }
  async load(first){
    if(!this.data) this.shell.innerHTML='<main class="wrap"><div class="error" role="alert"></div><p>Carregando treinos…</p></main>'
    const {data,revision}=await this.store.load()
    if(this.encerrado) return
    if(!first && revision===this.rev){ this.animate(); return }
    let state=data
    if(!state && this.demo){
      state=sample()
      try { this.rev=await this.store.save(state,revision) }
      catch(e){
        if(!(e instanceof Conflict)) throw e
        const latest=await this.store.load()
        this.rev=latest.revision
        state=latest.data
      }
    } else this.rev=revision
    this.data=validate(state??empty())
    if(first && !this.data.plans[this.day] && this.demo) this.day=week(this.day).find(d=>d>this.day&&this.data.plans[d])||this.day
    if(this.tab==='live'&&!this.data.current) this.tab='week'
    this.ultimaRevisao=undefined
    this.render()
  }
  async save(fn,after=()=>{}){
    const copy=structuredClone(this.data)
    fn(copy)
    validate(copy)
    const status=this.shell.querySelector('.status span')
    if(status) status.textContent='Salvando…'
    this.shell.inert=true
    this.dialog.inert=true
    try{
      const revisao=await this.store.save(copy,this.rev)
      if(this.encerrado) return
      this.rev=revisao
    }catch(err){
      if(status) status.textContent='Falha ao salvar'
      throw err
    }finally{ this.shell.inert=false;this.dialog.inert=false }
    this.data=copy
    this.dirty=false
    after()
    this.close()
    this.render()
    this.dispatchEvent(new CustomEvent('treino-change',{detail:{revision:this.rev},bubbles:true,composed:true}))
  }
  async flush(){
    if(!this.dirty) return
    const el=this.shell.querySelector('form[data-form=items]')
    if(!el.reportValidity()) throw Error('Confira os valores antes de continuar.')
    return this.submit('items',new FormData(el))
  }
  render(){
    if(this.encerrado) return
    const {data,day,find,tab}=this
    this.list=[...catalog,...data.extra].map(x=>{
      if(this.semMidiaExterna) return x.media?{...x,media:""}:x
      const source=this.mediaById?.[x.id]
      return source?{...x,media:mediaURL(source.url),type:source.type}:x
    })
    const resume=data.current && tab!=='live'?button('resume','Retomar '+esc(data.current.plan.name),'play','primary full heading'):''
    let view
    if(tab==='week') view=planner(data,day,find)
    if(tab==='live') view=live(data.current,find)
    if(tab==='log') view=historyView(data.logs,find)
    if(tab==='list') view='<div class="between"><h1>Exercícios</h1>'+filterBar()+'</div>'+filters(this.q)
    this.shell.innerHTML=navigation(tab,this.brand,this.rev>0)+'<main class="wrap"><div class="error" role="alert"></div>'+resume+view+'</main>'
    this.refreshResults()
    this.tick()
    this.animate()
    if(this.aoConfirmar && this.ultimaRevisao!==this.rev){
      this.ultimaRevisao=this.rev
      queueMicrotask(()=>this.aoConfirmar?.())
    }
  }
  refreshResults(){
    const el=(this.dialog.open?this.dialog:this.shell).querySelector('.results')
    if(el) el.innerHTML=results(this.list,this.q)
  }
  tick(){
    const s=this.data?.current
    if(this.tab!=='live'||!s) return
    const time=remaining(s)
    const timer=this.shell.querySelector('.timer')
    if(timer){
      timer.hidden=!time
      timer.querySelector('.left').textContent=fmt(time)
    }
    const elapsed=this.shell.querySelector('.elapsed')
    if(elapsed) elapsed.textContent=fmt(Math.max(0,Math.floor((Date.now()-s.start)/1000)))
  }
  animate(){
    cancelAnimationFrame(this.frame)
    const area=this.dialog.open?this.dialog:this.shell
    const node=area.querySelector('[data-pose]')
    if(!node||!this.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x=this.find(node.dataset.pose)
    let prev=-100
    const loop=t=>{
      if(t-prev>55){ node.innerHTML=figure(x,(1-Math.cos(t*.002))/2); prev=t }
      this.frame=requestAnimationFrame(loop)
    }
    this.frame=requestAnimationFrame(loop)
  }
  modal(heading,body,wide=false){
    this.dialog.className=wide?'wide':''
    this.dialog.setAttribute('aria-labelledby','dialog-title')
    this.dialog.innerHTML=`<div class="between heading"><h2 id="dialog-title">${esc(heading)}</h2>${ib('close','Fechar','close')}</div><div class="error" role="alert"></div>${body}`
    if(!this.dialog.open)this.dialog.showModal()
    this.dialog.scrollTop=0
    this.dialog.querySelector('input:not([type=date])')?.focus({preventScroll:true})
    this.refreshResults()
    this.animate()
  }
  close(){
    this.dialog.close()
    this.dialog.replaceChildren()
    this.animate()
  }
  async reorder(from,to){
    await this.flush()
    return this.save(d=>reorder(d,this.day,from,to))
  }
  async action(key,value){
    if(key==='reload'){
      if(this.dirty && !this.dialog.open && !window.confirm('Descartar alterações locais e recarregar?')) return
      this.close()
      await this.load(true)
      this.dirty=false
      return
    }
    await this.flush()
    if(this.encerrado) return
    const {day,data,find}=this, plan=data.plans[day],i=Number(value)
    switch(key){
      case 'close': return this.close()
      case 'tab': this.tab=value;break
      case 'day': this.day=value;break
      case 'today': this.day=dateKey();break
      case 'prev': case 'next': this.day=shift(day,key==='prev'?-7:7);break
      case 'new':case 'editplan':{
        const p=key==='new'?null:plan
        const free=week(day).find(d=>!data.plans[d])||shift(week(day)[0],7)
        return this.modal(p?'Editar treino':'Novo treino',form(key,
          field('name','Nome do treino',p?.name,'text','maxlength="60" placeholder="Ex.: Peito e tríceps"')+
          (p?'':dateInput(plan?free:day))+field('minutes','Duração (min)',p?.minutes??45,'number','min="1" max="600"'),p?'Salvar':'Criar treino'))
      }
      case 'move':return this.modal('Mover treino',form('move',dateInput(day,'Nova data'),'Mover treino'))
      case 'duplicate':return this.modal('Duplicar semana',form('duplicate','<p>Selecione um dia da semana de destino. Os treinos manterão os mesmos dias da semana.</p>'+dateInput(shift(day,7),'Semana de destino'),'Duplicar'))
      case 'delete':return this.modal('Excluir treino',confirmForm('delete','Excluir “'+esc(plan.name)+'” de '+title(day)+'? O histórico será mantido.','Excluir'))
      case 'pick':
      case 'backsearch':
        if(key==='pick') this.q=clean()
        return this.modal('Adicionar exercício',filterBar()+filters(this.q),true)
      case 'custom':return this.modal('Cadastrar exercício',form('custom',
        field('name','Nome',this.q.query,'text','maxlength="80"')+
        '<div class="formgrid"><label>Grupo muscular<select name="group">'+options(groups,this.q.group)+'</select></label><label>Equipamento<select name="equipment">'+options(gear,this.q.gear)+'</select></label></div>'+
        '<label>Músculos secundários (opcional)<input name="secondary" maxlength="100"></label><label>Instruções (opcional)<textarea name="tip" maxlength="600"></textarea></label>'+
        (this.semMidiaExterna?'<input type="hidden" name="media" value=""><input type="hidden" name="type" value="image">':
        '<label>Mídia (opcional)<input type="url" name="media" placeholder="https://…" maxlength="2048"></label><label>Formato<select name="type"><option value="image">Imagem ou GIF</option><option value="video">Vídeo</option></select></label>'),'Cadastrar'))
      case 'inspect':case 'detail':{
        const x=find(key==='inspect'?plan.items[i].id:value)
        return this.modal(x.name,`<div class="stack">${media(x)}<div class="actions"><span class="pill">${esc(x.group)}</span><span class="pill">${esc(x.equipment)}</span></div>
          ${x.secondary?'<p>Também trabalha '+esc(x.secondary)+'</p>':''}<p>${esc(x.tip)}</p>
          ${x.pose&&!x.media?'<small>Ilustração esquemática do movimento.</small>':''}
          ${key==='inspect'?button('edititem','Editar séries e carga','edit','primary',i):this.tab==='live'?'':button('add','Adicionar ao treino','plus','primary',x.id)}
          ${this.tab!=='live'&&key!=='inspect'?button('backsearch','Voltar à busca'):''}</div>`)
      }
      case 'add':{
        this.addId=value
        const plans=Object.keys(data.plans).sort()
        const selected=plan?day:plans.find(d=>d>=day)||plans.at(-1)
        return this.modal(find(value).name,plans.length?form('add',
          '<label>Treino<select name="day">'+plans.map(d=>`<option value="${d}" ${d===selected?'selected':''}>${title(d)} · ${esc(data.plans[d].name)}</option>`).join('')+'</select></label>'+parameters(exercise(value)),'Adicionar'):
          '<div class="stack">Crie um treino para adicionar este exercício.'+button('new','Novo treino','plus','primary')+'</div>')
      }
      case 'edititem':{
        this.index=i
        const x=plan.items[i]
        return this.modal(find(x.id).name,form('edititem',parameters(x)+'<div class="actions">'+
          (i?button('up','Subir','up'):'')+(i<plan.items.length-1?button('down','Descer','down'):'')+button('remove','Remover','trash','danger')+'</div>','Salvar'))
      }
      case 'up':case 'down':return this.reorder(this.index,this.index+(key==='up'?-1:1))
      case 'remove':return this.modal('Remover exercício',confirmForm('remove','Remover '+esc(find(plan.items[this.index].id).name)+' deste treino?','Remover'))
      case 'start':return this.save(d=>start(d,day),()=>this.tab='live')
      case 'resume':this.tab='live';break
      case 'pause':this.tab='week';break
      case 'skip':return this.save(d=>d.current.until=0)
      case 'undo':return this.save(d=>undo(d))
      case 'discard':return this.modal('Descartar sessão',confirmForm('discard','Encerrar sem registrar esta sessão?','Descartar'))
      case 'finish':return this.modal('Finalizar treino',confirmForm('finish',data.current.done.length===1?'Salvar a série realizada no histórico?':'Salvar as '+data.current.done.length+' séries realizadas no histórico?','Finalizar'))
    }
    this.render()
  }
  async submit(key,f){
    const vals=Object.fromEntries(f),{day,name,minutes}=vals
    const select=()=>{this.day=day;this.tab='week'}
    switch(key){
      case 'new':return this.save(d=>createPlan(d,day,name,+minutes),select)
      case 'editplan':return this.save(d=>Object.assign(d.plans[this.day],{name:name.trim(),minutes:+minutes}))
      case 'delete':return this.save(d=>delete d.plans[this.day])
      case 'duplicate':return this.save(d=>duplicate(d,this.day,day),select)
      case 'move':return this.save(d=>move(d,this.day,day),select)
      case 'custom':{
        const id='custom-'+crypto.randomUUID()
        await this.save(d=>d.extra.push({...vals,id,name:name.trim(),media:mediaURL(vals.media)}),()=>this.q=clean())
        if(!this.encerrado) return this.action('detail',id)
        return
      }
      case 'add':return this.save(d=>d.plans[day].items.push({id:this.addId,...params(f)}),select)
      case 'items':return this.save(d=>d.plans[this.day].items.forEach((x,i)=>Object.assign(x,params(f,i+'-'))))
      case 'edititem':return this.save(d=>Object.assign(d.plans[this.day].items[this.index],params(f)))
      case 'remove':return this.save(d=>d.plans[this.day].items.splice(this.index,1))
      case 'record':return this.save(d=>record(d,+vals.kg,+vals.reps))
      case 'discard':return this.save(d=>d.current=null,()=>this.tab='week')
      case 'finish':return this.save(d=>finish(d),()=>this.tab='log')
    }
  }
}

if(!customElements.get('ritmo-treinos')) customElements.define('ritmo-treinos',TrainingPlanner)
export function mount(target,{store=localStore(),demo=false,brand='',mediaById={},dia=dateKey(),semMidiaExterna=false,aoConfirmar}={}){
  const element=document.createElement('ritmo-treinos')
  Object.assign(element,{store,demo,brand,mediaById,day:dia,semMidiaExterna,aoConfirmar})
  target.append(element)
  return element
}
