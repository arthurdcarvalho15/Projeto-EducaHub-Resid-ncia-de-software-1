# Integração das tasks na dev

A branch `dev` reúne as implementações de `tasks1,2,3`, `tasks4,5`, `tasks-secretaria` e `tasks-escola` para testes conjuntos. A `main` e as branches originais de trabalho são preservadas.

Foram necessários três ajustes de conflito: `assets/js/pages/escola/gestao-turmas.js`, `assets/js/pages/escola/turmas.js` e `escola/turmas/index.html`. Prevaleceu a versão das TASKS 06–08, que já incorpora a retirada do cadastro direto e a consulta de designações prevista na integração com a Secretaria. Os cadastros administrativos e regras documentais/contratuais das TASKS 09–10 permanecem intactos.

Os relatórios de cada task descrevem o contexto da sua implementação original em branches separadas. Nesta `dev`, todos esses arquivos estão presentes simultaneamente e os mesmos registros locais podem ser consumidos pelos perfis correspondentes, no mesmo navegador e origem.

## Verificação conjunta

- Os 105 testes originais das quatro branches passaram após a resolução dos conflitos.
- `tests/integracao-perfis.test.js` acrescenta dois testes permanentes usando os serviços reais integrados: cadastro e designação de um professor para duas escolas, isolamento por unidade, turma e grade por ID, registro de aula/frequência/nota, consulta do histórico, preservação após edição administrativa e bloqueio de encerramento com vínculos acadêmicos ativos.
- O segundo cenário verifica que uma solicitação de pré-matrícula mantém a oferta, o protocolo e a situação de análise, sem ocupar vaga na turma, criar aula ou gerar nota.
- A suíte completa passa a conter 107 testes. Formatação, lint e build são executados antes da conclusão do merge.
- O projeto mantém 44 rotas. Não há backend, credenciais reais ou envio de matrícula; os registros permanecem simulações locais.
- Tema, responsividade e navegação manual em navegador real não foram reconfirmados neste merge: o host de acesso ao navegador estava indisponível na sessão. Os testes de serviço e de navegação existentes não substituem essa inspeção visual.

## Como testar

Use `node tools/server.mjs`, na porta 4321, e mantenha o mesmo navegador/origem ao alternar os perfis:

1. `/secretaria/escolas/`: cadastrar professor com dados fictícios, conferir os indicadores documentais e criar designação para a escola.
2. `/escola/turmas/` e `/escola/gestao-turmas/`: criar/consultar turma, atribuir o professor designado e configurar a grade.
3. `/professor/chamada/`, `/professor/diario/` e `/professor/notas/`: consultar as atribuições e testar os registros do professor correspondente.
4. `/entrar/`: testar a seleção dos cinco perfis e o fluxo de CPF/pré-matrícula do aluno.

Sem `escolaId` explícito na sessão, as telas escolares usam a escola demonstrativa Jardim das Mangabeiras (`escola-rede-1`), com indicação na interface. Cadastros e designações novos devem ser criados pelo fluxo da Secretaria; não foram inseridos automaticamente dados de teste no navegador do usuário. Os serviços aceitam armazenamento injetado para os testes automatizados, sem alterar os dados reais da prévia.

Os calendários existentes continuam sendo demonstrativos; as regras atuais do professor limitam registros aos dias letivos previstos no calendário implementado. O merge não muda essas regras nem promove alunos ou confirma pré-matrículas automaticamente.
