import { check, dateKey, validDate, week, empty, exercise } from './core.js'

export function sample(today=dateKey()) {
  const data = empty()
  const days = week(today)
  const add = (n,name,minutes,...items)=>{ data.plans[days[n]] = {name,minutes,items} }
  const e=exercise
  add(0,'Peito e tríceps',55,e('incline',4,8,10,90),e('bench'),e('fly'),e('triceps',3,8,10),e('french'))
  add(1,'Costas e bíceps',50,e('pulldown',4,8,10,90),e('row',3,8,10,90),e('curl'),e('hammer',3,12,15))
  add(3,'Pernas e abdômen',60,e('squat',4,8,10,90),e('legpress',3,10,12,90),e('extension',3,12,15),e('cablecrunch',3,12,15))
  add(4,'Ombros',45,e('press',4,8,10,90),e('lateral',3,12,15),e('rear',3,12,15),e('front'))
  return data
}
export function move(data,from,to) {
  check(validDate(to) && data.plans[from],'Selecione uma data válida.')
  check(!data.plans[to],'Já existe um treino nessa data. Escolha um dia livre.')
  data.plans[to] = data.plans[from]
  delete data.plans[from]
}
export function duplicate(data,from,to) {
  check(validDate(from) && validDate(to),'Selecione datas válidas.')
  const a=week(from), b=week(to)
  check(a.some(day=>data.plans[day]),'A semana está vazia.')
  check(!b.some(day=>data.plans[day]),'A semana de destino precisa estar vazia.')
  a.forEach((day,i)=>{ if(data.plans[day]) data.plans[b[i]]=structuredClone(data.plans[day]) })
}

export function createPlan(data, day, name, minutes) {
  check(validDate(day), 'Data inválida.')
  check(!data.plans[day], 'Já existe um treino nessa data. Escolha outro dia.')
  check(name.trim() && Number.isInteger(minutes) && minutes > 0 && minutes <= 600)
  data.plans[day] = { name: name.trim(), minutes, items: [] }
}

export function reorder(data, day, from, to) {
  const items = data.plans[day]?.items
  check(items && Number.isInteger(from) && Number.isInteger(to))
  check(from >= 0 && to >= 0 && from < items.length && to < items.length)
  items.splice(to, 0, items.splice(from, 1)[0])
}
