export function dateKey(d = new Date()) {
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
export const asDate = day => new Date(day+'T12:00:00')
export function shift(day, n) {
  const d = asDate(day)
  d.setDate(d.getDate()+n)
  return dateKey(d)
}
export function monday(day) { return shift(day, -(asDate(day).getDay()+6)%7) }
export const week = day => Array.from({length:7},(_,i)=>shift(monday(day),i))
export const empty = () => ({version:1, plans:{}, extra:[], logs:[], current:null})
export const exercise = (id,sets=3,min=10,max=12,rest=60,kg=0)=>({id,sets,min,max,rest,kg})

export function check(ok, message='Dados inválidos. Confira os campos e tente novamente.') {
  if(!ok) throw new Error(message)
}
export const validDate = day => /^\d{4}-\d{2}-\d{2}$/.test(day) && dateKey(asDate(day))===day
export const int = (v,min,max)=> Number.isInteger(v) && v>=min && v<=max
export const load = v => Number.isFinite(v) && v>=0 && v<=3000
