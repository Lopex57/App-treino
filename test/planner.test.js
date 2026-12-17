import test from 'node:test'
import assert from 'node:assert/strict'
import { sample, move, duplicate, shift, validate, createPlan, reorder, empty, mediaURL } from '../web/treinos/model.js'

const day='2026-12-17'
test('duplicação preserva os dias e isola alterações',()=>{
  const d=sample(day)
  duplicate(d,day,shift(day,7))
  d.plans[shift(day,7)].items[0].sets=1
  assert.equal(d.plans[day].items[0].sets,4)
  const snapshot=structuredClone(d)
  assert.throws(()=>duplicate(d,day,shift(day,7)))
  assert.deepEqual(d,snapshot)
  assert.throws(()=>move(d,day,shift(day,1)))
  move(d,day,shift(day,2))
  assert.ok(!d.plans[day] && d.plans[shift(day,2)])
  validate(d)
})
test('limites e referências inválidas são rejeitados',()=>{
  for(const item of [{min:15,max:8},{sets:0},{kg:-1},{rest:3601},{id:'unknown'},{sets:'2'}]){
    const d=sample(day)
    Object.assign(d.plans[day].items[0],item)
    assert.throws(()=>validate(d))
  }
  assert.throws(()=>mediaURL('javascript:alert(1)'))
  assert.throws(()=>mediaURL('http://example.com'))
  assert.equal(mediaURL('https://example.com/a.gif'),'https://example.com/a.gif')
})

test('criação e reordenação respeitam dias ocupados e índices',()=>{
  const d=empty()
  createPlan(d,day,'Treino',30)
  assert.throws(()=>createPlan(d,day,'Outro',35))
  assert.throws(()=>duplicate(d,day,'inválida'))
  const plan=sample(day)
  reorder(plan,day,0,1)
  assert.equal(plan.plans[day].items[1].id,'squat')
  assert.throws(()=>reorder(plan,day,-1,0))
})
