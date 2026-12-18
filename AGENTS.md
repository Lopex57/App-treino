# Ritmo · instruções para integrar o módulo

O Ritmo é um módulo de planejamento e registro de treinos. O aplicativo principal controla a sessão, as permissões, as rotas, a navegação, o banco e a identidade visual. Este repositório contém o módulo e uma demonstração local. O código da aplicação principal fica fora dele.

## Por onde começar

1. Leia [INTEGRATION.md](INTEGRATION.md) e [ARCHITECTURE.md](ARCHITECTURE.md). Localize no app de destino a tela autenticada, o cliente HTTP, o identificador da conta, a camada de persistência e os tokens do tema. Respeite as convenções daquele projeto.
2. Verifique os pontos de entrada em [package.json](package.json). Para integrar uma sessão web existente, consulte [HUB.md](HUB.md). Para controle direto, use `mount` e `httpStore`. Se o destino não oferecer DOM, use o domínio sem os elementos visuais.
3. Compare o contrato da aplicação com [API.md](API.md) e [DATABASE.md](DATABASE.md). Escolha o adaptador mais simples que preserve a revisão e o isolamento por conta.
4. Confira as [regras de negócio](BUSINESS_RULES.md) antes de modificar datas, séries ou sessões. O [roadmap](ROADMAP.md) separa o que já existe das melhorias futuras.

## Decisões que afetam a integração

- Use a sessão existente. No backend, derive `owner` da identidade autenticada. Em aplicações com organizações, leve em conta o escopo de acesso do usuário.
- Monte o componente no cliente, com `demo: false` e um armazenamento explícito. Remova a instância ao sair da rota ou da conta. A demonstração persiste uma semana de exemplo e usa uma única conta.
- Preserve os IDs dos exercícios. O histórico usa o ID para resolver o nome atual no catálogo. Se precisar trocar IDs, migre também as sessões e o histórico.
- Personalize primeiro as variáveis CSS. Se criar uma interface própria, reutilize [model.js](web/treinos/model.js) e [storage.js](web/treinos/storage.js). Mantenha validação e regras de negócio independentes do framework.
- Para evoluir o formato persistido, documente a migração e teste a leitura de dados anteriores. Em caso de HTTP 409, preserve o estado remoto e ofereça recarga.

## Como conferir o resultado

Na raiz deste repositório, com Node.js 22.13+ e sem dependências de execução externas, execute os comandos abaixo.

```sh
npm test
npm run build
```

O build valida o Worker de demonstração. Execute também os testes e o build do projeto de destino. Confira a troca de contas, a retomada de sessão, o conflito entre duas janelas e o layout estreito com o [roteiro de aceitação](INTEGRATION.md#aceite).

Ao entregar, informe quais arquivos foram alterados, como o backend identifica a conta, qual migração foi aplicada, o que foi testado e quais dependências do app principal ainda faltam.
