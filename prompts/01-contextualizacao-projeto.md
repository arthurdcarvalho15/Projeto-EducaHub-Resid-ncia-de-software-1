# Contextualização do projeto

[Índice e procedência](README.md) · [Histórico central](CHANGELOG.md)

## Instruções originais encontradas

Os trechos abaixo são literais de arquivos do repositório, consultados em 04/12/2026. Não são transcrições de conversas nem prova de execução de um prompt histórico.

Em [AGENTS.md](../AGENTS.md), instruções atuais:

> - Projeto local em HTML, CSS e JavaScript puro, sem framework ou compilador.
> - Preserve as 44 rotas, a identidade visual, os cinco perfis e as práticas de docs/acessibilidade.md.
> - O login e a matrícula são simulações; não apresentar a simulação como envio real.

Em [CLAUDE.md](../CLAUDE.md), referência legada:

> - React só nas ilhas complexas (formulários: `LoginForm`, `FormCadastroAluno`), com CSS Modules.

A referência legada não descreve a arquitetura executável atual. Não foi verificada a cronologia completa dessa transição. Este arquivo foi reconstruído nesta continuação porque o arquivo encontrado continha somente bytes nulos, sem texto recuperável.

<a id="edh-ctx-001--contexto-e-arquitetura-atual"></a>

## EDH-CTX-001 — Contexto e arquitetura atual

| Campo                    | Registro                                                                     |
| ------------------------ | ---------------------------------------------------------------------------- |
| Classificação            | Prompt reconstruído para fins de documentação                                |
| Versão documental        | 1.0.0                                                                        |
| Data de registro         | 04/12/2026                                                                   |
| Ferramenta desta redação | Codex                                                                        |
| Responsável humano       | Não registrado                                                               |
| Origem histórica         | Transcrição, ferramenta, autor e data de execução originais não registrados. |
| Revisão e aceite humanos | Pendente de validação                                                        |
| Commit do prompt         | Não registrado                                                               |

### Contexto e objetivo

O projeto consolidou páginas estáticas e conserva instruções legadas de outra arquitetura. Contextualizar uma tarefa sem reintroduzir o ambiente legado.

### Prompt completo

```text
Atue no EducaHub, protótipo local de gestão escolar da rede estadual de Sergipe. Antes de editar, leia AGENTS.md, README.md, package.json e a documentação relacionada à tarefa. Inspecione o estado do Git e preserve alterações existentes.

Use HTML, CSS e JavaScript puro, módulos ES e as pastas atuais. Preserve as 44 rotas, os cinco perfis (Aluno, Responsável, Professor, Escola e Secretaria), a identidade visual e as práticas de docs/acessibilidade.md. Login, matrícula e dados administrativos são simulações no navegador; não anuncie envio real, autenticação segura ou garantia de vaga.

Reaproveite componentes, estilos, serviços e fontes de dados. Não introduza framework, compilador, backend, provedor de IA ou coleção paralela sem requisito explícito. Use node tools/server.mjs na porta 4321 para a prévia. Antes de concluir, execute npm run format, npm run lint, npm test e npm run build. Não mantenha dependências instaladas, backups de migração nem cópias da saída no código-fonte. Informe mudanças, evidências e limitações.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Arquitetura e comandos coerentes com os arquivos executáveis; rotas e perfis preservados; simulações explícitas.

### Evidências e resultado observado

Fontes: [AGENTS.md](../AGENTS.md), [README.md](../README.md), [package.json](../package.json).

Os arquivos atuais descrevem páginas estáticas e ferramentas Node. Isso não comprova execução histórica deste prompt. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                 |
| ------ | ---------- | --------------------------------- | ------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Contextualizar uma tarefa sem reintroduzir o ambiente legado. |
