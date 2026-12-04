# Escola — TASKS 06, 07 e 08

## Verificação de encerramento

Na branch `tasks-verificacao-escola`, **Encerrar turma** abre uma janela com a situação final dos alunos e as aulas ministradas por disciplina/professor. A confirmação fica bloqueada enquanto houver pendências. O serviço executa a mesma validação novamente ao confirmar, sem depender da letra ou do nome da turma.

- Cada aluno matriculado precisa ter resultado final **Aprovado** ou **Reprovado**. O resultado é lido de `aluno.situacaoFinal`; resultados finais legados em `aluno.situacao` também são aceitos. Recuperação e avaliação continuam pendentes. Uma média parcial não é convertida automaticamente em resultado final.
- O plano `turma.aulasNecessarias` informa a quantidade de aulas por disciplina, por exemplo `{ "Matemática": 2 }`. Sem essa quantidade ou sem professor responsável, a disciplina fica pendente. Não se presume uma carga anual oficial a partir da grade semanal.
- A contagem usa `educahub:aulas:v1`, conferindo turma, escola quando informada, ano, disciplina e professor responsável. A aula precisa ter data válida não futura, período válido e conteúdo registrado. Registros duplicados, cancelados, planejados, incompletos ou de outro contexto não completam o plano.

As turmas demonstrativas originais **6º ano A** e **6º ano B** recebem um plano fictício de **2 aulas por disciplina** e registros de aula claramente identificados como exemplos. No A, todos os alunos têm resultado final e todas as aulas estão registradas: o encerramento é permitido. No B, dois alunos ainda estão em avaliação/recuperação e falta uma aula de Matemática: o encerramento é bloqueado. Essa quantidade serve apenas à demonstração, sem representar a carga anual real.

Os exemplos são preparados uma única vez, preservando alterações posteriores. Turmas personalizadas, matrículas modificadas, resultados, planos e históricos já existentes não são substituídos. Cancelar ou pressionar Esc não encerra a turma. Ao confirmar, apenas a situação e a data de encerramento mudam; alunos, professores, horários e diários permanecem disponíveis como histórico. A inativação mantém a regra anterior de ausência de vínculos ativos.

Validação: testes do serviço cobrem A/B, resultados finais legados, independência do nome, revalidação, duplicidade e isolamento dos registros, conservação do histórico e falhas de armazenamento. No navegador local, foram verificados bloqueio, confirmação, cancelamento/Esc, foco, recarga e o surgimento de uma pendência com a janela aberta. O relatório foi inspecionado em desktop e largura móvel.

## Fluxo unificado de gestão e horários

As oito turmas originais incluem grades fictícias de segunda a sexta, com cinco aulas de 50 minutos por dia e intervalo de 20 minutos após a terceira aula. As aulas da manhã vão de 07:00 a 11:30 e as da tarde de 13:00 a 17:30. Oito professores de exemplo atendem Matemática, Português, Ciências, História, Geografia, Inglês, Arte e Educação Física; a distribuição evita choques entre esses professores e identifica salas. Esses exemplos não criam cadastros funcionais nem designações administrativas. Turmas demonstrativas antigas ainda vazias recebem o complemento uma única vez; atribuições, grades ou histórico já existentes e turmas personalizadas são preservados. Remover uma aula de exemplo não provoca sua recriação.

O menu do perfil Escola concentra turmas, professores e distribuição em **Gestão de turmas** (`/escola/gestao-turmas/`). O item duplicado **Turmas e professores** foi removido de todas as páginas desse perfil. A rota antiga `/escola/turmas/` continua existente e redireciona para a gestão, preservando consulta e fragmento da URL.

A seção **Professores e disciplinas** consulta as designações da Secretaria. Cada turma também oferece **Professores e disciplinas**, **Visualizar horário** e, quando o período permite alterações, **Criar horário**. O botão abre o formulário manual de inclusão de aulas; é necessário atribuir uma designação vigente antes de escolher a disciplina. Permanecem as validações de conflito de turma, professor e sala.

**Visualizar horário** abre um painel abaixo da lista de turmas com a grade semanal: segunda a sexta nas colunas, faixas de horário nas linhas e disciplina/professor em cada aula. Aulas com durações diferentes ocupam as linhas correspondentes; períodos livres permanecem identificados. O botão **Fechar grade** devolve o foco à turma consultada. As ações de horário ficam lado a lado, com professores logo abaixo e ações administrativas agrupadas em **Mais ações**.

O botão **Visualizar horários de todas as turmas** abre a consulta semanal de todas as turmas da unidade, sem aplicar os filtros da listagem. Cada grade informa ano, turno, sala, dia, início, fim, disciplina e professor responsável, ou indica que ainda não há horário configurado. A consulta acompanha as atualizações dos dados locais e não altera registros. Todo o fluxo permanece uma simulação no navegador.

