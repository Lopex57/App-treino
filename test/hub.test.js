import test from "node:test";
import assert from "node:assert/strict";
import { criarCanal, resumirMes } from "../web/treinos/contrato.js";
import { empty, exercise, start, record, finish } from "../web/treinos/model.js";
import { Conflict, httpStore } from "../web/treinos/storage.js";

function canal(opcoes, controle = new AbortController(), expirar = () => assert.fail()) {
  return criarCanal({
    load: async () => ({revision: 0, data: null}),
    save: async (_, n) => n + 1,
    ...opcoes
  }, controle.signal, expirar);
}

test("canal exige armazenamento, documento válido e avanço da revisão", async () => {
  assert.throws(() => criarCanal(null, new AbortController().signal), TypeError);
  assert.deepEqual(await canal().load(), {revision: 0, data: null});
  assert.equal(await canal().save(empty(), 3), 4);
  for (const revision of [-1, null, undefined, 0, 1.2, "1", 2 ** 53]) {
    await assert.rejects(canal({load: () => ({revision, data: empty()})}).load());
  }
  await assert.rejects(canal({load: () => ({revision: 1, data: null})}).load());
  await assert.rejects(canal({save: () => 3}).save(empty(), 3));
});

test("um pedido antigo não entrega nem dados nem falhas à nova sessão", async () => {
  for (const metodo of ["load", "save"]) {
    for (const falha of [true, false]) {
      const controle = new AbortController();
      const pendente = Promise.withResolvers();
      const store = canal({[metodo]: () => pendente.promise}, controle);
      const requisicao = store[metodo](empty(), 1);
      controle.abort();
      if (falha) pendente.reject({status: 401});
      else pendente.resolve(metodo === "load" ? {revision: 2, data: empty()} : 2);
      await assert.rejects(requisicao, {name: "AbortError"});
      await assert.rejects(store.load(), {name: "AbortError"});
    }
  }
});

test("expiração encerra uma vez, conflito preserva a sessão e falha omite detalhes", async () => {
  for (const status of [401, 403, 409, 422, 500]) {
    let expiracoes = 0;
    const store = canal(httpStore("/teste", async () => new Response("detalhe", {status})),
      undefined, () => expiracoes++);
    const erro = [401, 403].includes(status) ? {name: "AbortError"}
      : status === 409 ? Conflict : status === 422 ? /limites/ : /Não foi possível confirmar/;
    await assert.rejects(store.load(), erro);
    await assert.rejects(store.save(empty(), 0), erro);
    assert.equal(expiracoes, [401, 403].includes(status) ? 1 : 0);
  }
  await assert.rejects(canal({load() { throw Error("detalhe"); }}).load(), e => !e.message.includes("detalhe"));
});

test("modo hospedado rejeita mídia externa, poses adulteradas e ids não textuais", async () => {
  const extra = {id: "custom-1", name: "Teste", group: "Peito", equipment: "Barra",
    secondary: "", tip: "", media: "", type: "image"};
  for (const mudanca of [{media: "https://example.org/teste"}, {pose: "bench"}, {id: ["custom-1"]}]) {
    const data = {...empty(), extra: [{...extra, ...mudanca}]};
    const store = canal({load: () => ({revision: 2, data}), save: () => assert.fail()});
    await assert.rejects(store.load());
    await assert.rejects(store.save(data, 2), e => e.code !== "ERR_ASSERTION");
  }
});

test("resumo mensal mantém posições distintas e usa o melhor histórico compatível", () => {
  const dia = "2026-12-17", mes = "2026-12";
  const d = empty();
  d.plans[dia] = {name: "Treino", minutes: 30, items: [exercise("bench", 2), exercise("bench", 1)]};
  d.plans["2027-01-01"] = structuredClone(d.plans[dia]);
  const feitos = () => resumirMes(d, mes).map(i => i.concluido);
  assert.throws(() => resumirMes(d, "2026-13"));
  assert.equal(new Set(resumirMes(d, mes).map(i => i.chave)).size, 2);
  for (let i = 0; i < 2; i++) {
    start(d, dia);
    record(d, 15, 10);
    record(d, 15, 10);
    if (!i) assert.deepEqual(feitos(), [false, false]);
    finish(d);
    assert.deepEqual(feitos(), [true, false]);
  }
  const resumo = resumirMes(d, mes);
  resumo[0].nome = "Alteração na agenda";
  assert.notEqual(resumirMes(d, mes)[0].nome, resumo[0].nome);
  d.plans[dia].items[0].kg = 30;
  assert.deepEqual(feitos(), [false, false]);
  delete d.plans[dia];
  assert.deepEqual(resumirMes(d, mes), []);
});
