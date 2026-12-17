import test from 'node:test'
import assert from 'node:assert/strict'
import { sample, validate, start, record, finish, remaining, undo } from '../web/treinos/model.js'

const day='2026-12-17'
test('sessão mantém a prescrição original, inclusive após exclusão',()=>{
  const d=sample(day)
  start(d,day,100)
  assert.throws(()=>start(d,day))
  delete d.plans[day]
  assert.throws(()=>finish(d))
  record(d,22.5,9,200)
  assert.equal(d.current.until,90200)
  finish(d,400)
  validate(d)
  assert.equal(d.current,null)
  assert.deepEqual(d.logs[0].done,[{kg:22.5,reps:9}])
  assert.equal(d.logs[0].plan.items[0].id,'squat')
})
test('última série encerra o descanso e impede registro adicional',()=>{
  const d=sample(day)
  d.plans[day].items.length=1
  d.plans[day].items[0].sets=1
  start(d,day)
  record(d,0,8)
  assert.equal(d.current.until,0)
  assert.throws(()=>record(d,0,8))
})

test('o descanso é recuperável após serializar e pode ser desfeito',()=>{
  const data=sample(day)
  start(data,day,100)
  record(data,20,8,200)
  const session=JSON.parse(JSON.stringify(data.current))
  assert.equal(remaining(session,1200),89)
  assert.equal(remaining(session,91000),0)
  undo(data)
  assert.equal(data.current.done.length,0)
  assert.equal(data.current.until,0)
})
