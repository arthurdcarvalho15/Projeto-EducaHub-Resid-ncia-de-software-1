# Repositório de prompts do EducaHub

## Objetivo e escopo

Organizar e versionar os prompts de apoio ao desenvolvimento do EducaHub, atendendo ao item **1.4 — Versão final do repositório de prompts com rastreabilidade de alterações**, informado no pedido desta documentação. A aceitação acadêmica pela equipe ou pelo GrowUp permanece **Pendente de validação**.

Esta primeira versão documental foi registrada em **04/12/2026**, tomando como referência a branch `dev`, no commit `f36bba0`. Essa é a data do registro atual, não a data de criação ou execução dos prompts históricos. Não foram realizados commit ou push para produzir esta pasta.

## Contexto e ferramentas

O EducaHub é um protótipo de gestão escolar para a rede estadual de Sergipe, com os perfis Aluno, Responsável, Professor, Escola e Secretaria. O pedido informa o uso de **ChatGPT e Codex** como apoio ao levantamento de requisitos, implementação, interfaces, correções e documentação. A atribuição de cada solicitação histórica a uma ferramenta, pessoa, modelo ou sessão não está registrada nas fontes consultadas. A redação desta pasta foi assistida pelo Codex; a revisão humana ainda está pendente.

O código analisado utiliza **HTML, CSS e JavaScript puro**, módulos ES, dados demonstrativos e armazenamento no navegador. [README do projeto](../README.md), [package.json](../package.json) e [AGENTS.md](../AGENTS.md) sustentam essa descrição. Node.js executa as ferramentas locais; não há framework ou compilador na versão atual.

O [CLAUDE.md](../CLAUDE.md) conserva orientações legadas sobre Astro, React, CSS Modules e ilhas interativas. O README registra a conversão para tecnologias nativas. Essas orientações não descrevem a execução atual; a configuração executável anterior e a cronologia completa da transição não foram verificadas. A documentação distingue esse legado sem modificar os arquivos existentes.

**A IA é uma ferramenta externa de apoio aos desenvolvedores. Não está integrada diretamente à aplicação.** A inspeção dos módulos não identificou chamadas a provedores de IA. A leitura em voz alta usa recursos do navegador e não deve ser apresentada como integração de IA. Os prompts de revisão desta pasta são instrumentos para uso e avaliação dos desenvolvedores, não agentes autônomos executados pelo EducaHub.

Git e GitHub são os mecanismos de versionamento e publicação do projeto. Não se deve confundir a data de um commit de implementação com a data de um prompt ou com uma aprovação humana.

## Organização

| Arquivo                                                          | Conteúdo                                                                |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [README.md](README.md)                                           | Escopo, procedência, ferramentas e processo de manutenção.              |
| [CHANGELOG.md](CHANGELOG.md)                                     | Registro central das versões e justificativas das alterações.           |
| [01-contextualizacao-projeto.md](01-contextualizacao-projeto.md) | Contexto geral, arquitetura atual e instruções originais de referência. |
| [02-fluxo-matricula.md](02-fluxo-matricula.md)                   | CPF, identificação simulada, série/escola e comprovante anonimizado.    |
| [03-gestao-academica.md](03-gestao-academica.md)                 | Nova aula, frequência, calendário e lançamento de notas por turma.      |
| [04-gestao-escolar.md](04-gestao-escolar.md)                     | Turmas, ano letivo, encerramento, Servidores e Designações.             |
| [05-acessibilidade.md](05-acessibilidade.md)                     | Contraste, temas, tipografia, teclado, voz e responsividade.            |
| [06-validacao-e-revisao.md](06-validacao-e-revisao.md)           | Prompts novos de revisão funcional, acessibilidade e regressão.         |
| [TEMPLATE.md](TEMPLATE.md)                                       | Modelo para registrar novos prompts e sua rastreabilidade.              |

## Procedência e integridade

