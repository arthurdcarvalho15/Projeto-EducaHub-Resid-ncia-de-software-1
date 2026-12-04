# Secretaria — Servidores e Designações

O cadastro de servidores e as designações têm seções próprias no menu da Secretaria, separadas de Escolas. A organização foi atualizada na branch `tasks-designacao-secretaria`, preservando os cadastros, os vínculos e as 44 rotas HTML.

## Acesso às seções

- **Servidores**: `/secretaria/?aba=servidores`, com pesquisa, filtros, cadastro, consulta, edição e inativação. O endereço anterior `?aba=professores` continua compatível e passa a usar o nome atual.
- **Designações**: `/secretaria/?aba=designacoes`, com filtros, criação, consulta, edição e encerramento de vínculos escolares.
- **Escolas**: `/secretaria/escolas/`, dedicada à consulta e ao cadastro de unidades escolares.

Os dois itens aparecem em todas as páginas da Secretaria. Cada seção possui título, ajuda contextual e indicação própria de página ativa no menu, seguindo o padrão de Cursos. Os atalhos antigos `/secretaria/escolas/#professores-rede` e `/secretaria/escolas/#designacoes-rede` redirecionam para as respectivas seções.

Em **Servidores**, o campo obrigatório **Cargo** é uma lista de seleção com Professor, Coordenador pedagógico, Diretor escolar, Vice-diretor escolar, Secretário escolar, Auxiliar de secretaria, Auxiliar administrativo, Bibliotecário, Técnico de informática, Cuidador escolar, Intérprete de Libras, Merendeiro, Porteiro, Vigilante e Auxiliar de serviços gerais. O cargo aparece na tabela e pode ser usado como filtro. Disciplinas são solicitadas apenas para cargos docentes; os demais podem ser salvos sem disciplinas. Os cadastros anteriores sem cargo são apresentados como Professor. Cargos antigos fora da lista são preservados como opção no próprio cadastro durante a consulta ou edição.

O botão Designar, o filtro e a coluna de designação foram retirados de Servidores. Os vínculos continuam sendo gerenciados na seção independente **Designações**, que mantém a elegibilidade docente e os registros existentes. As escolas vêm da tabela HTML original e dos cadastros locais, com os mesmos IDs e diretorias regionais; não há uma segunda lista persistida. Cadastros e designações continuam nas mesmas chaves do navegador.

## Análise da base

- A base tem 44 páginas em HTML, CSS e JavaScript puro. A árvore de trabalho estava limpa ao iniciar.
- O cadastro funcional já existia em `assets/js/pages/secretaria/professores.js`, originalmente anexado à página `/secretaria/escolas/`. O mesmo controlador agora atende as duas seções independentes e é carregado por `assets/js/components/MenuDocentesSecretaria.js`.
- Professores são armazenados em `educahub:professores-escola:v1` (`CHAVES.professores`). A escola também tinha um formulário antigo de criação, cujo botão era ocultado por JavaScript. Esse formulário e seu manipulador foram removidos.
- As escolas demonstrativas estão na tabela HTML da Secretaria. Escolas cadastradas ficam em `educahub:secretaria:escolas`. As designações usam esses mesmos registros, sem outra lista independente.
- Municípios vêm desses registros e do cadastro pessoal; as diretorias são as já existentes em `services/prototipo.js`. O mapeamento municipal da página de escolas foi preservado.
- Disciplinas reutilizam a relação de `docs/lista_materias.md`, matérias locais (`educahub:materias:v1`) e habilitações anteriores. Não havia tipos de vínculo nem jornadas contratuais predefinidos; são oferecidos Efetivo e Temporário e uma carga positiva em horas semanais.
- Turmas, distribuição por disciplina e horários usam `educahub:gestao-turmas:v1`; aulas usam `educahub:aulas:v1`. A distribuição antiga ainda relaciona professores por nome. Esses registros não foram reescritos.
- A TASK 08 não está implementada: a escola tem uma tabela demonstrativa global, sem contexto persistente de unidade escolar e sem vínculos administrativos de designação. Não foi implementada integralmente nesta entrega.
- As TASKS 01–03 e 04–05 estão nas branches separadas `tasks1,2,3` e `tasks4,5`, respectivamente. Não foram incorporadas nesta branch baseada em `dev`. Seus arquivos e interfaces não foram modificados.
- Componentes reaproveitados: `.card`, `.btn`, `.tabela`, `.prototipo-form`, variáveis de tema, diretoria e validador matemático de CPF.

