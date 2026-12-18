# Integrar o Ritmo ao aplicativo principal

O objetivo é abrir a tela de treinos dentro da sessão existente, salvar um documento por conta e seguir o tema do aplicativo. Este guia usa uma rota web de exemplo. O framework, o banco e os nomes das rotas do produto devem ser identificados no repositório de destino.

Para usar a fábrica com limpeza automática na troca de conta e resumo mensal, consulte [HUB.md](HUB.md). Os exemplos a seguir usam a interface de baixo nível.

## 1. Escolher o ponto de integração

| Situação no app principal | Caminho sugerido |
| --- | --- |
| Web com bundler e suporte a DOM | Instalar o pacote local e usar `mount` |
| HTML sem bundler | Copiar `web/treinos/` como diretório estático, mantendo os imports relativos |
| Renderização no servidor | Importar a interface dinamicamente no cliente após a montagem |
| UI nativa sem DOM ou telas próprias | Reutilizar `model`, `catalog` e o contrato de armazenamento onde o runtime for compatível. Recriar a interface com os componentes da aplicação |
| Backend com API própria | Implementar um `store` com `load` e `save` ou expor os endpoints de [API.md](API.md) |

Localize a rota autenticada, o contexto da conta, o cliente HTTP e o tema antes de criar arquivos. O módulo não exige um novo login ou outro servidor de produção.

## 2. Verificar o módulo isolado

Na raiz do clone, use Node.js 22.13 ou superior. Os testes e o build não exigem pacotes externos.

```sh
npm test
npm run build
npm run dev
```

