import {validate} from './schema.js'
export class Conflict extends Error {
  constructor() { super('Os dados mudaram em outro dispositivo. Recarregue antes de continuar.') }
}
export function localStore(key='ritmo.v1',storage=globalThis.localStorage) {
  const read=()=>JSON.parse(storage.getItem(key)||'null') || {revision:0,data:null}
  return {
    async load(){return read()},
    async save(data,revision) {
      if(read().revision!==revision) throw new Conflict()
      storage.setItem(key,JSON.stringify({revision:revision+1,data:validate(data)}))
      return revision+1
    }
  }
}
export function httpStore(url='/api/treinos',request=globalThis.fetch.bind(globalThis)) {
  async function call(opts={}) {
    const res=await request(url,{cache:'no-store',credentials:'same-origin',...opts})
    if(res.status===409) throw new Conflict()
    if(!res.ok) throw Object.assign(new Error('Falha ao acessar os treinos ('+res.status+').'),{status:res.status})
    return res.json()
  }
  return {
    load:()=>call(),
    async save(data,revision) {
      const r=await call({method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:validate(data),revision})})
      return r.revision
    }
  }
}
