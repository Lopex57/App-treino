import test from 'node:test'
import assert from 'node:assert/strict'
import { week, shift } from '../web/treinos/model.js'

const day='2026-12-17'
test('semana de segunda a domingo, virada do ano e ano bissexto',()=>{
  assert.deepEqual(week('2027-01-03'),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03'])
  assert.equal(shift('2028-02-28',1),'2028-02-29')
})