## TASK 09 — cadastro funcional

Acesse **Servidores** no menu ou `/secretaria/?aba=servidores`. **Cadastrar servidor** abre um formulário dividido em dados pessoais, cargo, dados profissionais e conferência documental.

Campos obrigatórios têm asterisco e validação nativa, complementada pelo serviço: CPF matemático, duplicidades de CPF sem pontuação e matrícula sem distinção de caixa/espaços, e-mail, telefone, CEP, nascimento sem data futura, ingresso válido, disciplina habilitada e carga positiva. CPF, telefone e CEP recebem máscaras durante a digitação. CPF fictício válido para testes: `529.982.247-25`; e-mail demonstrativo: `docente@example.test`.

O contrato temporário exige término válido, que também limita a vigência das designações. Essa é uma regra demonstrativa do formulário. A matrícula pode ficar vazia; nesse caso a situação funcional é salva como **Cadastro pendente**. Nenhum cadastro cria designação, aula, horário, nota, usuário ou credencial.

Os 17 indicadores documentais admitem Pendente, Apresentado ou Conferido; somente a documentação militar, condicional, admite Não se aplica. A documentação torna-se regular quando todos os itens aplicáveis estão conferidos. Documentos apresentados ainda aguardam conferência. Cadastros com pendências podem ser salvos, mas não designados. Situação funcional e documentação são independentes.

Não há upload, seleção de fotografias, arquivos pessoais, imagens, exames ou dados bancários. Armazenam-se apenas os indicadores e dados fictícios digitados. A fotografia demonstrativa é representada pelo indicador 3x4. As referências fornecidas na task permanecem acessíveis no formulário; na consulta realizada, ambas redirecionaram à página inicial da Seduc, portanto não se afirma que a relação tenha sido reconfirmada nessas publicações:

