# TASKS 04 e 05 — Aulas, chamadas e notas do professor

As páginas de notas, chamada e diário compartilham o contexto do professor e persistem os lançamentos apenas no navegador. A correção na branch `tasks-bugs-professor` mantém os exemplos disponíveis mesmo depois de acessar a gestão da escola.

## Visualizar e testar

1. Execute `node tools/server.mjs` e abra `http://localhost:4321/professor/`.
2. A área demonstrativa reconhece o contexto do professor sem exigir novo login a cada aba. O login fictício existente, quando utilizado, continua em `/entrar/professor/`, com CPF `529.982.247-25` e senha `demo1234`.
3. Abra `http://localhost:4321/professor/chamada/` e selecione **Nova aula**. Na demonstração, a data sugerida é a mais recente com uma aula prevista ainda não registrada; turma, disciplina e horário já ficam selecionados. Informe o conteúdo e registre a frequência explicitamente.
4. Para o calendário demonstrativo de 2026, experimente **27/11/2026**, **9º ano A**, Matemática, **10:40–11:30**. Preencha o conteúdo, registre a frequência explicitamente e salve.
5. Consulte ou edite a aula no histórico desta página ou em `http://localhost:4321/professor/diario/`.
6. Em `http://localhost:4321/professor/notas/`, a demonstração abre o 8º ano B, Matemática, 4ª unidade, com notas fictícias das três primeiras unidades. Altere uma nota e salve. Também é possível trocar ano, turma, disciplina e unidade.
7. Recarregue as páginas para conferir a persistência. No diário, visualize ou edite uma das três aulas fictícias de 23, 24 e 26/11/2026. Os exemplos só aparecem quando sua data não é futura.

A data inicial fora da demonstração é a data atual em Brasília. Um sábado comum, como 28/11/2026, não é liberado automaticamente: escolha uma data letiva anterior com horário previsto. Na demonstração há também uma aula excepcional em 21/11/2026, vinculada à Feira de Ciências existente no calendário.

As turmas em `educahub:gestao-turmas:v1` prevalecem quando possuem vínculos com o professor ativo. Se não houver turmas vinculadas a Carlos Menezes dentro do perfil professor, as três páginas usam os exemplos compartilhados de Carlos e exibem um aviso de demonstração. Isso cobre o acesso após a escola, cujas turmas de exemplo têm outros docentes. Nenhum cadastro, vínculo ou horário administrativo é sobrescrito. Professores cadastrados com outra identidade continuam vendo apenas seus próprios vínculos; dados locais inválidos produzem erro, sem ativar exemplos para encobri-lo.

As três aulas fictícias são apresentadas no histórico sem gravação automática. Ao editar uma delas, apenas a versão alterada é persistida em `educahub:aulas:v1`, mantendo o ID e substituindo sua apresentação no diário, sem duplicação. Notas de exemplo também são sobrepostas pelos valores salvos. Presenças de uma nova chamada continuam sem marcação inicial.

## Análise inicial

A chamada anterior salvava conteúdo e alunos em `educahub:aulas:v1`, porém marcava todos presentes por padrão. Não havia validação de calendário, professor ou período. O diário também podia salvar uma aula independente da frequência e sobrescrever registros pela combinação de nomes e data.

O lançamento de notas era uma tabela fixa de 15 alunos do 8º ano B, com notas demonstrativas das três primeiras unidades e campo da quarta unidade. A confirmação não persistia as notas. A escala era de 0 a 10, a média mínima era 6 e a média considerava as unidades preenchidas.

O projeto já possuía:

- Sessão simulada `educahub:sessao`, com CPF e data de entrada.
- Turmas, atribuições por disciplina e alunos em `educahub:gestao-turmas:v1`.
- Horários da turma com `id`, `dia`, `inicio`, `fim`, `materia` e `professor`.
- Anos em `educahub:ano-letivo:v1` e professores em `educahub:professores-escola:v1`.
- Eventos no calendário JavaScript do professor, sem classificação completa do período letivo.
- Consumidores de aulas nos perfis escola e responsável, utilizando os campos `turma`, `materia`, `data`, `conteudo` e `alunos` com nome, presença e observação.

## TASK 04 — Aula e chamada integradas

O menu do professor possui navegação interna explícita para manter os acessos a chamada, notas, diário e comunicados na própria prévia do editor. Os links continuam com seus endereços HTML originais; Ctrl/Cmd+clique, abertura em nova aba, links externos e os demais perfis não são interceptados. Esse ajuste é carregado apenas nas páginas do professor.

A página de chamada agora começa pelo histórico e pela ação **Nova aula**. O diário utiliza o mesmo histórico e direciona a criação/edição para a página existente de chamada. Não existe um segundo formulário capaz de criar uma aula sem frequência.