Abra [a demonstração](http://localhost:3000) e [as três larguras de teste](http://localhost:3000/mobile). O servidor local usa a identidade fixa `dev` e grava em SQLite. O Worker de exemplo usa `demo-private`. Ambas são identidades de demonstração, inadequadas para separar contas reais.

Para usar o pacote local em um projeto npm vizinho ao clone, execute na raiz do **app principal** e ajuste o caminho se necessário.

```sh
npm install ../App-treino
```

O nome de importação vem de [package.json](package.json) e é `ritmo-treinos`. O exemplo pressupõe um clone local, sem depender de publicação no registro npm.

## 3. Montar na rota autenticada

Crie um contêiner, por exemplo `<section id="treinos"></section>`. Com bundler, chame a função abaixo somente no navegador e depois que a sessão estiver disponível.

```js
import { mount, httpStore } from 'ritmo-treinos'

export function conectarTreinos(container, solicitar = globalThis.fetch.bind(globalThis)) {
  const modulo = mount(container, {
    store: httpStore('/api/treinos', solicitar),
    demo: false,
    brand: ''
  })

  function aoSalvar(evento) {
    console.info('Revisão de treinos gravada', evento.detail.revision)
  }

  function aoFalhar() {
    console.warn('Não foi possível concluir a operação de treinos.')
  }

  modulo.addEventListener('treino-change', aoSalvar)
  modulo.addEventListener('treino-error', aoFalhar)

  return () => {
    modulo.removeEventListener('treino-change', aoSalvar)
    modulo.removeEventListener('treino-error', aoFalhar)
    modulo.remove()
  }
}
```

A função retorna a rotina de desmontagem. Chame-a ao sair da rota, encerrar a sessão ou trocar de conta. Só então monte outra instância. Se houver gravações pendentes, coordene a saída com o app. Remover o elemento não cancela uma requisição HTTP já enviada.

- `solicitar` deve aceitar os argumentos de `fetch` e devolver uma `Response`. Ao usar o cliente do app, preserve o método, o corpo, os cabeçalhos e os códigos HTTP. Se ele devolver JSON diretamente, prefira um `store` próprio.
- `treino-change` é emitido após uma gravação confirmada pelo componente e expõe `detail.revision`. `treino-error` carrega o erro em `detail` e precisa de listener no próprio elemento.
- Sem bundler, importe `mount` e `httpStore` da URL local `./treinos/index.js` em um script do tipo `module`. Para React, veja o [exemplo de ciclo de vida](README.md#exemplo-com-react).
- Sem `store` explícito, o padrão é `localStore('ritmo.v1')`. Essa chave é compartilhada pelo mesmo perfil e origem. Use a API autenticada para contas reais.

## 4. Ligar a rota ao backend

Registre GET e PUT no mesmo endereço configurado no cliente. Se o backend usar uma conexão D1, aplique a [migração](drizzle/0000_workouts.sql) e conecte o handler abaixo ao roteador existente. Os parâmetros `db` e `sessao` são fornecidos pelo servidor. O exemplo pressupõe um ID de usuário estável em texto.

```js
import { workouts } from 'ritmo-treinos/api'

export function atenderTreinos(request, db, sessao) {
  const id = sessao?.user?.id
  const owner = typeof id === 'string' && id.trim() ? id : null
  return workouts(request, db, owner)
}
```

Adapte a extração de identidade ao modelo real. Se a chave for numérica, valide a presença antes da conversão. Se houver mais de uma organização por usuário, derive uma chave estável da combinação autorizada. O handler delega autenticação, permissões e proteção contra CSRF ao app.

Para outros bancos, implemente a mesma operação atômica descrita em [DATABASE.md](DATABASE.md). Se preferir adaptar uma API já existente, o exemplo abaixo recebe duas funções que o app fornece. A função de gravação deve reportar o conflito explicitamente.

```js
import { Conflict } from 'ritmo-treinos/storage'
import { validate } from 'ritmo-treinos/model'

export function criarStore(ler, gravar) {
  return {
    async load() {
      const registro = await ler()
      if (registro == null) return { revision: 0, data: null }
      return { revision: registro.revisao, data: validate(registro.documento) }
    },
    async save(data, revision) {
      const resposta = await gravar({ documento: validate(data), revisao: revision })
      if (resposta.conflito) throw new Conflict()
      if (!Number.isSafeInteger(resposta.revisao) || resposta.revisao <= revision) {
        throw new Error('O servidor não confirmou uma nova revisão.')
      }
      return resposta.revisao
    }
  }
}
```

As funções `ler` e `gravar` precisam propagar falhas de autenticação, rede e banco. Reserve `null` para a ausência de registro. O campo `revision` protege uma gravação contra alterações simultâneas e não substitui a autenticação.

## 5. Aplicar o tema e os recursos do app

O componente usa Shadow DOM. As variáveis herdadas no elemento permitem mudar a aparência sem alterar o CSS interno. Ajuste os nomes à identidade do app.

```css
ritmo-treinos {
  --treino-primary: var(--app-primary, #07593d);
  --treino-font: var(--app-font, system-ui);
  --treino-paper: var(--app-surface, white);
  --treino-bg: var(--app-background, #f6f8f6);
  --treino-radius: var(--app-radius, 12px);
}
```

A largura disponível no contêiner determina a troca de tabela por cards a partir de 760 px para baixo. A navegação pequena permanece no fluxo por padrão. Verifique a sobreposição se o app já tiver uma barra fixa.

O [README](README.md#mídia-e-catálogo) mostra como configurar `mediaById`. Use HTTPS e preserve o identificador do exercício. O cadastro personalizado usa `crypto.randomUUID()`. Se houver política de conteúdo no app, verifique a compatibilidade com o estilo interno do componente e com os domínios de mídia autorizados.

## Aceite

Use contas de teste isoladas e uma base de homologação.

| Cenário | Resultado esperado |
| --- | --- |
| Abrir a tela com conta nova e `demo: false` | Semana vazia, sem criação de dados de exemplo |
| Criar um treino, filtrar por “supino” e “Halteres” e salvar | Exercício selecionado por ID com os parâmetros escolhidos |
| Reabrir a mesma conta em outra janela | O GET mostra o plano salvo |
| Registrar uma série e recarregar | O botão de retomada recupera a sessão e o tempo restante |
| Encerrar e editar o plano | As séries e cargas registradas permanecem no histórico |
| Alternar entre conta A e conta B na mesma tela | B não vê nem altera os dados de A |
| Fazer dois PUTs com a mesma revisão | O primeiro grava e o segundo recebe 409 |
| Acessar sem sessão autenticada | O backend recusa o acesso |
| Testar celular e PC | Cards e tabela são utilizáveis sem sobreposição com o menu do app |

Execute os testes e o build do projeto hospedeiro. Registre no PR da integração quais cenários foram exercitados no aplicativo real e quais ficaram restritos à demonstração.
