# Persistência e modelo de dados

A referência mantém um documento JSON por conta. A [migração inicial](drizzle/0000_workouts.sql) cria a tabela `workouts`. Aplique-a uma vez por ambiente pelo mecanismo de migrações do app. O servidor de desenvolvimento cria a tabela no primeiro uso em `.local/ritmo.sqlite`.

| Coluna | Tipo | Finalidade |
| --- | --- | --- |
| `owner` | TEXT PRIMARY KEY NOT NULL | Identificador estável resolvido no servidor |
| `revision` | INTEGER NOT NULL | Versão da gravação. A primeira linha recebe 1 |
| `payload` | TEXT NOT NULL | JSON serializado de `data`, sem o envelope HTTP |

O código reserva a revisão 0 para a ausência de registro. A estrutura persistida é validada por [schema.js](web/treinos/schema.js). O [exemplo de PUT](API.md#put-apitreinos) mostra o formato completo de um primeiro plano.

## Documento v1

| Campo | Forma e limites |
| --- | --- |
| `version` | Literal numérico 1 |
| `plans` | Objeto indexado por dia local `YYYY-MM-DD`. Cada valor é um plano |
| `extra` | Até 1.000 exercícios personalizados |
| `current` | `null` ou uma sessão em andamento |
| `logs` | Até 10.000 sessões encerradas. O módulo insere a mais recente no início |

O limite de bytes da API pode ser atingido antes desses limites de quantidade.

### Plano e exercício prescrito

Cada plano contém `name` com texto não vazio de até 60 caracteres, `minutes` inteiro de 1 a 600 e `items` com até 60 itens. A posição em `items` define a ordem.

| Campo do item | Restrição |
| --- | --- |
| `id` | ID do catálogo ou de um exercício em `extra` |
| `sets` | Inteiro de 1 a 30 |
| `min`, `max` | Repetições inteiras de 1 a 999, com `min <= max` |
| `rest` | Descanso em segundos inteiros de 0 a 3.600 |
| `kg` | Número finito de 0 a 3.000. Aceita fração |

### Exercício personalizado

O componente cria `custom-` seguido de UUID. A validação aceita o prefixo com 1 a 60 letras minúsculas, algarismos ou hífens e exige ID único. `name` admite até 80 caracteres não vazios. `group` e `equipment` pertencem às listas de [taxonomy.js](web/treinos/taxonomy.js).

Os campos `secondary`, `tip` e `media` são strings presentes, mesmo quando vazias. Os limites são, respectivamente, 100, 600 e 2.048 caracteres. A mídia pode usar uma URL HTTPS sem credenciais. `type` vale `image` ou `video`. O banco guarda a URL. A substituição por `mediaById` pertence à configuração da interface.

### Sessão

Exemplo do valor de `current` depois de uma série. A sessão mantém uma cópia do plano que existia ao iniciá-la.

```json
{
  "day": "2026-12-17",
  "start": 1797512400000,
  "until": 1797512520000,
  "plan": {
    "name": "Peito",
    "minutes": 40,
    "items": [
      { "id": "incline", "sets": 3, "min": 8, "max": 10, "rest": 90, "kg": 12.5 }
    ]
  },
  "done": [{ "kg": 12.5, "reps": 9 }]
}
```

- `day` é a data planejada. `start`, `until` e `end` são tempos Unix inteiros em milissegundos. `until: 0` indica ausência de descanso programado.
- `done` segue a ordem de `sequence(plan)`. A entrada de índice `i` descreve a série no mesmo índice da sequência expandida. Cada registro contém `kg` e `reps`, sem ID separado.
- A sessão encerrada tem pelo menos uma série, `end >= start` e o módulo define `until: 0`. Ao finalizar, `current` volta a `null`.
- O plano copiado preserva cargas e repetições planejadas, mas o nome e a mídia do exercício são resolvidos pelo ID. Preserve as referências usadas por planos, sessão atual e histórico.

## Adaptar para outro banco

A função [workouts](server/api.js) usa a interface D1 de `prepare`, `bind`, `first` e `run`. Para outro driver, adapte as consultas no backend ou implemente a mesma [API](API.md). Os testes em [storage.test.js](test/storage.test.js) exemplificam um adaptador SQLite.

1. Leia pela identidade autenticada. Se não houver linha, devolva revisão 0 e dados nulos.
2. Para criar, use inserção atômica que detecte uma chave já existente. Para atualizar, filtre por `owner` **e** `revision` na mesma operação e incremente a revisão.
3. Confirme que exatamente uma linha mudou. Se nenhuma mudou por conflito, devolva 409. Uma falha do banco deve ser tratada separadamente.
4. Ao evoluir o esquema, teste em uma cópia do documento antigo. A validação atual aceita somente `version: 1`. Migre as referências antes de remover IDs ou alterar a ordem das séries de sessões existentes.

O `localStore` mantém o envelope completo em uma chave do navegador. Não há importação automática desse conteúdo ao trocar para o backend. A demonstração local usa outro armazenamento, separado do navegador.