Foram examinados os arquivos Markdown existentes, os nomes dos arquivos, os módulos dos fluxos, os testes relacionados e o histórico Git disponível. Não foram localizadas transcrições originais de prompts de tarefas no material pesquisado. Ausência nessa pesquisa não comprova inexistência em conversas ou ferramentas externas.

As classificações são:

- **Instrução original encontrada:** trechos literais de `AGENTS.md` e `CLAUDE.md`, preservados e referenciados no arquivo 01. São instruções do repositório, não prova de um prompt de implementação executado.
- **Prompt reconstruído para fins de documentação:** dez prompts, `EDH-CTX-001`, `EDH-MAT-001` a `003`, `EDH-ACA-001` a `002`, `EDH-ESC-001` a `002` e `EDH-ACE-001` a `002`. Consolidam requisitos e comportamentos observáveis. Não são transcrições literais de solicitações anteriores.
- **Prompt criado nesta tarefa — revisão proposta:** três prompts, `EDH-REV-001` a `003`. Foram redigidos para uso futuro dos desenvolvedores; sua execução e aprovação humana não estão registradas.

Não se atribuem autores, datas de execução, versões anteriores ou resultados de testes aos prompts reconstruídos. Os resultados descritos nos arquivos são evidências documentais ou estáticas do código existente; não provam que um prompt específico tenha produzido uma implementação.

<a id="mapa-de-evidencias"></a>

### Mapa de evidências

| Grupo          | Fontes atuais                                                                                                                                              | Commits de implementação consultados       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Contexto       | [README](../README.md), [AGENTS](../AGENTS.md), [CLAUDE](../CLAUDE.md), [package.json](../package.json)                                                    | `e1b3bad`                                  |
| Matrícula      | [Cadastro](../docs/cadastro.md), [login do aluno](../assets/js/pages/login-aluno.js), [solicitações](../assets/js/services/solicitacoes.js)                | `3eea010`                                  |
| Acadêmico      | [Professor](../docs/professor.md), [serviço do professor](../assets/js/services/professor.js), [calendário](../assets/js/services/calendario-professor.js) | `2c45df6`, `ccfa10a`                       |
| Escolar        | [Gestão escolar](../docs/escola-tasks-06-08.md), [Secretaria](../docs/secretaria-docentes.md), [gestão da escola](../assets/js/services/gestao-escola.js)  | `c493d0b`, `2b90976`, `585bf17`, `0db1bc4` |
| Acessibilidade | [Práticas](../docs/acessibilidade.md), [preferências](../assets/js/scripts/preferencias.js), [voz](../assets/js/scripts/voz.js)                            | `e1b3bad`                                  |

Os hashes acima existem no histórico consultado e permitem inspecionar alterações de implementação. **Não são commits dos prompts desta pasta.** Alguns relatórios antigos descrevem branches ainda separadas ou verificações limitadas à época; quando divergirem da versão atual, consulte também o código e o histórico mais recente.

## Como adicionar um prompt

1. Copie [TEMPLATE.md](TEMPLATE.md) para um arquivo temático ou acrescente um registro no grupo correspondente.
2. Atribua um identificador único `EDH-<GRUPO>-NNN`: `CTX`, `MAT`, `ACA`, `ESC`, `ACE` ou `REV`. Não reutilize identificadores removidos.
3. Declare a classificação e a origem. Para originais, preserve o texto literal e registre o local de origem permitido; retire segredos e dados pessoais, indicando qualquer supressão. Para reconstruções, use expressamente a classificação desta pasta.
4. Preencha data de registro, versão, responsável, contexto, objetivo, prompt completo, regras, restrições, resultados e critérios. Use **Não registrado**, **Não verificado** ou **Pendente de validação** quando necessário.
5. Registre o mesmo identificador e versão no [CHANGELOG](CHANGELOG.md) e acrescente links ao índice quando houver novos arquivos.
6. Submeta o conteúdo à revisão humana e obtenha autorização antes de registrar commit ou publicar.

## Atualização, revisão e versionamento

