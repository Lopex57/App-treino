# API de treinos

O adaptador [httpStore](web/treinos/storage.js) usa `/api/treinos` por padrão. A rota carrega ou substitui o documento de uma única conta. O app pode mudar a URL ou implementar o [contrato de armazenamento](#armazenamento).

## Identidade e transporte

O app resolve a conta a cada requisição e chama [workouts](server/api.js) com uma `Request`, a conexão do banco e o identificador da conta em texto. O corpo da requisição não determina a conta. O adaptador usa `credentials: 'same-origin'` e `cache: 'no-store'`. O servidor de referência envia `Cache-Control: no-store`.

A implementação espera a mesma origem. Quando o PUT traz `Origin`, a API compara esse valor com a origem da URL recebida. Preserve a URL pública ao usar um proxy e aplique as proteções de sessão e CSRF do app. O exemplo não implementa login, emissão de tokens ou tratamento de preflight CORS.

## GET /api/treinos

Sem corpo. Um primeiro acesso recebe HTTP 200 com o seguinte JSON.

```json
{ "revision": 0, "data": null }
```

O componente cria um estado vazio em memória. Com `demo: true`, a primeira abertura pode gravar exemplos. Depois da primeira gravação, o GET devolve a revisão atual e o documento salvo, com a mesma estrutura do envelope abaixo.

## PUT /api/treinos

Envie `Content-Type: application/json` e a revisão lida no GET. O corpo contém o documento completo, inclusive `extra`, `logs` e `current`. Omitir dados ou reenviar listas vazias como se fosse uma atualização parcial pode apagar registros.

Exemplo de criação em uma conta vazia.

```json
{
  "revision": 0,
  "data": {
    "version": 1,
    "plans": {
      "2026-12-17": {
        "name": "Peito",
        "minutes": 40,
        "items": [
          { "id": "incline", "sets": 3, "min": 8, "max": 10, "rest": 90, "kg": 12.5 }
        ]
      }
    },
    "extra": [],
    "logs": [],
    "current": null
  }
}
```

O servidor confirma com HTTP 200 e retorna somente a nova revisão.

```json
{ "revision": 1 }
```

Para editar de novo, use `revision: 1`. A propriedade `data.version` continua em `1` porque descreve o formato do documento. Veja [DATABASE.md](DATABASE.md) para os tipos e limites.

## Respostas esperadas

As rejeições tratadas diretamente pelo handler devolvem `{}`. Falhas de infraestrutura podem ser tratadas pelo aplicativo hospedeiro.

| HTTP | Motivo na implementação atual | Tratamento |
| --- | --- | --- |
| 400 | JSON inválido, revisão negativa ou não inteira segura, documento rejeitado | Verifique a versão e execute `validate(data)` |
| 401 | `owner` ausente, vazio ou de tipo diferente de string | Resolva a sessão no app |
| 403 | `Origin` enviado no PUT difere da origem da requisição | Confira domínio e proxy |
| 405 | Método diferente de GET ou PUT | Use a operação correspondente |
| 409 | Documento já criado ou revisão desatualizada | Busque a versão atual e reaplique a mudança desejada |
| 413 | Corpo maior que 1.800.000 bytes, incluindo o envelope | Reduza o documento ou projete armazenamento separado para o histórico |
| 415 | PUT sem o tipo `application/json` | Envie o cabeçalho correto |

O `httpStore` transforma 409 em `Conflict`. Para as demais respostas HTTP sem sucesso, lança `Error` com o código no texto. Se o cliente principal precisar renovar a sessão, trate o 401 no wrapper de `fetch` antes de retornar a resposta ao adaptador.

## Concorrência

Se duas telas lerem a revisão 4, a primeira a salvar recebe 5. A segunda recebe 409. Repetir o corpo antigo trocando apenas a revisão sobrescreveria a primeira edição. Carregue a revisão 5 e reaplique apenas a intenção do usuário. Se a resposta de um PUT se perder, leia o estado atual antes de decidir se a operação deve ser repetida.

## Armazenamento

| Método assíncrono | Resultado esperado |
| --- | --- |
| `store.load()` | `{ revision, data }`, com `{ revision: 0, data: null }` para uma conta nova |
| `store.save(data, revision)` | Número da nova revisão após a gravação confirmada |

Ao criar um adaptador próprio, use `Conflict` da mesma instalação de `ritmo-treinos/storage` para que a interface reconheça conflitos e ofereça recarga. O resultado de `save` é um número, enquanto o PUT usa um objeto JSON.

Para verificar sem escrever em produção, execute `node --test test/storage.test.js` na raiz do repositório. Os testes usam SQLite em memória com um adaptador compatível com o handler.
