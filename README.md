# Ritmo · módulo de treinos

O módulo fica em `web/treinos/`. É um Web Component em JavaScript ES modules, sem dependências de execução. O planejador roda em navegadores modernos com Shadow DOM, dialog e container queries. A página `web/index.html` é apenas o aplicativo de demonstração.

## Guia para quem vai integrar

Se você vai conectar o Ritmo a outro aplicativo, comece pelo [guia de integração](INTEGRATION.md). Para assistentes de programação, a primeira leitura é [AGENTS.md](AGENTS.md).

| Pergunta | Documento |
| --- | --- |
| Como montar, limpar a sessão e alimentar um calendário? | [Modo hospedado](HUB.md) |
| Quais componentes posso reaproveitar? | [Arquitetura](ARCHITECTURE.md) |
| Como conectar a rota, a sessão e o tema do app? | [Integração e aceite](INTEGRATION.md) |
| Como fazer leituras e gravações e tratar conflitos? | [API](API.md) |
| O que salvar por conta e como migrar? | [Banco de dados](DATABASE.md) |
| Como funcionam séries, descanso e histórico? | [Regras de negócio](BUSINESS_RULES.md) |
| O que está pronto e o que depende do app principal? | [Estado do projeto](ROADMAP.md) |

> **Ao integrar**, use a sessão autenticada do aplicativo, um armazenamento explícito e `demo: false`. Os servidores de demonstração usam uma conta única.

## Rodar o exemplo

Use Node.js 22.13+ com SQLite integrado. O pacote foi testado com Node 24. Não há dependências para instalar.

```sh
npm test
npm run dev
```

