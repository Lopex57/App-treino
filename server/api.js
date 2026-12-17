import { validate } from '../web/treinos/schema.js'

// owner vem da sessão validada pelo app hospedeiro. Nunca receber do corpo ou da URL.
export async function workouts(request,db,owner) {
  const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
  if(!owner || typeof owner!=='string') return reply({},401)
  if(request.method==='GET'){
    const row=await db.prepare('SELECT revision, payload FROM workouts WHERE owner=?').bind(owner).first()
    return reply(row ? {revision:row.revision,data:JSON.parse(row.payload)} : {revision:0,data:null})
  }
  if(request.method!=='PUT') return reply({},405)
  const origin=request.headers.get('origin')
  if(origin && origin!==new URL(request.url).origin) return reply({},403)
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json') return reply({},415)
  const limit=1800000
  if(Number(request.headers.get('content-length'))>limit) return reply({},413)
  const raw=await request.arrayBuffer()
  if(raw.byteLength>limit) return reply({},413)
  let revision, data
  try {
    const body=JSON.parse(new TextDecoder().decode(raw))
    revision=body.revision
    if(!Number.isSafeInteger(revision)||revision<0) return reply({},400)
    data=validate(body.data)
  } catch { return reply({},400) }
  const json=JSON.stringify(data)
  const result=revision===0
    ? await db.prepare('INSERT OR IGNORE INTO workouts (owner,revision,payload) VALUES (?,1,?)').bind(owner,json).run()
    : await db.prepare('UPDATE workouts SET payload=?, revision=revision+1 WHERE owner=? AND revision=?').bind(json,owner,revision).run()
  return result.meta.changes===1 ? reply({revision:revision+1}) : reply({},409)
}
