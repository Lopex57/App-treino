# Estado do módulo e próximos passos

## Disponível neste repositório

| Área | Entrega atual |
| --- | --- |
| Agenda | Semana local, criação, edição, movimentação, reordenação e duplicação |
| Catálogo | 36 exercícios de origem, busca combinada e cadastro personalizado |
| Mídia | Ilustrações SVG esquemáticas, imagem, GIF ou vídeo por URL HTTPS |
| Execução | Registro de séries, cargas e repetições, descanso, retomada e histórico |
| Interface | Web Component responsivo, Shadow DOM e variáveis de tema |
| Dados | Adaptadores local e HTTP, API de referência, migração SQL e controle de revisão |
| Verificação | Testes Node, SQLite em memória, build da demonstração e página local com larguras de teste |

## Próxima entrega no app principal

A aplicação de destino define as tecnologias. A ordem abaixo evita vincular o domínio de treinos a um framework específico.

1. **Rota e sessão.** Identificar a tela autenticada e a chave de conta. Confirmar que o usuário sem sessão não acessa os dados.
2. **Persistência.** Mapear o banco existente para o contrato de revisão. Testar gravações concorrentes e isolamento entre contas.
3. **Interface.** Montar e remover o componente com a navegação do app, aplicar a identidade visual e conferir a experiência em celular e PC.
4. **Homologação.** Executar o [roteiro de aceite](INTEGRATION.md#aceite), os testes e o build dos dois projetos. Registrar a revisão do módulo utilizada.

A demonstração com identidade fixa não conclui essas etapas. O código deste repositório não inclui a configuração do ambiente de produção do app principal.

## Melhorias possíveis

São opções de evolução, sem datas ou compromisso de implementação.

| Tema | Como avaliar a entrega |
| --- | --- |
| Mídia definitiva e ampliação do catálogo | Validar os movimentos, a licença de uso e a correspondência entre mídia e variação do exercício |
| Upload de arquivos | Definir armazenamento, autorização, formatos, limites e remoção das mídias |
| Gráficos de progresso | Definir métricas, unidades e agregações antes de calcular a evolução por exercício |
| Uso offline com sincronização | Testar perda de conexão, fila persistente, retomada e conflitos. O armazenamento local isolado não sincroniza com o servidor |
| Histórico extenso | Acompanhar o tamanho do documento e planejar paginação antes do limite da API |
| Automação de entrega | Executar testes e build em cada PR e cobrir o fluxo no navegador com testes de ponta a ponta |
