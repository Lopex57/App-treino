import test from 'node:test'
import assert from 'node:assert/strict'
import { sample,validate } from '../web/treinos/model.js'
import { catalog } from '../web/treinos/catalog.js'
import { planner,results } from '../web/treinos/views.js'

const day='2026-12-17'
test('títulos e exercícios personalizados são escapados na renderização',()=>{
  const d=sample(day)
  const unsafe='<img src=x onerror=alert(1)>'
  d.plans[day].name=unsafe
  d.extra.push({id:'custom-abc',name:unsafe,equipment:'Barra',group:'Pernas',secondary:'',tip:'',type:'image',media:''})
  validate(d)
  assert.ok(!planner(d,day,id=>catalog.find(x=>x.id===id)).includes(unsafe))
  assert.ok(!results(d.extra,{}).includes(unsafe))
})