A identificação reconhecida na sessão tem prioridade: o CPF fictício existente identifica Carlos Menezes, e outros cadastros podem ser identificados pelo CPF ou por `professorId` explícito. Nas páginas que declaram o perfil professor, uma sessão ausente, não mapeada ou indisponível na prévia usa o mesmo contexto demonstrativo de Carlos já apresentado pelo painel. Isso evita pedir acesso novamente dentro da área do professor, sem regravar a sessão geral ou modificar os outros perfis. Fora desse contexto explícito, o serviço mantém a identificação obrigatória. O professor não digita seu próprio nome; vínculos de turma e disciplina continuam sendo conferidos. Esses vínculos são uma simulação de interface, sem segurança real de backend.

### Calendário e horários

Os eventos já existentes foram extraídos para `calendario-professor.js`, reutilizado tanto pela tela de calendário do professor quanto pelo registro da aula. Não foi criado outro calendário para a chamada nem alterado o calendário dos outros perfis.

Como faltavam metadados letivos, o mesmo módulo complementa a demonstração de 2026 com período de 09/02 a 18/12, semana regular de segunda a sexta e a exceção de 21/11 para a Feira de Ciências. São dados simulados, sem pretensão de representar um calendário oficial. Feriados, recessos e eventos classificados como não letivos são bloqueados. Exceções não letivas também são respeitadas.

A validação não depende apenas do dia da semana: verifica formato e existência da data, período letivo, eventos, exceções e grade atribuída ao professor. Datas futuras são recusadas. Uma exceção de sábado só permite registro se também houver um horário compatível. Cada período diferente continua sendo uma aula distinta.

### Frequência e salvamento

- A turma, disciplina e horário são filtrados pelos vínculos e pela data selecionada.
- Os alunos vêm da mesma fonte utilizada nas notas.
- A frequência inicia como **Não registrado**; presença não é presumida.
- **Marcar todos como presentes** é uma ação explícita e permite alterar alunos individualmente depois.
- Observações individuais e da turma continuam disponíveis.
- Conteúdo, contexto da aula e frequência completa são exigidos antes de salvar.
- A aula e todos os alunos são persistidos em um único objeto, com uma única escrita em `educahub:aulas:v1`.
- O objeto mantém os campos antigos e acrescenta identificadores de professor, turma, disciplina, horário e aluno, além do ano, início e fim.
- Duplicidade considera turma, disciplina, data e intervalo. A interface oferece abrir a aula existente em vez de criar outra.
- A edição mantém o identificador e o contexto original, atualizando conteúdo, observações e frequência. A lista de alunos da aula já registrada é preservada como fotografia histórica.
- Cancelar não grava nenhum registro. Falha de armazenamento não apresenta sucesso.

### Histórico e dados anteriores

O histórico tem filtros de turma, disciplina e intervalo de datas, com visualização de conteúdo e frequência e acesso à edição dos registros do professor ativo.

Registros antigos sem `professorId` permanecem no armazenamento e em uma área de consulta somente leitura. Não foram atribuídos arbitrariamente ao professor atual ou associados a um horário inventado. Os três exemplos estáticos do diário anterior continuam acessíveis em sua seção própria.

## TASK 05 — Seleção e persistência de notas

A lista de alunos permanece oculta até a escolha de turma, disciplina e período. Ano e turmas são obtidos dos vínculos do professor; se houver apenas uma disciplina na turma, ela é selecionada automaticamente.

A tabela mantém as quatro unidades, a escala 0–10, a média das notas preenchidas e o limite 6 para a situação acadêmica existente. A média é informada como parcial enquanto houver unidades pendentes. Apenas a unidade selecionada é editável; as outras notas são apresentadas para consulta.

O serviço aceita ponto ou vírgula decimal, diferencia zero de vazio e rejeita negativos, valores acima de 10, texto, expoentes e valores não finitos. Lançamento parcial continua permitido. Campos vazios nunca são convertidos em zero. A limpeza explícita de uma nota existente é persistida como `null`, mantendo o mesmo registro.

Cada nota é identificada por aluno, turma, professor, disciplina, ano e unidade, com `avaliacaoId` correspondente. Alterações atualizam o registro existente, preservando as notas não modificadas. As notas da demonstração das três primeiras unidades foram reaproveitadas dos dados anteriores e não são gravadas automaticamente.

Trocar ano, turma, disciplina ou unidade com alterações pendentes apresenta **“Existem alterações não salvas. Deseja continuar sem salvar?”**. Cancelar mantém a seleção e os valores; confirmar descarta os valores pendentes e carrega o contexto novo. Há também proteção nativa ao sair da página com alterações não salvas.

O salvamento das notas não exige aula nem chamada prévia. As mensagens previstas de sucesso e erro são apresentadas em regiões acessíveis, com foco no campo inválido quando aplicável.

