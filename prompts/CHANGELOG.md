# Histórico de alterações dos prompts

## Convenções

As versões pertencem aos registros documentais dos prompts, independentemente da versão da aplicação. A data é a do registro ou da alteração documentada. A primeira documentação não permite deduzir versões, autores ou execuções anteriores.

| Exemplo de versão | Aplicação do padrão                                                           |
| ----------------- | ----------------------------------------------------------------------------- |
| `1.0.0`           | Primeira versão documentada.                                                  |
| `1.1.0`           | Inclusão de requisitos ou melhorias compatíveis.                              |
| `1.1.1`           | Pequenas correções de texto ou ajustes.                                       |
| `2.0.0`           | Reformulação significativa do contexto, objetivo ou comportamento solicitado. |

As três versões posteriores a `1.0.0` acima são apenas exemplos da convenção, sem registros históricos correspondentes nesta entrega.

## Registros efetivamente criados

| Versão | Data       | Prompt                                                                                      | Alteração                                                                            | Justificativa                                                         | Responsável                                                                |
| ------ | ---------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1.0.0  | 2026-12-04 | [EDH-CTX-001](01-contextualizacao-projeto.md)                                               | Primeira documentação reconstruída do contexto; referências às instruções originais. | Distinguir arquitetura atual de orientações legadas.                  | Codex, redação assistida; responsável e aprovação humanos não registrados. |
| 1.0.0  | 2026-12-04 | [EDH-MAT-001](02-fluxo-matricula.md#edh-mat-001--cpf-e-identificacao-simulada)              | Reconstrução do prompt de identificação por CPF.                                     | Registrar entrada progressiva sem alegar autenticação real.           | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-MAT-002](02-fluxo-matricula.md#edh-mat-002--selecao-da-serie-e-da-escola)              | Reconstrução do prompt da seleção escolar.                                           | Relacionar série, ano, município, escola e turno.                     | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-MAT-003](02-fluxo-matricula.md#edh-mat-003--comprovante-demonstrativo)                 | Reconstrução do prompt do comprovante.                                               | Documentar anonimização e distinção entre solicitação e confirmação.  | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-ACA-001](03-gestao-academica.md#edh-aca-001--nova-aula-e-frequencia)                   | Reconstrução do prompt de aula e chamada integradas.                                 | Preservar data, vínculos e frequência explícita.                      | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-ACA-002](03-gestao-academica.md#edh-aca-002--notas-por-turma-e-unidade)                | Reconstrução do prompt de notas.                                                     | Registrar seleção de turma e persistência por contexto.               | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-ESC-001](04-gestao-escolar.md#edh-esc-001--turmas-ano-letivo-e-encerramento)           | Reconstrução do prompt de gestão de turmas.                                          | Incluir ano letivo e verificação de encerramento existente.           | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-ESC-002](04-gestao-escolar.md#edh-esc-002--servidores-designacoes-e-responsabilidades) | Reconstrução do prompt de responsabilidades administrativas.                         | Distinguir cadastro na Secretaria e distribuição acadêmica na escola. | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-ACE-001](05-acessibilidade.md#edh-ace-001--contraste-temas-e-legibilidade)             | Reconstrução do prompt de legibilidade.                                              | Separar requisitos de contraste de conformidade comprovada.           | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-ACE-002](05-acessibilidade.md#edh-ace-002--teclado-voz-e-responsividade)               | Reconstrução do prompt de interação acessível.                                       | Registrar teclado, voz opcional e informação não dependente de cor.   | Codex, redação assistida; revisão humana pendente.                         |
| 1.0.0  | 2026-12-04 | [EDH-REV-001](06-validacao-e-revisao.md#edh-rev-001--revisao-funcional-e-formularios)       | Criação de prompt de revisão funcional.                                              | Apoiar revisão conduzida pelos desenvolvedores.                       | Codex, redação assistida; aplicação e revisão humana pendentes.            |
| 1.0.0  | 2026-12-04 | [EDH-REV-002](06-validacao-e-revisao.md#edh-rev-002--revisao-de-acessibilidade-e-interface) | Criação de prompt de revisão de interface.                                           | Solicitar evidências e explicitar verificações manuais pendentes.     | Codex, redação assistida; aplicação e revisão humana pendentes.            |
| 1.0.0  | 2026-12-04 | [EDH-REV-003](06-validacao-e-revisao.md#edh-rev-003--regressao-e-conformidade-com-o-escopo) | Criação de prompt de revisão de regressões.                                          | Proteger rotas, perfis, regras e integridade do Git.                  | Codex, redação assistida; aplicação e revisão humana pendentes.            |
| 1.0.0  | 2026-12-04 | [README](README.md) e [TEMPLATE](TEMPLATE.md)                                               | Criação do índice, processo de manutenção e modelo.                                  | Estruturar rastreabilidade sem inventar histórico anterior.           | Codex, redação assistida; aceite da equipe pendente.                       |

Nenhuma linha acima representa execução histórica do prompt, aprovação humana, resultado de teste ou commit desta pasta. Os commits da aplicação usados como evidência estão no [mapa de fontes](README.md#mapa-de-evidencias).

## Conclusão da primeira versão documental — 04/12/2026

A continuação completou os arquivos 02 a 06 e TEMPLATE, já previstos no índice e nos registros 1.0.0, e reconstruiu o arquivo 01, encontrado com apenas bytes nulos. Não havia texto recuperável nesse arquivo. A primeira versão permanece 1.0.0; não se presume uma versão anterior completa nem uma execução histórica desses prompts.

As reconstruções distinguem as instruções atuais de AGENTS.md do legado em CLAUDE.md e confrontam a pendência antiga da TASK 08 no relatório da Secretaria com a integração descrita no relatório escolar posterior. Os registros de acessibilidade separam requisitos de verificações efetivas e não garantem suporte universal de voz ou conformidade integral.

O README esclarece como executar as verificações obrigatórias mantendo as alterações documentais restritas a esta pasta. Responsável pela redação: Codex; revisão humana e aceite acadêmico permanecem pendentes. Resultados de validação desta entrega são registrados no README após a execução, separadamente do histórico dos prompts.