Abra [a demonstração](http://localhost:3000) no navegador. A [rota de teste](http://localhost:3000/mobile) mostra o componente em janelas de 320, 390 e 540 px. O servidor de desenvolvimento cria um SQLite em .local/ritmo.sqlite. Usa uma conta de teste única. Mantenha-o local.

Na primeira visita à demonstração, uma semana de exemplo é cadastrada. Escolha o dia, abra **Adicionar exercício**, pesquise por **supino** e filtre por **Halteres**. No computador, edite os campos e use **Salvar alterações**. No celular, abra o botão de três pontos. A imagem abre os detalhes. **Iniciar treino** começa a sessão e **Concluir série** registra repetições e carga e inicia o descanso. Sair da tela mantém a sessão em andamento, inclusive o tempo decorrido. Ao finalizar, abra **Histórico** e expanda o treino.

## Integrar no app

Copie a pasta web/treinos completa para os arquivos estáticos do app ou instale o diretório extraído via npm como pacote local. A importação do componente deve acontecer no navegador. Para SSR, importe dinamicamente após montar a tela. A fachada de domínio em model.js é independente do DOM.

| Módulo | Responsabilidade |
|---|---|
| core.js e schema.js | Datas, estruturas e validações |
| storage.js e server/api.js | Persistência e conflitos |
| catalog.js, taxonomy.js e figure.js | Exercícios, filtros e ilustrações |
| planner.js | Planejamento semanal |
| session.js | Séries, descanso e histórico |
| index.js, views.js, style.js e icons.js | Componente responsivo |


```html
<section id="treinos"></section>
<script type="module">
  import { mount, httpStore } from './treinos/index.js'

  const modulo = mount(document.querySelector('#treinos'), {
    store: httpStore('/api/treinos'),
    demo: false,
    brand: ''
  })
  modulo.addEventListener('treino-change', e => console.log(e.detail.revision))
  modulo.addEventListener('treino-error', e => console.error(e.detail))
  // Ao sair da página ou trocar de conta, chame modulo.remove().
</script>
```

Para testar sem servidor de dados, use `mount(container, {store:localStore('treinos:teste'), demo:true})` importando localStore do mesmo arquivo. A opção padrão é localStore('ritmo.v1'), demo false e marca vazia. Esse modo guarda registros só no navegador atual. O armazenamento local não isola usuários com acesso ao mesmo perfil de navegador. Em um app autenticado use a API e remonte o módulo ao mudar de usuário.

### Exemplo com React

```jsx
import { useEffect, useRef } from 'react'

export function Treinos({ accountId }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!accountId) return
    let active = true
    let widget
    import('ritmo-treinos').then(({ mount, httpStore }) => {
      if (active) widget = mount(ref.current, { store: httpStore('/api/treinos') })
    })
    return () => {
      active = false
      widget?.remove()
    }
  }, [accountId])
  return <section ref={ref} />
}
```

### Identidade visual

Ajuste as variáveis CSS no componente ou em um elemento pai. A altura e a largura disponíveis são determinadas pelo app principal. O componente troca tabela por cards de acordo com a largura do contêiner, inclusive quando está dentro de uma coluna estreita no PC.

```css
ritmo-treinos {
  --treino-font: system-ui, sans-serif;
  --treino-primary: #07593d;
  --treino-accent: #c2f677;
  --treino-text: #17231f;
  --treino-muted: #62716c;
  --treino-bg: #f6f8f6;
  --treino-paper: white;
  --treino-line: #dce3df;
  --treino-radius: 14px;
}
```

Em telas pequenas a navegação fica no fluxo do componente. A demonstração usa `--treino-nav-position: fixed` para fixá-la no rodapé. Se o app tiver barra inferior, deixe a navegação no fluxo ou use `--treino-nav-bottom` com a altura da barra. Para substituir a interface por completo, reaproveite catalog.js, model.js e storage.js.

### Mídia e catálogo

Os 36 itens em catalog.js têm IDs estáveis, grupo, equipamento, instrução e uma chave de movimento. As ilustrações em figure.js são esquemáticas, algumas variações compartilham o mesmo movimento e a animação respeita a preferência de movimento reduzido do sistema. Antes do uso como referência técnica, revise as mídias e as instruções com profissional habilitado.

A seleção de um exercício grava seu ID, com os parâmetros de treino. A imagem ou o vídeo pode ser substituído em todos os treinos pelo mesmo ID.

```js
mount(container, {
  store: httpStore('/api/treinos'),
  mediaById: {
    incline: { type: 'video', url: 'https://cdn.example.com/supino.mp4' },
    squat: { type: 'image', url: 'https://cdn.example.com/agachamento.gif' }
  }
})
```

Essas URLs são exemplos. Use arquivos HTTPS autorizados. O cadastro personalizado admite nome, grupo, equipamento, músculos secundários, instruções e uma URL opcional. O navegador busca a mídia diretamente. Para restringir origens, configure img-src e media-src no app e valide os domínios no backend. Upload de arquivos não está incluído.

### Contrato de persistência

Você pode fornecer outro objeto store com dois métodos assíncronos.

| Método | Retorno |
| --- | --- |
| load() | { revision, data } ou { revision: 0, data: null } no primeiro acesso |
| save(data, revision) | Nova revisão numérica, depois de persistir |

O adaptador httpStore usa GET e PUT no mesmo endpoint. O PUT envia JSON { data, revision } e recebe { revision }. Um conflito retorna HTTP 409 e interrompe a gravação. O usuário pode recarregar para buscar a versão do servidor e refazer a edição. A leitura ocorre ao abrir, atualizar manualmente ou voltar à janela sem edições pendentes, formulários abertos ou sessão em primeiro plano. Não há sincronização contínua nem fila de gravações offline.

A sessão do app deve autenticar o usuário em todas as requisições. A função workouts(request, db, owner) em server/api.js aceita uma conexão compatível com D1 e o ID autenticado obtido no servidor. Use a migração drizzle/0000_workouts.sql e trate as proteções de sessão e CSRF conforme o app. O trecho a seguir pertence ao manipulador de rotas do servidor após a autenticação.

```js
import { workouts } from 'ritmo-treinos/api'
export function atenderTreinos(request, env, session) {
  return workouts(request, env.DB, session?.user?.id)
}
```

O ID deve ser uma string estável e não deve vir do corpo da requisição. A demonstração privada em server/worker.txt assume acesso exclusivo do proprietário e usa um único registro. Substitua essa chave por uma sessão autenticada antes de compartilhar a aplicação com outros usuários. A opção httpStore aceita como segundo argumento uma função compatível com fetch, por exemplo o cliente HTTP autenticado do app.

### Dados e limites

- version 1. plans é um mapa por data local YYYY-MM-DD, com um treino por dia e até 60 exercícios. Cada exercício armazena id, sets, min, max, rest em segundos e kg. Dias sem plano são dias de descanso.
- extra contém cadastros personalizados. current guarda uma cópia do plano em execução e séries realizadas. logs contém sessões encerradas. Alterar o plano não altera o histórico.
- A semana inicia na segunda. A duplicação exige uma semana vazia e a movimentação exige um dia livre.
- A API de referência grava um documento por usuário, com controle de versão no banco e limite de 1.800.000 bytes por envio. Para históricos extensos, separe as sessões em uma tabela paginada e adapte o armazenamento.
- npm run build agrupa os ES modules e a API para o Worker de demonstração. O app principal não precisa executar esse comando. A implantação do Worker exige o vínculo DB e a migração SQL. O pacote de código não contém credenciais, IDs de implantação ou dados de teste do banco.
