import {icon} from './icons.js'
import {figure} from './figure.js'
import {groups,gear,search} from './catalog.js'
import {dateKey,week,asDate,sequence,mediaURL} from './model.js'
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const button=(act,text,ic='',cls='',value='',attr='')=>
  `<button type="button" data-act="${act}" data-value="${esc(value)}" class="${cls}" ${attr}>${ic?icon(ic):''}${text}</button>`
export const ib=(act,title,ic,value='',cls='plain')=>button(act,'',ic,'icon '+cls,value,`title="${esc(title)}" aria-label="${esc(title)}"`)
export const field=(key,label,value,type='text',attrs='')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(value)}" ${attrs} required></label>`
export const options=(values,chosen)=>values.map(v=>`<option ${chosen===v?'selected':''}>${esc(v)}</option>`).join('')
export const submit=(text,cls='primary')=>`<button type="submit" class="${cls}">${text}</button>`
export const form=(id,body,save)=>`<form data-form="${id}" class="stack">${body}<div class="actions end">${button('close','Cancelar')}${submit(save)}</div></form>`
export const title=(day,opts={day:'numeric',month:'long',year:'numeric'})=>asDate(day).toLocaleDateString('pt-BR',opts)
export const fmt=secs=>[Math.floor(secs/60),secs%60].map(x=>String(x).padStart(2,'0')).join(':')
const reps=x=>x.min===x.max?x.min:x.min+'–'+x.max
const summary=x=>x.sets+' × '+reps(x)+' · '+x.kg+' kg · '+x.rest+' s'
const thumb=x=>`<span class="thumb">${x.media&&x.type==='image'?'<img loading="lazy" alt="" referrerpolicy="no-referrer" src="'+esc(mediaURL(x.media))+'">':figure(x)}${x.pose||x.media?'<span class="watch">'+icon('play')+'</span>':''}</span>`
const detail=(x,sub,action='detail',v=x.id)=>button(action,thumb(x)+`<span class="name">${esc(x.name)}${sub}</span>`,'','plain detail',v)
export const media=x=>x.media?
  `<div class="media">${x.type==='video'?'<video controls playsinline preload="metadata" src="'+esc(mediaURL(x.media))+'"></video>':'<img referrerpolicy="no-referrer" alt="'+esc(x.name)+'" src="'+esc(mediaURL(x.media))+'">'}</div>`
  : x.pose?`<div class="media" data-pose="${esc(x.id)}">${figure(x)}</div>`:''
