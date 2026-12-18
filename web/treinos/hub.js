import { mount } from "./index.js";
import { dateKey } from "./model.js";
import { validDate } from "./core.js";
import { criarCanal, resumirMes } from "./contrato.js";

// Uma fábrica por contêiner. O hospedeiro chama iniciar só após liberar a sessão.
export function criarPlanejador({alvo, criarStore, hoje = dateKey, aoExpirar, aoAtualizar}) {
  if (!alvo?.isConnected || typeof alvo.append !== "function" || typeof criarStore !== "function" || typeof aoExpirar !== "function") {
    throw new TypeError("Informe contêiner, armazenamento e tratamento de expiração.");
  }
  let atual = null;

  function limpar() {
    const anterior = atual;
    atual = null;
    if (!anterior) return;
    anterior.controle.abort();
    anterior.elemento?.encerrar();
  }

  function iniciar(conta) {
    limpar();
    if (typeof conta !== "string" || !conta.trim()) throw new Error("Conta inválida.");
    const dia = hoje();
    if (!validDate(dia)) throw new Error("Dia inválido.");
    const controle = new AbortController();
    const sessao = {controle};
    atual = sessao;
    try {
      const store = criarCanal(criarStore(conta, controle.signal), controle.signal, () => {
        if (atual !== sessao) return;
        limpar();
        aoExpirar();
      });
      sessao.elemento = mount(alvo, {
        store, dia, demo: false, brand: "", semMidiaExterna: true,
        aoConfirmar() {
          if (atual === sessao) aoAtualizar?.();
        }
      });
    } catch (erro) {
      limpar();
      throw erro;
    }
  }

  function itensDoMes(mes) {
    const dados = atual?.elemento?.data;
    return dados ? resumirMes(dados, mes) : null;
  }

  function selecionarDia(dia) {
    if (!validDate(dia)) return false;
    const el = atual?.elemento;
    if (!el?.data || el.busy || el.dirty || el.dialog.open || el.tab === "live") return false;
    el.day = dia;
    el.tab = "week";
    el.render();
    return true;
  }

  return {iniciar, limpar, selecionarDia, itensDoMes};
}
