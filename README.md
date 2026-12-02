# EducaHub

Sistema demonstrativo de gestão escolar da rede de ensino de Sergipe, convertido integralmente para **HTML, CSS e JavaScript puro**. As 44 páginas preservam os cinco perfis, as imagens, as fontes locais, a navegação e a identidade visual.

**[Acessar o site no GitHub Pages](https://arthurdcarvalho15.github.io/Projeto-EducaHub-Resid-ncia-de-software-1/)** · [Gestão de turmas](https://arthurdcarvalho15.github.io/Projeto-EducaHub-Resid-ncia-de-software-1/escola/gestao-turmas/)

## Executar

Requer Node.js 22 ou mais recente. Não precisa instalar dependências para executar ou gerar a versão de publicação.

Dê dois cliques em **iniciar.bat** no Windows, ou execute na pasta deste arquivo:

```sh
node tools/server.mjs
```

Abra **http://localhost:4321**. Encerre com Ctrl+C. No Linux/macOS: bash iniciar.sh. Também é possível usar npm run dev. No PowerShell com scripts bloqueados, use npm.cmd run dev. Use um servidor HTTP; os módulos JavaScript não funcionam abrindo o HTML pelo protocolo file://.

## Estrutura

- index.html: página pública.
- entrar/, cadastrar/, recuperar-senha/: acesso e pré-matrícula.
- aluno/, responsavel/, professor/, escola/, secretaria/: telas dos cinco perfis.
- assets/css/: estilos compartilhados e estilos por página.
- assets/js/: módulos ES nativos organizados em components/, pages/, services/, scripts/ e utils/.
- assets/images/ e assets/fonts/: imagens e fontes originais locais.
- tools/: servidor HTTP, verificação de arquivos e cópia para publicação.
- tests/: testes de validação, pré-matrícula, turmas, horários, docentes, aulas, notas, integração entre perfis e servidor HTTP.
- docs/: documentação dos fluxos e das práticas de acessibilidade.

Cada rota contém um index.html editável. Os atributos data-scope-* limitam o CSS dos componentes originais; mantenha a correspondência entre esses atributos e os seletores ao editar estilos. Os dados vêm de HTMLs, módulos demonstrativos em assets/js/services/ e armazenamento local, conforme o fluxo.

## Funcionalidades

| Perfil      | Recursos                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| Aluno       | Cadastro, consulta e pré-matrícula em etapas, com comprovante local.                                                     |
| Responsável | Informações demonstrativas dos filhos, boletim, calendário e comunicados.                                                |
| Professor   | Turmas e disciplinas vinculadas, calendário, registro de aulas e frequência, notas e diário.                             |
| Escola      | Gestão de turmas por unidade e ano letivo, professores por disciplina, horários, alunos e consulta de registros de aula. |
| Secretaria  | Cadastro de escolas, cadastro funcional de professores, designações por escola e disciplina e planejamento da rede.      |

O fluxo local de planejamento escolar, incluindo diretorias, ofertas, professores, turmas, horários e registro integrado de aula e chamada, está descrito em [Planejamento do protótipo](docs/planejamento-prototipo.md).

Login demonstrativo com máscara e validação real de CPF, senha com pelo menos 4 caracteres e sessão no navegador. Matrícula em etapas, responsável obrigatório para menores de 18 anos, nomes sociais condicionais, validação por campo, lista local de países, consulta de cidades no IBGE e de CEP na BrasilAPI. Se a consulta falhar, os endereços podem ser preenchidos manualmente.

Preservados: tema, tamanho de fonte, espaçamento, ajuda com leitura de voz, notificações, filtros, abas por filho, chamada, lançamento de notas, diário e gestão de turmas. Como no original, várias operações são simulações locais.

**Não existe autenticação real, banco de dados ou envio de matrícula.** O protocolo gerado é demonstrativo. Não use dados pessoais reais para apresentar o protótipo. Consultas de CEP/cidade precisam de internet; a leitura por voz depende do navegador.

Os registros locais usam o armazenamento do navegador e não são sincronizados entre dispositivos. O site local e o GitHub Pages têm armazenamentos separados. As práticas de desenvolvimento de interface estão em [Acessibilidade](docs/acessibilidade.md).

## Gestão de turmas e horários

No perfil **Escola**, acesse **Gestão de turmas** (`/escola/gestao-turmas/`). Essa área reúne o fluxo que antes aparecia também em **Turmas e professores**. A rota antiga `/escola/turmas/` redireciona para a gestão.

- **Professores e disciplinas:** consulta os docentes designados pela Secretaria e permite visualizar as atribuições de cada turma. Novas atribuições exigem uma designação vigente e compatível com a unidade e o ano.
- **Criar horário:** abre o formulário para adicionar aulas manualmente, com dia, início, fim e disciplina atribuída. O sistema verifica conflitos de turma, professor e sala.
- **Visualizar horário:** mostra a grade semanal da turma, com segunda a sexta nas colunas, horários nas linhas e disciplina e professor em cada aula.
- **Visualizar horários de todas as turmas:** reúne as grades da unidade, independentemente dos filtros da listagem.
- **Mais ações:** agrupa consulta de detalhes, edição, encerramento e inativação da turma, conforme as regras do período e dos vínculos existentes.

As oito turmas demonstrativas incluem **25 aulas semanais por turma**, oito professores fictícios e salas identificadas. São cinco aulas diárias de 50 minutos, com intervalo de 20 minutos após a terceira aula: de **07:00 a 11:30** pela manhã e de **13:00 a 17:30** à tarde. A distribuição evita choques entre os professores de exemplo.

Esses exemplos não criam cadastros funcionais ou designações na Secretaria. Turmas demonstrativas antigas ainda vazias recebem o complemento uma única vez; turmas personalizadas, atribuições, horários e histórico já preenchidos são preservados.

## Verificação e publicação

- npm run check ou npm run lint: sintaxe JS, rotas, imagens, estilos e imports locais.
- npm test: regras de validação e integração dos fluxos dos perfis.
- npm run build: copia somente o site público para dist/.
- npm run preview: serve dist/ depois do build.
- npm ci e npm run format: instalação do Prettier e formatação.
- npm run format:check: confere a formatação sem alterar arquivos.

Antes de concluir uma alteração, execute formatação, lint, testes e build. O workflow [CI](.github/workflows/ci.yml) verifica formatação, lint, testes e build em envios e pull requests para `main` e `dev`. O workflow [Publicar no GitHub Pages](.github/workflows/pages.yml) faz o build e a publicação quando a `main` recebe um envio; também permite execução manual pelo GitHub Actions.

Nas configurações do repositório, mantenha **Settings → Pages → Build and deployment → GitHub Actions**. O build de publicação ajusta os caminhos para o endereço do repositório por meio de `PAGES_BASE_PATH` e `PAGES_ORIGIN`. Para outras hospedagens estáticas, publique apenas o conteúdo de dist/, com suporte a index.html em diretórios. A rota antiga /login/ redireciona para /entrar/.

As pastas node_modules/ e dist/ não são necessárias para iniciar o site. Para formatar, instale o Prettier com npm ci. Não mantenha dependências instaladas, backups ou cópias do build no código-fonte. Para publicar ou usar npm run preview, gere dist/ com npm run build; não edite os arquivos gerados manualmente.

## Documentação dos fluxos

- [Cadastro e pré-matrícula](docs/cadastro.md)
- [Área do professor](docs/professor.md)
- [Gestão da escola, turmas e horários](docs/escola-tasks-06-08.md)
- [Cadastro e designação de professores na Secretaria](docs/secretaria-docentes.md)
- [Planejamento do protótipo](docs/planejamento-prototipo.md)
- [Integração entre os perfis](docs/integracao-dev.md)