Os identificadores permanecem estáveis. Use `1.0.0` para a primeira versão documentada, `1.1.0` para novos requisitos ou melhorias, `1.1.1` para ajustes pequenos e `2.0.0` para reformulação significativa. Esses exemplos são regras de versionamento, não versões históricas já executadas.

Antes de atualizar, compare o prompt com os requisitos, código e testes da versão-alvo. Preserve a distinção entre resultado esperado e observado. Atualize o histórico local do registro e o CHANGELOG, explicando o motivo e as fontes. Alterações relevantes devem passar por revisão de outro integrante da equipe, com identificação e decisão registradas somente quando efetivamente realizadas.

O revisor humano deve conferir regras de negócio, simulações, acessibilidade, privacidade, efeitos sobre os cinco perfis e adequação acadêmica. Testes automatizados não substituem a avaliação humana nem constituem aprovação da equipe. Não declare conformidade WCAG integral apenas porque existe um requisito ou uma preferência de tema.

Após autorização, registre somente os arquivos pretendidos, por exemplo `git add -- prompts/`, revise com `git diff --cached -- prompts/` e use uma mensagem descritiva, como `docs(prompts): documenta EDH-MAT-001 v1.0.0`. Registre o hash real posteriormente, quando houver commit; não utilize um hash fictício ou o commit da aplicação como se fosse do prompt. `git log -- prompts/` e `git show <hash> -- prompts/` permitem acompanhar a evolução. O envio ao GitHub depende de autorização específica.

Nesta tarefa documental, as alterações de conteúdo ficam restritas a `prompts/`. A validação confere estrutura, identificadores, conteúdo, links relativos e preservação dos demais arquivos. Os comandos obrigatórios de `AGENTS.md` também são executados: a formatação fica limitada a esta pasta, dependências de desenvolvimento eventualmente instaladas são removidas ao final e `dist/` é regenerada pelo build, sem edição manual nem inclusão no código-fonte.

## Validação desta entrega documental — 04/12/2026

- Estrutura: nove arquivos Markdown, com 13 identificadores únicos (dez reconstruções e três revisões propostas), além do modelo reutilizável e dos registros centrais.
- Integridade: arquivo 01 reconstruído após constatação de conteúdo inteiramente nulo; conferência de ausência de bytes nulos, destinos dos links relativos, âncoras e presença de cada identificador no CHANGELOG.
- `npm run format`: aplicado aos arquivos de `prompts/`, mediante exclusão temporária dos demais caminhos; a exclusão é removida após o comando.
- `npm run lint`: aprovado, com 44 páginas verificadas, sintaxe JavaScript válida e referências locais existentes.
- `npm test`: 159 testes aprovados, nenhuma falha, cancelamento ou teste ignorado.
- `npm run build`: aprovado; saída estática regenerada em `dist/`.

No PowerShell deste ambiente, os comandos foram chamados por `npm.cmd`, pois a política de execução bloqueia o script `npm.ps1`. A instalação temporária do formatador usa o lockfile e é removida ao final. Os commits citados no mapa de evidências foram encontrados no histórico local.

Essas verificações dizem respeito à entrega atual e não comprovam a execução dos prompts reconstruídos ou das revisões propostas. Não foram realizados novos testes manuais de navegador, contraste ou tecnologias assistivas nesta tarefa documental. As alterações preexistentes da aplicação foram preservadas; não houve commit ou publicação desta pasta.

## Informações a confirmar pela equipe

- Transcrições originais, datas e ferramentas utilizadas em cada solicitação histórica.
- Responsáveis humanos pelos prompts e pelos aceites funcionais e acadêmicos.
- Versão da aplicação e janela de desenvolvimento a que cada solicitação original se refere.
- Eventuais requisitos ou decisões do período Astro/React ausentes no histórico local.
- Resultados de avaliações manuais, de tecnologias assistivas e de contraste que não estejam comprovados.
- Aceite desta consolidação e do item 1.4 pelo responsável pela entrega.