Implementação local em `tasks-escola`, criada diretamente da `dev`. Sem commit, push ou merge automático.

## Análise inicial

- A árvore estava limpa. O projeto tem 44 rotas em HTML, CSS e JavaScript puro.
- `/escola/turmas/` exibia cartões de turmas e tabela fixa de professores; `/escola/gestao-turmas/` permitia distribuir professores, alunos e horários. Esses mesmos endereços foram adequados, preservando menu, cabeçalho, rodapé e identidade visual.
- A criação de turma e ano estava em `pages/escola/planejamento.js`, com seleção por nome e possibilidade de alterar globalmente o ano ativo. Foi mantida a representação compartilhada do ano, com consulta na escola, retirando os controles globais dessa tela.
- A lista original de turmas e alunos demonstrativos foi extraída de `gestao-turmas.js` para `services/dados-escola.js`, mantendo os nomes e dados de origem. Não foi criada uma segunda lista de professores ou escolas.
- Estruturas existentes: `educahub:gestao-turmas:v1`, `educahub:ano-letivo:v1`, `educahub:professores-escola:v1`, `educahub:materias:v1` e `educahub:aulas:v1`. As pré-matrículas das tasks de aluno ficam separadas e não foram modificadas.
- As TASKS 09–10 estão no commit `2b90976`, branch `tasks-secretaria`; as TASKS 04–05, no commit `2c45df6`, branch `tasks4,5`. Foram inspecionadas diretamente pelo Git, sem merge. A consulta escolar usa exatamente as chaves e os relacionamentos administrativos já implementados.
- O login atual armazena CPF e data, sem unidade escolar. Não foi modificado. O serviço escolar aceita `escolaId` na sessão simulada `educahub:sessao`; se ausente, apresenta explicitamente a escola demonstrativa do projeto, Jardim das Mangabeiras, identificada como `escola-rede-1`. Uma escola explícita desconhecida bloqueia o acesso aos registros, sem fallback indevido.
- Escolas são consultadas da página existente da Secretaria, por requisição local ao HTML, e dos registros existentes em `educahub:secretaria:escolas`. Os IDs demonstrativos coincidem com os IDs fixos da branch da Secretaria. Registros locais precisam do ID já atribuído pela Secretaria; a escola não os modifica.
- Reaproveitados: componentes visuais `.card`, `.btn`, `.prototipo-form`, variáveis de tema, listas de alunos, informações de matérias, organização da grade e consulta de aulas/observações. A mudança para IDs foi necessária para separar unidades e períodos.

## TASK 06 — turmas

Em `/escola/turmas/` ou `/escola/gestao-turmas/`, use **Nova turma**. Informe ano, etapa/modalidade, série, identificação, turno e capacidade inteira positiva. Sala e observações são opcionais. Não é exigido professor e a turma começa sem alunos e sem grade.

A escola vem automaticamente do contexto da sessão, sem seletor de outra unidade no formulário. A validação é repetida no serviço, inclusive contra tentativa de enviar um ID de outra escola. O formulário aberto conserva a unidade de origem para impedir criação indevida se a sessão mudar durante o preenchimento.

Etapas e séries são limitadas às ofertas existentes no cadastro da escola, quando disponíveis. Estruturas de oferta com séries próprias são respeitadas, incluindo EJA. Na ausência de informação de oferta, o formulário apresenta as etapas demonstrativas previstas na task, sem gravar ou criar ofertas para a escola. Turnos cadastrados também limitam as opções.

Duplicidade considera escola, ano, etapa, série, identificação normalizada e turno. Identificações iguais em anos diferentes geram registros independentes, com UUIDs diferentes. As listas e os controles acadêmicos selecionam turmas pelo ID, sem misturar turmas homônimas.

A ocupação vem dos alunos efetivamente presentes na lista de matrículas da turma: aceita os nomes legados e objetos com ID, ignora solicitações e situações pendentes e evita contar duas vezes o mesmo ID. Vagas correspondem à capacidade menos essa ocupação. Não há incorporação automática de pré-matrículas nem mudança nas suas regras de aprovação.

A edição mantém ID, alunos, professores, horários e campos legados. Não é permitida capacidade menor que a ocupação. Havendo vínculos ou histórico, alterações estruturais de identificação, série, turno e ano são bloqueadas. Encerrar exige a verificação dos resultados finais e do plano de aulas descrita acima; inativar exige confirmação e ausência de alunos, professores ou horários ativos. O registro e seus históricos permanecem armazenados; não há exclusão definitiva nem promoção automática.

Registros antigos apenas com uma contagem numérica de alunos, sem lista de matrículas, são sinalizados com ocupação não confirmada. Essa contagem não é convertida em alunos fictícios nem descartada. Redução de capacidade e mudanças acadêmicas incompatíveis ficam bloqueadas até a regularização dos dados.