- [Convocação de professores temporários](https://seduc.se.gov.br/seduc-publica-segunda-convocacao-para-contratacao-de-professor-temporario/).
- [Prazo para entrega de documentos](https://seduc.se.gov.br/seduc-prorroga-prazo-para-entrega-de-documentos-dos-convocados-para-professores-merendeiros-e-executores-de-servicos-basicos/).

A relação é demonstrativa de convocação e contratação, especialmente de temporários; não é uma relação universal de exigências legais.

Listagens permitem pesquisa por nome/matrícula e filtros por disciplina, município, diretoria, situação funcional e designação. Visualizar abre dados sem edição; editar preserva o ID e campos antigos. Inativar requer confirmação e não exclui registros. Designações não encerradas com vigência atual ou futura impedem inativação, retirada de habilitação, pendência documental e mudanças contratuais incompatíveis.

Cadastros anteriores sem os novos indicadores continuam regulares, sem invalidação automática. Ao editar, o formulário explica o preenchimento dos novos dados. IDs existentes permanecem intactos; registros sem ID recebem UUID persistido, reutilizando o mapa `educahub:professor:identificadores:v1` caso já exista de testes das TASKS 04–05. Propriedades legadas não são removidas.

Há uma proteção pontual: se o nome antigo estiver em turmas, horários ou aulas por texto, sua mudança é impedida com explicação. Migrar esses relacionamentos exigiria modificar a organização acadêmica fora do escopo; demais dados continuam editáveis. Não foi realizada essa migração.

## TASK 10 — designações

Acesse **Designações** no menu ou `/secretaria/?aba=designacoes` e use **Nova designação**. Somente servidores com cargo docente, ativos, documentados e com matrícula são apresentados para novos vínculos.

Ao abrir a seção, são disponibilizados os professores fictícios Carlos Menezes (Matemática e Física), Ana Paula Santos (Língua Portuguesa e História) e Juliana Ribeiro (Ciências e Biologia). Seus cadastros demonstrativos incluem matrícula, cargo Professor, documentação simulada regular e carga de 40 horas semanais. Os nomes são identificados como “exemplo fictício” no seletor e nas listagens. As designações só são criadas após preencher o formulário e confirmar.

Os exemplos são acrescentados ao cadastro local de Servidores sem substituir registros com o mesmo ID, CPF ou matrícula. A recarga não duplica nem reinicializa os exemplos editados ou inativados; os demais cadastros e vínculos são preservados. O ID de Carlos é o mesmo do contexto demonstrativo do professor.

A seleção carrega habilitações, formação, vínculo e carga contratada. O formulário mostra horas contratadas, pico distribuído no período e disponibilidade. Diretoria e município filtram a tabela existente de escolas; escolhas incompatíveis são limpas. A vigência deve estar no ano letivo selecionado. Revise os dados e confirme antes de salvar.

A disponibilidade usa o pico de compromissos simultâneos nas datas de início dos intervalos sobrepostos, com limites inclusivos. Dessa forma, duas designações consecutivas de 30 h não são somadas como 60 h; durante cada intervalo, a jornada continua validada. Anos diferentes e períodos sem sobreposição não comprometem a disponibilidade. Na edição, o próprio vínculo é excluído temporariamente do cálculo.

Um professor pode ter várias designações com o mesmo ID funcional. A duplicidade considera professor, escola, disciplina, ano e período sobreposto. As disciplinas são referenciadas por sua chave textual canônica existente, pois o catálogo anterior não tem IDs próprios; professor e escola usam IDs permanentes.

As listagens oferecem consulta, edição e encerramento, com filtros por professor/matrícula, escola, município, disciplina, diretoria, ano e situação. Programada e Vigência finalizada são situações calculadas pelas datas; Encerrada é explícita e preserva histórico. Encerramento requer data válida sem futuro e confirmação. Não há exclusão definitiva nem reabertura de vínculo encerrado.

A carga de uma designação encerrada continua comprometida no seu período histórico, mas é liberada nas datas posteriores ao encerramento. Ela deixa de aparecer como vínculo atual. Aulas, chamadas, notas e horários não são apagados ou criados.

O serviço detecta referências acadêmicas por ID de professor/designação e pelos nomes legados, na escola/ano aplicáveis. Se o registro antigo não informa escola, a proteção é conservadora. Encerramento, alteração de contexto e redução de carga são impedidos enquanto existirem dependências ativas. Tratamento e edição acadêmica não fazem parte desta implementação.

## Armazenamento e integração

- `educahub:professores-escola:v1`: fonte funcional principal existente; novos campos pessoais/profissionais, `documentos`, `situacaoFuncional`, `origem` e data de atualização, mantendo os campos legados `disciplina`, `disciplinas`, `contato`, `cargaHoraria` e `id`.
- `educahub:designacoes:v1`: nova coleção, necessária porque não havia vínculos de designação. Cada registro contém `id`, `professorId`, `escolaId`, `disciplinaId`, `ano`, `cargaHoraria`, `inicio`, `fim`, `situacao` e `observacoes`. Não duplica os cadastros completos.
- Escolas demonstrativas recebem IDs fixos no HTML; escolas locais recebem UUID adicionado ao próprio cadastro. Não há coleção paralela de escolas.
- Situação de designação e situação documental são derivadas de vínculos e indicadores, evitando estados duplicados inconsistentes.
- `professoresDaEscola(escolaId, data)` prepara a TASK 08: retorna somente designações vigentes daquela unidade e apenas nome, matrícula, disciplina, horas, situação e IDs de relacionamento. Testes comprovam isolamento entre escolas e ausência de dados pessoais/documentais nessa projeção.
- Como a TASK 08 não existe, os novos professores da Secretaria não são adicionados à lista global antiga nem ao seletor global de distribuição da escola. Isso evita disponibilizar um novo professor para todas as escolas. As demonstrações e vínculos anteriores foram mantidos. A integração futura deverá obter o ID da unidade escolar ativa e consumir a projeção, relacionando a distribuição por ID e respeitando a vigência. Não foi criado um seletor de unidade nem redesenhada a escola.
- Os módulos disparam/ouvem o evento existente `educahub:dados-atualizados` e atualização entre abas pelo evento `storage`. A leitura e escrita do serviço tratam dados inválidos e falha de quota sem zerar coleções ou anunciar sucesso.

As restrições são uma simulação de interface no navegador, sem autenticação ou controle de acesso real. O login geral não foi alterado.

## Arquivos e funções

Criados:

- `assets/js/services/docentes-secretaria.js`: `criarServicoDocentes`, `salvarProfessor`, `inativar`, `salvarDesignacao`, `encerrar`, `disponibilidade`, verificação de dependências e projeção para escolas; helpers documentais/funcionais e catálogo de referência.
- `assets/css/pages/secretaria/docentes.css`: estilos restritos a `.secretaria-docentes`, sem mudanças globais.
- `tests/secretaria-docentes.test.js`: testes de regras, persistência, integração e escopo.
- `docs/secretaria-docentes.md`: este relatório.

Modificados:

- `assets/js/pages/secretaria/professores.js`: gerenciamento completo, reutilizando a funcionalidade original no mesmo endereço.
- `assets/js/pages/secretaria/escolas.js`: identificação estável de escolas, migração aditiva de IDs, notificação de atualização e proteção contra salvar sobre cadastros ilegíveis.
- `secretaria/escolas/index.html`: IDs das escolas demonstrativas e inclusão do CSS restrito.
- `escola/turmas/index.html` e `assets/js/pages/escola/turmas.js`: retirada definitiva do formulário de cadastro direto; preservação da tabela existente e proteção contra divulgação global de novos cadastros.
- `assets/js/pages/escola/gestao-turmas.js`: somente a mesma proteção para não oferecer novos cadastros indiscriminadamente no seletor global; algoritmos de distribuição e horários intactos.

## Validação da separação das seções

No Chrome headless, a navegação foi verificada nas seis páginas da Secretaria e em Cursos, sem duplicação de itens no menu. O teste cobriu cadastro fictício de professor pela interface, abertura de Designações com o docente selecionado, escolas demonstrativas e locais com filtro por diretoria, salvamento, consulta, edição, recarga e redirecionamento dos atalhos antigos. Nenhuma exceção JavaScript foi registrada. A tela de Designações foi inspecionada em desktop e em largura móvel. Os dados usados na verificação ficaram em um perfil temporário isolado.

## Histórico de validação e limites

- Os 22 testes específicos, com variações de dados, cobrem obrigatórios, CPF, duplicidades, documentação pendente/regular/condicional, contrato temporário, edição e IDs, legados, matrícula pendente, inativação, elegibilidade, múltiplas escolas, duplicidade de vínculos, cargas negativas/zero/excedidas, pico temporal, anos distintos, edição sem dupla contagem, encerramento, liberação posterior de carga, dependências acadêmicas e preservação de histórico. A suíte completa inclui mais três testes existentes de servidor, CPF e maioridade, totalizando 25.
- Teste temporário com jsdom executou o HTML real e os controladores reais: cadastro com pendência, atualização documental, ID preservado, máscaras, filtros, seleção e limpeza de escola por município/DRE, carga disponível, criação/edição/encerramento de designação, bloqueio e posterior inativação, consulta sem edição e labels associados a todos os campos. Sem criação de turmas/aulas ou uploads. A ferramenta foi usada somente para QA e removida, sem nova dependência do projeto.
- Formulários usam labels, fieldsets, legendas, foco programático, botões nativos e regiões de status/erro. Tabelas têm caption, cabeçalhos semânticos e região rolável com foco. CSS usa cores do tema existente, alvos de 45 px e layout de uma coluna em telas pequenas.
- O host de acesso ao navegador estava indisponível; não foram confirmados visualmente tema claro/escuro, responsividade, contraste renderizado, teclado e console em navegador real. Validação DOM não substitui esses testes manuais.
- Regressão dos demais perfis: preservação dos arquivos fora do escopo por diff, teste do servidor, validação de CPF e maioridade, checagem das 44 páginas e suas referências. Isso sustenta a preservação do código e dos dados testados, sem afirmar uma verificação manual completa de cada fluxo.
- A integração visual com a TASK 08 fica pendente porque ela não existe nesta base. As tasks de outras branches precisam de integração separada, sem merge automático nesta entrega.

Comandos obrigatórios executados ao finalizar: `npm run format`, `npm run lint`, `npm test` e `npm run build`. Resultados finais e endereço de prévia são informados na entrega.