## Modelo e compatibilidade dos dados

| Chave                                   | Uso                                                                                                                   |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `educahub:gestao-turmas:v1`             | Somente leitura de turmas, alunos, disciplinas, vínculos e horários existentes.                                       |
| `educahub:professores-escola:v1`        | Somente leitura para identificar o professor da sessão.                                                               |
| `educahub:ano-letivo:v1`                | Somente leitura do ano ativo quando uma turma antiga não declara ano.                                                 |
| `educahub:aulas:v1`                     | Mesma coleção anterior; frequência integrada à aula, com campos antigos preservados.                                  |
| `educahub:notas:v1`                     | Persistência necessária das notas, inexistente anteriormente; um registro por contexto/aluno/unidade.                 |
| `educahub:professor:identificadores:v1` | Mapeamento de identificadores UUID para fontes antigas que só fornecem nomes; não contém uma segunda lista de alunos. |

IDs nativos são respeitados. Para registros antigos sem IDs, são gerados e persistidos UUIDs, usados nas relações; as buscas das notas e frequências não dependem somente dos nomes. Turmas homônimas de anos diferentes recebem identificadores diferentes, e homônimos na mesma turma são diferenciados na ordem de ocorrência disponível na fonte antiga.

Se não há coleção de turmas, as funcionalidades usam uma única demonstração JavaScript compartilhada: 8º A, 8º B e 9º A. No perfil professor, essa mesma demonstração atende Carlos quando as turmas locais não têm vínculo com ele. Os nomes e notas não são mantidos em listas independentes de chamada e notas. A demonstração não escreve turmas, atribuições, professores ou horários administrativos. O serviço também reconhece atribuições com `professorId` e turmas com `anoLetivo`, além dos formatos anteriores.

O serviço usa as chaves existentes de `CHAVES` e faz leitura estrita antes de escrever, recusando JSON inválido ou coleções incompatíveis sem apagá-los. Novas gravações mantêm os atributos antigos consumidos por escola e responsável, cujas interfaces não foram modificadas.

## Arquivos e funções

Criados:

- `assets/js/services/professor.js`: `criarServicoProfessor`, contexto, vínculos, horários, histórico, persistência de aula/frequência/notas, `lerNota` e `calcularMedia`.
- `assets/js/services/dados-professor.js`: dados demonstrativos reaproveitados e compartilhados, sem inicializar cadastros administrativos.
- `assets/js/services/calendario-professor.js`: eventos existentes, metadados letivos indispensáveis, `dataLocal`, `diaSemana` e `validarDataAula`.
- `assets/js/pages/professor/aulas.js`: histórico e formulário integrado reutilizados pelas rotas de chamada e diário.
- `assets/js/pages/professor/interface.js`: construção segura dos elementos, opções, mensagens e identificação do professor.
- `assets/js/pages/professor/navegacao.js`: abertura explícita dos links internos do professor, incluindo a prévia do editor, sem alterar cliques de nova aba ou links externos.
- `assets/css/pages/professor/registro-professor.css`: estilos limitados à raiz `.registro-professor`.
- `tests/professor.test.js`: testes dos vínculos, calendário, preservação, frequência, notas, IDs e falhas.
- `tests/navegacao-professor.test.js`: destinos do menu, cliques modificados, hospedagem em subpasta e carregamento em todas as páginas do professor.
- `docs/professor.md`: este relatório e roteiro.

Modificados:

- `professor/chamada/index.html`, `professor/diario/index.html` e `professor/notas/index.html`: somente a área principal e ajuda relacionada, preservando menu lateral, topo, identidade e rotas.
- As sete páginas do professor carregam o ajuste de navegação. No dashboard, comunicados, calendário e configurações, essa inclusão de script é a única alteração de HTML; conteúdo e funcionalidades existentes foram preservados.
- `assets/js/pages/professor/chamada.js` e `diario.js`: inicialização da implementação compartilhada.
- `assets/js/pages/professor/notas.js`: seleção, tabela, validação, alterações pendentes e salvamento real no armazenamento simulado.
- `assets/js/pages/professor/calendario.js`: reutilização da fonte única de eventos do professor, respeitando o ano de cada evento.

Reaproveitados: estruturas `CHAVES`, coleção de aulas e seus atributos, sessão simulada existente, atribuições/horários/alunos das turmas, eventos, notas demonstrativas, unidades, média e limiar acadêmico, classes de botões/cards/tabelas e variáveis de tema. Nenhuma biblioteca de execução foi adicionada.

## Validação