## TASK 07 — anos letivos

A mesma chave `educahub:ano-letivo:v1` é consultada, sem nova coleção ou gerenciamento paralelo. São aceitos os anos numéricos da base (`{ anos, ativo }`) e registros de período com `id`, `ano`, `situacao` e `habilitado`.

O formulário oferece apenas períodos habilitados e não encerrados; períodos futuros planejados são aceitos. O filtro também permite todos os anos e consulta histórica. Quando não há configuração, utiliza-se uma representação mínima do ano corrente, calculado pela data local, sem persistir um calendário global ou fixar permanentemente 2026. Para a estrutura antiga numérica, o estado de apresentação considera o ano civil; um estado explícito no cadastro é respeitado.

Cada nova turma grava `ano` numérico e `anoLetivoId` da configuração compartilhada. O calendário do professor, feriados e regras de dias letivos não foram alterados. O início de outro período não transfere alunos nem apaga ou renomeia turmas antigas.

Turmas anteriores com unidade identificada, mas sem ano, aparecem como **Sem ano definido**. Não recebem o ano atual automaticamente. Uma edição pode regularizar o período se não houver vínculos acadêmicos que tornem a alteração insegura. Registros sem unidade identificada são preservados fora da listagem da escola; só sua quantidade é informada, sem divulgar nomes ou atribuí-los arbitrariamente à unidade ativa. A regularização de origem exige análise posterior dos dados.

## TASK 08 — professores designados

A lista da escola é uma projeção somente de leitura dos registros funcionais `educahub:professores-escola:v1` e das designações `educahub:designacoes:v1`, criadas pela Secretaria nas TASKS 09 e 10. Não foram copiados os formulários administrativos nem alteradas as regras documentais ou contratuais.

Os vínculos são filtrados por `escolaId`, ano, nome/matrícula, disciplina e situação. Por padrão são exibidos os vigentes do ano ativo. Vínculos futuros são identificados como **Futura** e não podem ser usados para novas atribuições; encerrados e de vigência finalizada permanecem consultáveis pelo filtro de histórico.

Um professor com vários vínculos aparece em linhas por designação/disciplina, mantendo o mesmo `professorId`. O indicador conta profissionais únicos. Quem atua em duas escolas aparece em cada escola com a carga destinada àquela unidade; a jornada contratual completa não é oferecida como disponibilidade exclusiva da escola.

São exibidos somente nome, matrícula, disciplina, horas da unidade, ano, vigência e situação. CPF, RG, endereço, contato pessoal, documentos, dados bancários e conferência documental não são projetados para a interface nem copiados para os registros da escola.

O botão e o formulário de cadastro direto de professores foram removidos do HTML e dos controladores. Não há ação escolar para cadastrar, editar ou excluir cadastro funcional ou designação administrativa.

As ações de distribuição já existentes foram adequadas para usar somente designações vigentes da unidade e do ano da turma. Atribuições gravam `{ id, nome, professorId, designacaoId }` por disciplina, preservando a compatibilidade com os consumidores antigos e a detecção de dependências da Secretaria. Horários mantêm os campos anteriores e acrescentam as referências de professor e designação.

Conflitos de turma, professor ou sala continuam sendo validados; o ano e a unidade são considerados nas comparações pertinentes. As durações dos horários identificados permitem mostrar horas semanais de grade e disponibilidade na designação, sem converter contagens de aulas em horas ou alterar a jornada administrativa. Se horários legados não podem ser ligados com segurança à designação, a carga acadêmica aparece como indisponível. Não foi introduzida uma nova regra oficial de jornada ou um módulo completo de distribuição.

Encerrar uma designação na origem retira o professor das opções de novas atribuições e novos horários após a atualização, sem apagar a grade, aulas, frequências ou notas anteriores. Atualizações usam os eventos existentes `storage` e `educahub:dados-atualizados`, além da leitura ao entrar/recarregar.

## Compatibilidade e proteção do histórico

- IDs existentes de turmas são preservados. Se faltar ID em uma turma da escola ativa, reutiliza-se o mapa `educahub:professor:identificadores:v1` quando disponível; caso contrário é atribuído UUID persistente, sem renumerar os demais registros.
- Não há migração global ou reset de localStorage. Erros de JSON ou armazenamento apresentam mensagem e não substituem coleções por listas vazias.
- Aulas/notas não são gravadas pelos novos controles. A consulta de aulas e observações foi mantida como leitura, com identificação segura da turma/unidade. Registros legados somente por nome continuam preservados e protegidos contra mudanças estruturais, mas não são exibidos quando a origem não pode ser determinada com segurança.
- A lista manual e a realocação existentes foram preservadas, com capacidade e escola/ano compatíveis. A realocação não transfere alunos entre anos nem confirma pré-matrículas.
- Informações das matérias reutilizam a coleção anterior e a mesma unidade de contagem de aulas. Essa funcionalidade existente não altera a carga administrativa do professor.
- As restrições são controles de interface de um protótipo local, sem autenticação, autorização ou isolamento real de dados no navegador.

