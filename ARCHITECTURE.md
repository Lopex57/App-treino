# Arquitetura do Ritmo

## Limites do módulo

O pacote oferece um Web Component em JavaScript e funções de domínio utilizáveis sem navegador. O app hospedeiro fornece o contêiner, o tema e uma implementação de armazenamento. A API de referência é opcional. A mesma interface pode consumir uma API existente por meio de um adaptador.

```mermaid
flowchart TD
  Host["App principal"] --> UI["Componente ritmo-treinos"]
  Host --> Auth["Sessão autenticada"]
  UI --> View["Telas, tema e ilustrações"]
  UI --> Model["Planejamento e sessões"]
  UI --> Store["load e save"]
  Store --> Local["Armazenamento local"]
  Store --> HTTP["Adaptador HTTP"]
  HTTP --> Route["Rota do aplicativo"]
  Auth --> Route
  Route --> API["API de referência ou serviço próprio"]
  API --> DB["Banco por conta"]
  Model --> Schema["Validação do documento"]
  API --> Schema
  Schema --> Catalog["Catálogo e taxonomia"]
```

## Entradas públicas

| Importação | Uso | Código |
| --- | --- | --- |
| `ritmo-treinos` | `mount`, `TrainingPlanner`, `httpStore`, `localStore`. Importação somente no navegador | [index.js](web/treinos/index.js) |
| `ritmo-treinos/model` | Calendário, validação, criação de planos e registro de sessões | [model.js](web/treinos/model.js) |
| `ritmo-treinos/catalog` | `catalog`, `groups`, `gear`, `search` e `normalize` | [catalog.js](web/treinos/catalog.js) |
| `ritmo-treinos/storage` | Adaptadores e classe `Conflict` | [storage.js](web/treinos/storage.js) |
| `ritmo-treinos/api` | `workouts(request, db, owner)`, chamado no servidor | [api.js](server/api.js) |

## Como uma edição chega ao banco

1. [index.js](web/treinos/index.js) recebe o evento da interface. A edição de uma série trabalha sobre uma cópia do documento carregado.
2. O componente aplica a alteração, usa [schema.js](web/treinos/schema.js) para validá-la e chama `store.save(copia, revisaoAtual)`.
3. No caminho HTTP, o servidor valida de novo e grava apenas se a revisão coincidir. A consulta SQL usa a conta autenticada e a revisão anterior.
4. Após confirmação, o componente assume a cópia, atualiza a tela e emite `treino-change`. Na falha ele mantém o último documento confirmado, comunica o erro e pode oferecer recarga.
5. Ao recuperar o foco, uma revisão mais recente pode ser carregada. O componente evita substituir a edição com campos pendentes, modal aberto, busca em foco ou sessão em primeiro plano. Não há atualização contínua.

## Onde alterar cada comportamento

| Mudança | Arquivos principais | Verificação |
| --- | --- | --- |
| Datas, semana e estrutura vazia | [core.js](web/treinos/core.js) | [core.test.js](test/core.test.js) |
| Planejamento e duplicação | [planner.js](web/treinos/planner.js) | [planner.test.js](test/planner.test.js) |
| Registro de séries e descanso | [session.js](web/treinos/session.js) | [session.test.js](test/session.test.js) |
| Catálogo, filtros e animação | [catalog.js](web/treinos/catalog.js), [taxonomy.js](web/treinos/taxonomy.js), [figure.js](web/treinos/figure.js) | [catalog.test.js](test/catalog.test.js) |
| Renderização e tema | [views.js](web/treinos/views.js), [icons.js](web/treinos/icons.js), [style.js](web/treinos/style.js) | [views.test.js](test/views.test.js) e navegador |
| Armazenamento e HTTP | [storage.js](web/treinos/storage.js), [api.js](server/api.js) | [storage.test.js](test/storage.test.js) e [integration.test.js](test/integration.test.js) |

Algumas alterações simples, como renomear um plano ou remover um item, ficam no controlador em `index.js`. Ao trocar a interface, confira também `action` e `submit`. A fachada de domínio não exporta um método para cada botão.

## Demonstração e distribuição

[web/index.html](web/index.html) monta o exemplo, [dev.mjs](scripts/dev.mjs) fornece SQLite local e [worker.txt](server/worker.txt) define um Worker de demonstração. Os dois servidores usam uma identidade fixa. A aplicação principal precisa resolver a conta em cada requisição.

[build.mjs](scripts/build.mjs) reúne os arquivos em `dist/server` e verifica a exportação do Worker. O script concatena dependências da API explicitamente. Se houver uma nova importação no servidor, confira a lista de arquivos no build. Para consumir o componente pelo pacote, use diretamente as entradas de [package.json](package.json).
