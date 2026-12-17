# Regras de negócio

## Calendário e planejamento

- O calendário usa datas locais no formato `YYYY-MM-DD` e semanas de segunda a domingo. Use `dateKey`, `shift` e `week` de [model.js](web/treinos/model.js) para evitar deslocar o dia ao converter para UTC.
- Cada data comporta um treino. Um dia sem registro aparece como descanso. Um treino criado pode ficar vazio enquanto o usuário escolhe os exercícios.
- Mover exige um destino livre. Duplicar exige que a semana de origem tenha algum treino e que a semana de destino esteja inteira vazia. Cada cópia mantém o dia da semana e ganha itens independentes.
- A ordem dos itens determina a ordem de execução. Um ID pode aparecer mais de uma vez. Reordene pela posição no plano.
- A duração em minutos é uma estimativa informada no cadastro. O tempo realizado é calculado pelos horários da sessão.

## Seleção de exercícios

O usuário escolhe uma variação pelo catálogo. A busca ignora acentos e caixa e considera nome, grupo, equipamento e músculos secundários. Cada termo digitado deve aparecer em algum desses campos. Os filtros de grupo e equipamento exigem correspondência exata.

O plano guarda um ID e os parâmetros de execução. A interface resolve nome, grupo, equipamento, instruções e ilustração no catálogo. A opção `mediaById` pode substituir uma mídia sem regravar os planos. O usuário só precisa escolher o grupo ao cadastrar um exercício personalizado.

Por padrão, `exercise(id)` cria três séries de 10 a 12 repetições com 60 segundos de descanso e carga zero. Os limites aceitos estão em [DATABASE.md](DATABASE.md).

## Sessão e histórico

| Ação | Condição e efeito |
| --- | --- |
| Iniciar | Exige um plano com itens e nenhuma sessão ativa. Copia o plano para `current` |
| Registrar | Salva `kg` e `reps` na próxima posição da sequência, seguindo a ordem dos exercícios e de suas séries |
| Descansar | Usa o descanso do item que acabou de ser executado. Não inicia outro descanso depois da última série |
| Pular descanso | A interface define `until` como zero. O cronômetro é informativo e não bloqueia o próximo registro |
| Desfazer | Remove a última série registrada e limpa o cronômetro |
| Sair da tela | Mantém a sessão aberta. O relógio continua correndo |
| Descartar | A interface oferece descarte quando a sessão está sem séries registradas |
| Finalizar | Exige pelo menos uma série, inclusive para um treino parcial. Adiciona o registro no início de `logs` e libera `current` |

As repetições planejadas representam uma meta. Uma série realizada pode ficar fora da faixa prevista se respeitar os limites do registro. Ao concluir a última série, o usuário ainda precisa finalizar a sessão.

Editar ou excluir o plano original não altera a cópia usada pela sessão. O dia planejado está em `day`. O histórico exibe a data local de início da execução, que pode ser outro dia.

## Exemplo sem interface

O código abaixo exercita a sequência de domínio em memória. As funções de planejamento e execução alteram o documento recebido. Para conservar a última versão confirmada, opere em uma cópia e valide antes de gravar.

```js
import {
  empty, createPlan, exercise, start, record, remaining, finish, validate
} from 'ritmo-treinos/model'

const dia = '2026-12-17'
const dados = empty()
createPlan(dados, dia, 'Peito', 40)
dados.plans[dia].items.push(exercise('incline', 3, 8, 10, 90, 12.5))
const inicio = 1797512400000
start(dados, dia, inicio)
record(dados, 12.5, 9, inicio + 30_000)
console.log(remaining(dados.current, inicio + 60_000)) // 60
finish(dados, inicio + 120_000)
validate(dados)
console.log(dados.logs[0].done.length) // 1
```

A validação confere o formato e os limites do estado. As transições de execução ficam em [session.js](web/treinos/session.js). O backend de referência recebe o documento completo e não reconstrói a sequência de ações do usuário.