## Arquivos e funções

Criados:

- `assets/js/services/gestao-escola.js`: `criarGestaoEscola`, contexto da unidade, consulta de anos/ofertas, criação/edição/encerramento de turmas, projeção de designações, atribuição por ID, operações existentes de alunos/grade e validações de histórico.
- `assets/js/services/dados-escola.js`: extração dos dados demonstrativos originais, sem outra lista de professores.
- `assets/js/pages/escola/gerenciamento.js`: controlador compartilhado entre as duas telas, formulários, filtros, listagens, mensagens acessíveis e distribuição acadêmica.
- `assets/css/pages/escola/gestao-academica.css`: estilos restritos a `.escola-gestao`.
- `tests/gestao-escola.test.js`: testes específicos.
- `docs/escola-tasks-06-08.md`: este relatório.

Modificados:

- `escola/turmas/index.html` e `escola/gestao-turmas/index.html`: substituição do conteúdo fixo por carregamento dos registros, mantendo as rotas e a estrutura externa; inclusão dos estilos restritos.
- `assets/js/pages/escola/turmas.js` e `gestao-turmas.js`: inicialização dos modos de consulta e distribuição do controlador comum.
- `assets/js/pages/escola/planejamento.js`: reaproveitamento do salvamento de informações das matérias; remoção dos controles globais de ano e adaptação da organização ao novo controlador.
- `assets/js/pages/escola/registros-aula.js`: reaproveitamento da consulta de aulas e observações, agora recebendo a turma identificada e sem acesso a registros de origem incerta.

Nenhum arquivo de login, matrícula, responsável, professor ou Secretaria foi modificado.

## Testes executados e limites

- Suíte específica: 26 testes, incluindo variações de campos obrigatórios, capacidade, duplicidade, ofertas, isolamento de escola, anos disponíveis/futuros/encerrados, legados, histórico, professores e designações, múltiplas disciplinas, proteção de dados pessoais, atribuição por ID, grade, conflitos, atualização de vínculo encerrado, realocação e falhas de armazenamento. Com os três testes existentes, a suíte completa totaliza 29.
- Teste temporário com jsdom executou os HTMLs/controladores reais: criação e edição sem troca de ID, validação nativa, filtros e mensagem de ano vazio, consulta profissional sem dados pessoais, grade, lista efetiva de alunos, bloqueio de encerramento com vínculos, labels e persistência entre os dois modos. Nenhuma nova dependência permanente foi adicionada.
- Integração com o código real das outras branches, lido diretamente do Git e executado em memória: a Secretaria cadastrou um docente e duas designações; a Escola A recebeu somente sua designação de 20 h; criou turma, atribuiu o professor, montou grade e registrou aluno; o serviço real do professor reconheceu os mesmos IDs e conseguiu salvar aula, frequência e nota. A Secretaria impediu encerrar o vínculo com atribuição acadêmica ativa. A Escola B manteve seu vínculo separado. Nenhum merge foi realizado.
- O host de acesso ao navegador respondeu **The browser access host is unavailable**. Não foi possível confirmar visualmente os temas, responsividade, contraste renderizado, navegação real por teclado ou console do navegador. A validação DOM e os estilos semânticos não substituem esses testes manuais.
- O código oferece labels, fieldsets/legendas, regiões de status/erro, foco nos títulos dos formulários, tabelas com caption e cabeçalhos e regiões roláveis focáveis. Os estilos usam variáveis do tema, alvos de 45 px e uma coluna em telas pequenas.
- As branches continuam separadas por solicitação do usuário. Nesta branch, os formulários novos da Secretaria e as interfaces novas do professor não estão incorporados. Os dados compartilhados ficam disponíveis se criados no mesmo navegador/origem pela branch correspondente; uma integração definitiva de código depende de ação separada, sem merge automático.
- Fluxos de aluno/responsável/login e arquivos dos demais perfis são preservados por diff. Os testes existentes de servidor, CPF e maioridade, a verificação das 44 páginas, os testes do serviço e a integração descrita sustentam a preservação do que foi efetivamente testado; não foi afirmada uma navegação manual completa de todos os perfis.

Verificação final prevista nas instruções do projeto: `npm run format`, `npm run lint`, `npm test` e `npm run build`. Os resultados são informados na entrega. Ferramentas e scripts temporários de QA são removidos antes de concluir.

Prévia local: `http://localhost:4321/escola/turmas/` e `http://localhost:4321/escola/gestao-turmas/`.
