import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { empty, sample, start } from '../web/treinos/model.js'
import { Conflict, httpStore, localStore } from '../web/treinos/storage.js'
import { workouts } from '../server/api.js'

const day='2026-12-17'
test('armazenamento local com chaves distintas',async()=>{
  const m=new Map()
  const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
  const a=localStore('a',storage),b=localStore('b',storage)
  await a.save(empty(),0)
  assert.equal((await b.load()).data,null)
  await assert.rejects(()=>a.save(empty(),0),Conflict)
})
function connect(){
  const db=new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../drizzle/0000_workouts.sql',import.meta.url),'utf8'))
  const adapter={prepare(sql){
    const stmt=db.prepare(sql)
    return {bind:(...params)=>({first:()=>stmt.get(...params),run:()=>({meta:stmt.run(...params)})})}
  }}
  const url='https://app.example/api/treinos'
  const api=(owner,opts={})=>workouts(new Request(url,opts),adapter,owner)
  return {api,client:owner=>httpStore(url,(_,opts)=>api(owner,opts))}
}
test('API verifica origem, tamanho, estrutura e tipo de conteúdo',async()=>{
  const {api}=connect()
  const put=(body,headers={})=>api('a',{method:'PUT',body,headers:{'content-type':'application/json',...headers}})
  assert.equal((await put('{}')).status,400)
  assert.equal((await put('x'.repeat(1800001))).status,413)
  assert.equal((await put('{}',{origin:'https://other.example'})).status,403)
  assert.equal((await put('{}',{'content-type':'text/plain'})).status,415)
})

test('a API isola o documento por conta e recusa edições antigas',async()=>{
  const {client,api}=connect()
  const pc=client('a'),phone=client('a'),b=client('b')
  assert.equal((await api(null)).status,401)
  assert.equal(await pc.save(empty(),0),1)
  await assert.rejects(()=>phone.save(empty(),0),Conflict)
  const {revision,data}=await phone.load()
  data.plans[day]={name:'Pernas',minutes:60,items:[]}
  await phone.save(data,revision)
  await assert.rejects(()=>pc.save(empty(),1),Conflict)
  assert.equal((await pc.load()).data.plans[day].name,'Pernas')
  assert.equal((await b.load()).data,null)
})

test('API com SQLite separa usuários, sincroniza dois dispositivos e detecta conflito',async()=>{
  const {client,api}=connect()
  const pc=client('a'),phone=client('a'),b=client('b')
  assert.equal((await api(null)).status,401)
  assert.equal(await pc.save(sample(day),0),1)
  await assert.rejects(()=>phone.save(empty(),0),Conflict)
  const {revision,data}=await phone.load()
  start(data,day)
  await phone.save(data,revision)
  await assert.rejects(()=>pc.save(empty(),1),Conflict)
  assert.equal((await pc.load()).data.current.day,day)
  assert.equal((await b.load()).data,null)
})
