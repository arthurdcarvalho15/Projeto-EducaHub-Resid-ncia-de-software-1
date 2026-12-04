# Validação e revisão propostas

[Índice e procedência](README.md) · [Histórico central](CHANGELOG.md)

<a id="edh-rev-001--revisao-funcional-e-formularios"></a>

## EDH-REV-001 — Revisão funcional e formulários

| Campo                    | Registro                                        |
| ------------------------ | ----------------------------------------------- |
| Classificação            | Prompt criado nesta tarefa — revisão proposta   |
| Versão documental        | 1.0.0                                           |
| Data de registro         | 04/12/2026                                      |
| Ferramenta desta redação | Codex                                           |
| Responsável humano       | Não registrado                                  |
| Origem da proposta       | Revisão proposta nesta consolidação documental. |
| Revisão e aceite humanos | Pendente de validação                           |
| Commit do prompt         | Não registrado                                  |

### Contexto e objetivo

Proposta de revisão futura dos fluxos existentes, com dados fictícios e armazenamento isolado. Produzir achados reproduzíveis, distinguindo esperado de observado.

### Prompt completo

```text
Revise os fluxos indicados pelo desenvolvedor no EducaHub. Leia AGENTS.md e a documentação temática. Registre commit/base, alterações locais relevantes, ambiente e escopo. Sirva com node tools/server.mjs na porta 4321 e utilize dados fictícios em perfil de navegador isolado.

Para cada formulário, confira obrigatórios, limites, combinações incompatíveis, mensagens, foco e cancelamento. Teste caminho válido, falhas, edição e recarga. Verifique duplicidade por cliques repetidos e falha de armazenamento, sem limpar as chaves do navegador do usuário.

Na matrícula, confira CPF, oferta, revisão e comprovante recuperado, com status de pré-matrícula e dados mascarados. No professor, confira vínculos, calendário, frequência explícita, edição de aula e notas por contexto, incluindo zero, vazio e alterações não salvas. Na escola/Secretaria, confira unidade/ano, elegibilidade, carga e bloqueios de encerramento.

Para cada achado, informe gravidade, rota, pré-condição, passos, resultado esperado, observado e evidência. Diferencie falha reproduzida, hipótese e cenário não testado. Não altere o código durante uma revisão de leitura sem pedido de correção. Não registre aprovação humana ou execução de cenário que não ocorreu.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima propõe uma revisão; não comprova sua execução.

### Resultado esperado e critérios de aceite

Relatório com passos reproduzíveis, evidências e cenários pendentes; nenhum dado real; nenhuma alegação de envio real.

### Evidências e resultado observado

Fontes: [Cadastro](../docs/cadastro.md), [Professor](../docs/professor.md), [gestão escolar](../docs/escola-tasks-06-08.md), [Secretaria](../docs/secretaria-docentes.md).

Execução desta revisão proposta: não registrada. Não representa revisão já realizada. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                     | Justificativa                                                       |
| ------ | ---------- | ----------------------------- | ------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira proposta de revisão. | Produzir achados reproduzíveis, distinguindo esperado de observado. |

<a id="edh-rev-002--revisao-de-acessibilidade-e-interface"></a>

## EDH-REV-002 — Revisão de acessibilidade e interface

| Campo                    | Registro                                        |
| ------------------------ | ----------------------------------------------- |
| Classificação            | Prompt criado nesta tarefa — revisão proposta   |
| Versão documental        | 1.0.0                                           |
| Data de registro         | 04/12/2026                                      |
| Ferramenta desta redação | Codex                                           |
| Responsável humano       | Não registrado                                  |
| Origem da proposta       | Revisão proposta nesta consolidação documental. |
| Revisão e aceite humanos | Pendente de validação                           |
| Commit do prompt         | Não registrado                                  |

### Contexto e objetivo

Proposta de avaliação visual e assistiva, complementar à checagem estática. Registrar barreiras concretas e limites da cobertura.

### Prompt completo

```text
Revise as rotas acordadas com base em docs/acessibilidade.md. Registre navegador, dimensões, zoom, tema e recurso assistivo utilizado. Compare identidade visual e comportamento nos cinco perfis, priorizando fluxos modificados.

