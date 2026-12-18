import { catalog } from './catalog.js'
import { check, validDate, int, load } from './core.js'
import { groups, gear } from './taxonomy.js'

const string = (v,len)=> typeof v==='string' && v.length<=len && !!v.trim()
const array = (v,n) => Array.isArray(v) && v.length<=n
export function mediaURL(url) {
  if(!url) return ''
  try { const u=new URL(url); if(u.protocol==='https:' && !u.username && !u.password) return u.href } catch {}
  throw new Error('Use uma URL HTTPS válida para a mídia.')
}
export function validate(data) {
  check(data?.version===1 && array(data.extra,1000) && array(data.logs,10000) && data.plans && typeof data.plans==='object' && !Array.isArray(data.plans))
  const ids = new Set(catalog.map(x=>x.id))
  for(const x of data.extra) {
    check(typeof x.id==='string' && /^custom-[a-z0-9-]{1,60}$/.test(x.id) && !ids.has(x.id) && string(x.name,80) && groups.includes(x.group) && gear.includes(x.equipment))
    check(typeof x.tip==='string' && x.tip.length<=600 && typeof x.secondary==='string' && x.secondary.length<=100)
    check(typeof x.media==='string' && x.media.length<=2048 && ['image','video'].includes(x.type))
    mediaURL(x.media)
    ids.add(x.id)
  }
  function plan(p) {
    check(string(p.name,60) && int(p.minutes,1,600) && array(p.items,60))
    for(const x of p.items) {
      check(ids.has(x.id) && int(x.sets,1,30) && int(x.min,1,999) && int(x.max,x.min,999) && int(x.rest,0,3600) && load(x.kg),
        'Confira séries, carga, descanso e intervalo de repetições.')
    }
  }
  for(const [day,p] of Object.entries(data.plans)){ check(validDate(day)); plan(p) }
  for(const s of [...data.logs, ...(data.current===null?[]:[data.current])]){
    check(validDate(s.day) && int(s.start,1,Number.MAX_SAFE_INTEGER) && int(s.until,0,Number.MAX_SAFE_INTEGER))
    plan(s.plan)
    const count = s.plan.items.reduce((total, item) => total + item.sets, 0)
    check(count && array(s.done,count))
    for(const d of s.done) check(int(d.reps,1,999) && load(d.kg))
    if(s!==data.current) check(s.done.length>0 && int(s.end,s.start,Number.MAX_SAFE_INTEGER))
  }
  return data
}
