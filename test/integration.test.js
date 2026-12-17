import test from 'node:test'
import assert from 'node:assert/strict'
import { sample, start, record, finish, duplicate, validate, shift } from 'ritmo-treinos/model'
import { localStore } from 'ritmo-treinos/storage'
import { catalog } from 'ritmo-treinos/catalog'
import { workouts } from 'ritmo-treinos/api'

test('o pacote expõe domínio, catálogo, API e registro completo de sessão', async () => {
  const values = new Map()
  const store = localStore('integration', {
    getItem: key => values.get(key),
    setItem: (key, value) => values.set(key, value)
  })
  const day = '2026-12-17'
  const data = sample(day)
  duplicate(data, day, shift(day, 7))
  start(data, day, 100)
  record(data, 20, 8, 200)
  await store.save(data, 0)
  const resumed = await store.load()
  finish(resumed.data, 500)
  await store.save(resumed.data, resumed.revision)
  const final = await store.load()
  validate(final.data)
  assert.equal(final.revision, 2)
  assert.equal(final.data.logs[0].done[0].kg, 20)
  assert.equal(final.data.current, null)
  assert.equal(typeof workouts, 'function')
  assert.equal(catalog.find(x => x.id === 'squat').group, 'Pernas')
})