export function navigation(tab,brand,synced) {
  return `<header><div class="wrap row">${brand?`<div class="brand"><svg viewBox="0 0 40 32" aria-hidden="true"><path fill="#83bb18" d="M0 30l3-12h9L9 30zm12 0 5-20h9l-5 20zm12 0 7-28h9l-7 28z"/></svg>${esc(brand)}</div>`:''}
    <nav class="tabs" aria-label="Treinos">${[['week','Minha semana','calendar'],['list','Exercícios','dumbbell'],['log','Histórico','history']].map(([id,text,ic])=>button('tab',text,ic,'tab '+(id===tab?'selected':''),id,id===tab?'aria-current="page"':'')).join('')}</nav>
    <div class="status row" aria-live="polite"><span>${synced?'Salvo':'Pronto'}</span>${ib('reload','Atualizar dados','sync')}</div>
  </div></header>`
}
const days=['SEG','TER','QUA','QUI','SEX','SÁB','DOM']
export function planner(data,day,find){
  const dates=week(day),a=dates[0],b=dates[6],p=data.plans[day],now=dateKey()
  const month=key=>title(key,{month:'long'})
  const first=a.slice(0,4)===b.slice(0,4)?+a.slice(-2)+(month(a)===month(b)?'':' de '+month(a)):title(a)
  const range=first+' – '+title(b)
  const short=key=>title(key,{day:'numeric',month:'short'}).replace(' de ',' ').replace('.','')
  const compact=(month(a)===month(b)?+a.slice(-2):short(a))+' – '+short(b)+' '+b.slice(0,4)
  return `<div class="between"><h1>Meus treinos</h1><div class="actions">
    ${button('duplicate','<span class="desktop">Duplicar semana</span>','copy','','','aria-label="Duplicar semana" title="Duplicar semana"')}
    ${button('new','<span class="desktop">Novo treino</span>','plus','primary','','aria-label="Novo treino" title="Novo treino"')}</div></div>
    <div class="row range">${ib('prev','Semana anterior','left','','')}<strong class="desktop">${range}</strong><strong class="mobile">${compact}</strong>${ib('next','Próxima semana','right','','')}${button('today','Hoje','','plain')}</div>
    <div class="week">${dates.map((d,i)=>{
      const q=data.plans[d]
      return button('day',`<span class="between">${days[i]}${icon(q?'dumbbell':'moon')}</span><strong>${+d.slice(-2)}</strong><span class="dayname">${esc(q?.name||'Descanso')}</span><span class="meta">${q?icon('clock')+q.minutes+' min':'Dia livre'}</span>`,'',
        'day '+(d===day?'active ':!q?'rest ':'')+(d===now?'today':''),d,`aria-pressed="${d===day}" aria-label="${title(d)} · ${esc(q?.name||'Descanso')}"`)
    }).join('')}</div>
    ${!p?`<section class="panel empty">${icon('moon')}<h2>Dia de descanso</h2><p class="sub">Nenhum treino em ${title(day)}.</p>${button('new','Criar treino','plus','primary')}</section>`:planPanel(p,day,find,data.current)}
  `
}
function planPanel(p,day,find,active){
  return `<section class="panel plan">
    <div class="between heading">
      <div><p class="eyebrow">${title(day,{weekday:'long',day:'numeric',month:'long'})}</p>
      <div class="row"><h2>${esc(p.name)}</h2><span class="meta">${icon('clock')}${p.minutes} min</span></div></div>
      <div class="actions">${button('editplan','<span class="desktop">Editar treino</span>','edit','','','aria-label="Editar treino"')}${button('move','<span class="desktop">Mover treino</span>','calendar','','','aria-label="Mover treino"')}${ib('delete','Excluir treino','trash')}</div>
    </div>
    <form data-form="items">
    ${p.items.length?`<div class="table head"><span>Exercício</span><span>Séries</span><span>Repetições</span><span>Carga (kg)</span><span>Descanso (s)</span><span></span></div>`:''}
    ${p.items.map((x,i)=>{
      const item=find(x.id)
      const input=(key,label,min,max,step=1)=>`<input type="number" aria-label="${label} · ${esc(item.name)}" name="${i}-${key}" required value="${x[key]}" min="${min}" max="${max}" step="${step}">`
      return `<div class="table item" data-index="${i}">
      <div class="row"><span draggable="true" class="grip">${icon('grip')}</span>${detail(item,'<small class="mobile">'+summary(x)+'</small>','inspect',i)}</div>
      <div class="fields">${input('sets','Séries',1,30)}</div>
      <div class="row fields">${input('min','Mínimo',1,999)}–${input('max','Máximo',1,999)}</div>
      <div class="fields">${input('kg','Carga',0,3000,'any')}</div>
      <div class="fields">${input('rest','Descanso',0,3600)}</div>
      ${ib('edititem','Editar '+item.name,'dots',i)}</div>`
    }).join('')}
    <div class="between foot">${button('pick','Adicionar exercício','plus','link')}
    <div class="actions">${p.items.length?submit('Salvar alterações','desktop'):''}${p.items.length&&!active?button('start','Iniciar treino','play','primary'):''}</div></div>
    </form></section>`
}
export function filters(q){
  return `<div class="filters"><label>${icon('search')}<input type="search" name="query" placeholder="Buscar exercício" aria-label="Buscar exercício" value="${esc(q.query)}"></label><select name="group" aria-label="Grupo muscular"><option value="">Todos os grupos</option>${options(groups,q.group)}</select><select name="gear" aria-label="Equipamento"><option value="">Equipamentos</option>${options(gear,q.gear)}</select></div><div class="results"></div>`
}
export function results(list,q){
  const found=search(list,q.query,q.group,q.gear)
  return `<p class="sub" aria-live="polite">${found.length} exercício${found.length===1?'':'s'}</p><div class="cards">${found.map(x=>`<div class="card">${detail(x,'<span class="sub">'+esc(x.group)+' · '+esc(x.equipment)+'</span>')}${ib('add','Adicionar '+x.name,'plus',x.id,'')}</div>`).join('')||'<p>Nenhum resultado. Tente outro termo ou cadastre um exercício.</p>'}</div>`
}
export function parameters(x) {
  return `<div class="formgrid">${[['sets','Séries',1,30],['kg','Carga (kg)',0,3000],['min','Repetições mín.',1,999],['max','Repetições máx.',1,999],['rest','Descanso (s)',0,3600]].map(([k,t,min,max])=>field(k,t,x[k],'number',`min="${min}" max="${max}" step="${k==='kg'?'any':1}"`)).join('')}</div>`
}
export function live(s,find){
  const steps=sequence(s.plan), idx=s.done.length, x=steps[idx]
  const last=x?.n>1?s.done[idx-1]:null
  return `<section class="panel stack session">
    <div class="between"><div><div class="eyebrow">Treino em andamento</div><h2>${esc(s.plan.name)}</h2></div>${ib('pause','Voltar à semana','close')}</div>
    <div><div class="between"><strong>${idx} de ${steps.length} séries</strong><span class="elapsed"></span></div><progress value="${idx}" max="${steps.length}"></progress></div>
    ${x?`<div class="between timer" style="display:none"><div><p>Descanso</p><strong class="left"></strong></div>${button('skip','Pular descanso')}</div>
    ${media(find(x.id))}<div class="between"><h2>${esc(find(x.id).name)}</h2>${ib('detail','Ver instruções','search',x.id)}</div>
    <p>Série ${x.n} de ${x.sets} · Meta de ${reps(x)} repetições</p>
    <form class="stack" data-form="record"><div class="formgrid">${field('kg','Carga (kg)',last?.kg??x.kg,'number','step="any" min="0" max="3000"')}${field('reps','Repetições',last?.reps??x.min,'number','min="1" max="999"')}</div>${submit('Concluir série')}</form>`:'<h2>Séries concluídas!</h2>'}
    <div class="actions">${idx?button('undo','Desfazer última série'):''}${idx?button('finish','Finalizar treino','check',x?'':'primary'):button('discard','Descartar sessão','','danger')}</div>
  </section>`
}
export function historyView(logs,find){
  return `<h1>Histórico</h1><section class="panel section">${logs.map(s=>{
    const steps=sequence(s.plan)
    return `<details class="log"><summary><b>${esc(s.plan.name)}</b> · ${new Date(s.start).toLocaleDateString('pt-BR')} · ${s.done.length}/${steps.length} séries · ${fmt(Math.floor((s.end-s.start)/1000))}</summary>${s.done.map((d,i)=>`<p>${esc(find(steps[i].id).name)} · Série ${steps[i].n} · ${d.reps} rep. × ${d.kg} kg</p>`).join('')}</details>`
  }).join('')||'<div class="empty">'+icon('history')+'<h2>Nenhum treino finalizado</h2><p>Inicie um treino na sua semana para registrar as séries aqui.</p></div>'}</section>`
}