Percorra por teclado menus, formulários, diálogos e tabelas. Verifique ordem, foco visível, foco no erro, retorno após fechar diálogo, labels, legendas, títulos e anúncios de status. Teste tela pequena, fonte ampliada, espaçamento e zoom para encontrar sobreposição, corte ou perda de ações.

Meça contraste das combinações relevantes nos temas claro e escuro e registre valores e ferramenta. Confira se estados continuam compreensíveis sem depender apenas da cor. Avalie alvos de interação segundo os requisitos locais. Verifique leitura de conteúdo e ajuda, inclusive ausência de suporte à voz.

Relate cada barreira com rota, controle, passos, impacto e evidência. Separe medição, inspeção estática e teste assistivo real. Não declare conformidade WCAG integral nem avaliação de leitor de tela se não tiver executado os testes correspondentes. Entregue cobertura e pendências para revisão humana.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima propõe uma revisão; não comprova sua execução.

### Resultado esperado e critérios de aceite

Barreiras reproduzíveis; medições atribuídas ao ambiente testado; distinção entre testes reais e pendências; sem certificação presumida.

### Evidências e resultado observado

Fontes: [Práticas de acessibilidade](../docs/acessibilidade.md), [prompts de acessibilidade](05-acessibilidade.md).

Execução desta revisão proposta: não registrada. A documentação de requisitos não é um laudo de conformidade. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                     | Justificativa                                         |
| ------ | ---------- | ----------------------------- | ----------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira proposta de revisão. | Registrar barreiras concretas e limites da cobertura. |

<a id="edh-rev-003--regressao-e-conformidade-com-o-escopo"></a>

## EDH-REV-003 — Regressão e conformidade com o escopo

| Campo                    | Registro                                        |
| ------------------------ | ----------------------------------------------- |
| Classificação            | Prompt criado nesta tarefa — revisão proposta   |
| Versão documental        | 1.0.0                                           |
| Data de registro         | 04/12/2026                                      |
| Ferramenta desta redação | Codex                                           |
| Responsável humano       | Não registrado                                  |
| Origem da proposta       | Revisão proposta nesta consolidação documental. |
| Revisão e aceite humanos | Pendente de validação                           |
| Commit do prompt         | Não registrado                                  |

### Contexto e objetivo

Proposta de revisão para proteger rotas, perfis e alterações preexistentes. Conferir a entrega e produzir evidências verificáveis.

### Prompt completo

```text
Leia AGENTS.md e registre o estado inicial do Git. Identifique o escopo autorizado e preserve alterações preexistentes. Compare a entrega com a base sem descartar arquivos ou misturar mudanças de terceiros.

Confira as 44 rotas e seus recursos locais, os cinco perfis, navegação, identidade visual, módulos e dados compartilhados. Verifique que login e matrícula continuam explicitamente simulados. Investigue referências quebradas, duplicação de coleções e regressões nos consumidores de aulas, notas, turmas e designações.

Execute npm run format, npm run lint, npm test e npm run build, registrando código de saída, contagem real de testes e falhas. Confira que dependências temporárias não permanecem instaladas e que dist é somente saída gerada. Em tarefa documental, confira também identificadores, versões, links e coerência de procedência sem modificar a aplicação.

Revise o diff final e informe arquivos alterados, verificações realizadas, falhas reproduzidas e cobertura manual pendente. Não converta resultado de teste em aceite humano nem atribua um commit de implementação à autoria de um prompt. Não faça commit ou publicação sem autorização para essas ações.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima propõe uma revisão; não comprova sua execução.

### Resultado esperado e critérios de aceite

Comandos e resultados reais registrados; rotas e perfis conferidos no limite da cobertura; diff respeita o escopo; nenhuma autoria ou aprovação inventada.

### Evidências e resultado observado

Fontes: [AGENTS.md](../AGENTS.md), [package.json](../package.json), [índice documental](README.md), [testes](../tests/).

Execução desta revisão proposta: não registrada. As verificações da entrega documental, quando executadas, são registradas separadamente. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                     | Justificativa                                          |
| ------ | ---------- | ----------------------------- | ------------------------------------------------------ |
| 1.0.0  | 04/12/2026 | Primeira proposta de revisão. | Conferir a entrega e produzir evidências verificáveis. |
