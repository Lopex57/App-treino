import { check, int, load } from './core.js'

export function sequence(plan) {
  return plan.items.flatMap((x,index)=>Array.from({length:x.sets},(_,n)=>({...x,index,n:n+1})))
}
export function start(data,day,now=Date.now()) {
  check(!data.current && data.plans[day]?.items.length,'Confira o treino e a sessão em andamento.')
  data.current={day,plan:structuredClone(data.plans[day]),start:now,until:0,done:[]}
}
export function record(data,kg,reps,now=Date.now()) {
  check(data.current, 'Inicie uma sessão antes de registrar séries.')
  const s=data.current, steps=sequence(s.plan), x=steps[s.done.length]
  check(x && load(kg) && int(reps,1,999),'Confira a carga e as repetições.')
  s.done.push({kg,reps})
  s.until=s.done.length<steps.length && x.rest ? now+x.rest*1000 : 0
}
export function finish(data,now=Date.now()) {
  const s=data.current
  check(s?.done.length,'Registre pelo menos uma série.')
  data.logs.unshift({...s,end:Math.max(now,s.start),until:0})
  data.current=null
}

export function undo(data) {
  check(data.current?.done.length, 'Não há série para desfazer.')
  data.current.done.pop()
  data.current.until = 0
}

export function remaining(session, now = Date.now()) {
  return Math.max(0, Math.ceil((session.until - now) / 1000))
}
