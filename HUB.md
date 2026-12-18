# Planejador em uma aplicação com sessão própria

A entrada `ritmo-treinos/hub` reúne o ciclo da sessão, a persistência e o resumo para o calendário. Copie a pasta `web/treinos/` inteira para uma origem confiável e mantenha os imports relativos. Não é preciso distribuir os servidores, a página de demonstração ou os scripts de desenvolvimento.

## Uso

Exemplo com um serviço de armazenamento do aplicativo. As funções `api.ler` e `api.gravar` representam chamadas autenticadas que o integrador deve fornecer. Uma implementação de referência para HTTP está em [API.md](API.md).

```js
import { criarPlanejador } from "./treinos/hub.js";

const treinos = criarPlanejador({
  alvo: document.getElementById("planejador"),
  criarStore(conta, signal) {
    return {
      load: () => api.ler({contaEsperada: conta, signal}),
      async save(data, revision) {
        const r = await api.gravar({contaEsperada: conta, data, revision, signal});
        return r.revision;
      }
    };
  },
  aoExpirar: () => sessao.encerrar(),
  aoAtualizar: () => calendario.redesenhar()
});

sessao.aoLiberar(id => treinos.iniciar(id));
sessao.aoBloquear(() => treinos.limpar());
```

- Use um contêiner conectado ao documento. Chame `iniciar(id)` com um identificador textual após a autorização. Ele limpa qualquer instância anterior e inicia uma leitura assíncrona. Não o chame novamente ao alternar abas da mesma conta.
- Chame `limpar()` ao desmontar, sair, bloquear ou trocar de conta, inclusive se o logout remoto falhar. Isso aborta o sinal, descarta a interface, os dados em memória do componente e respostas tardias. Limpe também os resumos que o aplicativo exibiu. Um pedido já aceito pelo servidor pode ter sido confirmado.
- O armazenamento é obrigatório. Não há conta de demonstração ou cache local automático nesta entrada. A identidade de escrita vem da sessão validada no servidor. Se o cliente compartilhar tokens entre abas, confira também a conta esperada no servidor antes da leitura e da escrita.
- `load()` devolve `{revision: 0, data: null}` somente quando a conta ainda não tem dados. Para um documento existente, devolve uma revisão inteira positiva e o documento [v1](DATABASE.md). `save(data, revision)` grava condicionalmente e devolve o número da nova revisão. Compare e atualize na mesma operação atômica.
- Lance erros com `status` numérico. 401 e 403 limpam o componente e chamam `aoExpirar`. Reserve-os para perda de acesso. 409 oferece recarga sem sobrescrever o outro dispositivo. Uma falha de transporte não equivale a um documento vazio. O elemento emite `treino-error` sem expor mensagens do provedor.
- `hoje` é opcional e fornece a data inicial local no formato `AAAA-MM-DD`. `selecionarDia(dia)` retorna `false` se estiver carregando, com edição pendente, diálogo, treino aberto ou data inválida. Respeite o trabalho em curso.
- `aoAtualizar` ocorre após a leitura inicial e a confirmação de uma nova revisão. `itensDoMes("2026-12")` devolve `null` antes da leitura ou depois da limpeza. Um mês confirmado sem exercícios devolve `[]`. Use o último estado confirmado durante edições.

## Calendário e histórico

Cada item contém `chave`, `dia`, `nome`, `series`, `minimo`, `maximo`, `kg` e `concluido`. A chave identifica uma posição na data, pode mudar após reordenação e não é um ID para gravar no banco. Crie uma nova lista de exibição a cada atualização, sem persistir as projeções. Renderize os nomes como texto.

Uma sessão finalizada conta as séries na ordem do plano. Havendo mais de uma sessão compatível no dia, vale a que avançou mais. O resumo compara nome e prescrição ordenada, inclusive carga e descanso. Uma sessão em andamento não soma pontos. Excluir ou alterar a prescrição deixa o histórico intacto. Recriar uma prescrição idêntica na mesma data pode reencontrar o histórico anterior.

## Navegadores e privacidade

O modo hospedado usa as ilustrações locais do catálogo e recusa URLs externas nos exercícios personalizados. Migre dados com mídia antes de ativá-lo. As entradas de baixo nível `mount` e `httpStore` continuam disponíveis. O componente usa Shadow DOM, folhas de estilo construídas, `dialog` e consultas de contêiner. Teste com scripts e estilos restritos à própria origem, em telas estreitas e largas. Não inclua credenciais em arquivos estáticos.

Execute `npm test` e `npm run build`. Em navegador, repita a troca de contas durante leitura e gravação, simule 409 e expiração, confira o calendário após recarregar e confirme que o armazenamento do navegador não recebe o documento.
