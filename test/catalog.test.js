import test from 'node:test'
import assert from 'node:assert/strict'
import { catalog, search } from '../web/treinos/catalog.js'
import { figure } from '../web/treinos/figure.js'

const day='2026-12-17'
test('IDs únicos, busca combinada, ilustrações associadas aos exercícios',()=>{
  assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length)
  assert.deepEqual(search(catalog,'Supino','Peito','Halteres').map(x=>x.id),['incline','bench'])
  assert.ok(search(catalog,'triceps').length>=3)
  for(const x of catalog){
    assert.doesNotMatch(figure(x),/NaN|undefined/)
    assert.notEqual(figure(x,0),figure(x,1))
  }
})
