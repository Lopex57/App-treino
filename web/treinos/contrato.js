// Integração sem credenciais próprias. Cada instância pertence a uma única sessão.
import { catalog } from "./catalog.js";
import { empty, validate } from "./model.js";
import { Conflict } from "./storage.js";

function conferirRevisao(valor) {
  if (!Number.isSafeInteger(valor) || valor < 0) throw new Error("Revisão inválida.");
}

function conferirDocumento(dados) {
  validate(dados);
  if (dados.extra.some(item => item.media || Object.hasOwn(item, "pose"))) {
    throw new Error("A mídia remota não está habilitada neste módulo.");
  }
  return dados;
}

export function criarCanal(store, sinal, aoExpirar) {
  if (!store || typeof store.load !== "function" || typeof store.save !== "function") {
    throw new TypeError("Informe o armazenamento da aplicação.");
  }
  let expirou = false;

  function conferirSessao() {
    if (sinal.aborted || expirou) throw new DOMException("Sessão encerrada.", "AbortError");
  }

  async function executar(operacao) {
    conferirSessao();
    try {
      const resultado = await operacao();
      conferirSessao();
      return resultado;
    } catch (erro) {
      conferirSessao();
      if (erro?.status === 401 || erro?.status === 403) {
        expirou = true;
        aoExpirar();
        throw new DOMException("Sessão encerrada.", "AbortError");
      }
      if (erro instanceof Conflict || erro?.status === 409) throw new Conflict();
      if (erro?.status === 422) throw new Error("Confira os dados e os limites do planejador.");
      // Erros do provedor podem conter dados do usuário ou da infraestrutura.
      throw new Error("Não foi possível confirmar a operação. Atualize antes de repetir.");
    }
  }

  return {
    async load() {
      const resultado = await executar(() => store.load());
      const {revision, data} = resultado ?? {};
      conferirRevisao(revision);
      if (revision === 0 && data === null) return {revision, data: null};
      if (revision === 0 || !data) throw new Error("Resposta incompleta do planejador.");
      return {revision, data: conferirDocumento(data)};
    },
    async save(data, revision) {
      conferirRevisao(revision);
      conferirDocumento(data);
      const nova = await executar(() => store.save(data, revision));
      conferirRevisao(nova);
      if (nova <= revision) throw new Error("Gravação sem confirmação. Atualize a tela.");
      return nova;
    }
  };
}

// O calendário consome apenas um resumo. Nunca recebe o documento ou o histórico.
export function resumirMes(dados = empty(), mes) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error("Mês inválido.");
  const nomes = new Map([...catalog, ...dados.extra].map(item => [item.id, item.name]));
  const concluidas = new Map();
  for (const sessao of dados.logs) {
    if (!sessao.day.startsWith(mes + "-")) continue;
    const plano = dados.plans[sessao.day];
    if (!plano || plano.name !== sessao.plan.name || plano.items.length !== sessao.plan.items.length) continue;
    const igual = plano.items.every((item, i) =>
      ["id", "sets", "min", "max", "kg", "rest"].every(campo => item[campo] === sessao.plan.items[i][campo]));
    if (igual) concluidas.set(sessao.day, Math.max(concluidas.get(sessao.day) ?? 0, sessao.done.length));
  }
  const itens = [];
  for (const dia of Object.keys(dados.plans).sort()) {
    if (!dia.startsWith(mes + "-")) continue;
    let limite = 0;
    dados.plans[dia].items.forEach((item, indice) => {
      limite += item.sets;
      itens.push({
        chave: "plano:" + dia + ":" + indice,
        dia, nome: nomes.get(item.id), series: item.sets,
        minimo: item.min, maximo: item.max, kg: item.kg,
        concluido: (concluidas.get(dia) ?? 0) >= limite
      });
    });
  }
  return itens;
}