- `npm run format`, `npm run lint`, `npm test` e `npm run build`: verificações obrigatórias do projeto.
- Suíte Node: **31 testes aprovados**, incluindo os três testes anteriores, as verificações novas das TASKS 04 e 05, a navegação interna e a identificação do contexto do professor.
- Verificação estática de **44 páginas**, sintaxe JavaScript, IDs e referências locais.
- Teste temporário no HTML e controladores reais com DOM isolado: chamada inicial sem presentes, ação coletiva/individual, frequência incompleta, duplicata, edição, segundo horário, cancelamento, calendário, histórico e legados, seleção das notas, decimais/zero/vazio, descarte de alterações, persistência, erro de escrita, turma vazia e sessão sem vínculos.
- Nenhuma consulta externa foi realizada no teste completo de DOM. Os registros fictícios desses testes não foram deixados no navegador do usuário.
- Regressão do acesso no HTML real: chamada, notas e diário abriram em nove combinações de página/sessão (ausente, CPF não mapeado e sessão indisponível), sem exibir pedido de novo login. Turmas e alunos carregaram sem regravar a sessão geral nem criar aulas ou notas. Uma sessão reconhecida de outro professor prevaleceu nos testes do serviço, mantendo seus vínculos.
- Diff dos arquivos dos outros perfis, login, matrícula, serviços compartilhados e estilos globais: sem alterações nesta branch. O conteúdo do dashboard do professor foi preservado; somente o script de navegação é carregado.

### Cenários de aceite

| Grupo                                    | Cobertura                                                                                                                                          |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aula válida, antiga, futura e não letiva | Calendário, feriados, período, data inexistente, exceção de sábado e ausência de grade.                                                            |
| Vínculos e períodos                      | Turma alheia, disciplina alheia, horário inexistente/malformado, mesma disciplina em dois horários.                                                |
| Frequência                               | Nenhum presente implícito, marcar todos, mudança individual, chamada incompleta, turma sem alunos e observações.                                   |
| Salvar e editar                          | Um objeto integrado, duplicidade impedida, mesmo ID na edição, contexto fixo, falha de escrita sem registro parcial.                               |
| Histórico                                | Persistência, visualização, consulta dos registros antigos e exemplos do diário sem associações arbitrárias.                                       |
| Seleção de notas                         | Lista oculta inicialmente, turmas/disciplina filtradas, troca da turma e da unidade, turma vazia e professor sem turmas.                           |
| Valores e médias                         | Decimal com ponto/vírgula, zero, campo vazio, negativos, acima de 10, texto/expoentes e média sem `NaN`.                                           |
| Persistência das notas                   | Lançamento parcial, edição sem duplicar, limpeza explícita, preservação de notas não alteradas e isolamento entre contextos.                       |
| Alterações pendentes                     | Permanecer mantém notas; confirmar descarte não transporta valores para outra turma/unidade.                                                       |
| Integração e preservação                 | Mesmos IDs e fonte de alunos nas duas tasks, notas independentes de aulas, registros antigos preservados e nenhum cadastro administrativo escrito. |

## Limitações e próximas integrações

Na correção de `tasks-bugs-professor`, a validação em Chrome headless no servidor local cobriu o acesso escola → professor, notas válidas e inválidas, salvamento e recarga, chamada sem presenças presumidas, frequência incompleta, registro de falta, visualização no diário, fechamento com Esc e edição persistente de uma aula fictícia. Os cadastros da escola permaneceram intactos e não houve exceções JavaScript. A tela de notas também foi inspecionada em largura móvel. Isso não substitui uma avaliação com leitor de tela ou uma regressão interativa completa dos demais perfis.

Os dados são exclusivamente locais e demonstrativos. O calendário conhecido é o de 2026; anos futuros exigirão seus períodos e exceções na mesma fonte de calendário. Não se presumem dias letivos em um ano sem calendário. O localStorage não oferece transações simultâneas entre abas; a duplicidade é conferida a cada salvamento sequencial.

As fontes antigas não fornecem identidade real de homônimos nem eventos de renomeação/transferência. O mapeamento preserva a identidade enquanto a identificação de origem permanece estável; as próximas tarefas devem fornecer IDs nativos persistentes para alunos, turmas, disciplinas e professores. Não foram inventadas migrações ou associações de registros antigos sem dados suficientes.

Pontos de integração para TASKS 06–10: `contexto()` já consome turmas, ano, professores, alunos e horários locais; IDs nativos têm prioridade; os registros gravados contêm todas as chaves de relação. Basta alimentar essas estruturas por novos cadastros/vínculos e ampliar o calendário conhecido, sem reconstruir chamada e notas. Não foram implementados novos cadastros, designações ou regras de aprovação.

As TASKS 01–03 não estão presentes nesta base da `dev`, conforme a separação de branches solicitada, e permanecem preservadas na branch própria. Não houve commit, push ou merge das TASKS 04–05 automaticamente.
