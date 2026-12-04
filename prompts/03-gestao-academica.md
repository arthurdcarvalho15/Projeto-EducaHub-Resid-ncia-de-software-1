# Gestão acadêmica do professor

[Índice e procedência](README.md) · [Histórico central](CHANGELOG.md)

<a id="edh-aca-001--nova-aula-e-frequencia"></a>

## EDH-ACA-001 — Nova aula e frequência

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

Chamada e diário precisam compartilhar registros e o contexto do professor. Registrar aula e frequência juntas, respeitando calendário e vínculos.

### Prompt completo

```text
Inspecione o serviço do professor, os vínculos de turma e o calendário compartilhado. Preserve as rotas de chamada e diário, tornando Nova aula a entrada única para criar aula com frequência. O diário deve consultar e editar a mesma coleção.

Identifique o professor pelo contexto simulado existente. Preserve a demonstração explícita de Carlos conforme as regras atuais, sem sobrescrever cadastros ou vínculos administrativos e sem usá-la para encobrir dados inválidos. Outros professores só devem visualizar seus vínculos.

Valide data real, não futura, período letivo, feriados, recessos, exceções e horário atribuído. Um sábado excepcional precisa também de grade compatível. Filtre turma, disciplina e período pelos vínculos do professor. Obtenha os alunos da mesma fonte usada nas notas.

Inicie a frequência como Não registrado. Marcar todos como presentes deve ser ação explícita, com edição individual posterior. Exija conteúdo e frequência completa. Grave aula e alunos em uma escrita em educahub:aulas:v1, preservando campos antigos e IDs. Impeça duplicidade por turma, disciplina, data e intervalo e ofereça abrir a aula existente.

Na edição, mantenha ID, contexto e fotografia histórica dos alunos. Cancelar não grava; falha de armazenamento não anuncia sucesso. Preserve registros antigos sem autoria identificável em consulta, sem atribuição arbitrária. Ofereça filtros e mensagens acessíveis.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Datas e vínculos inválidos bloqueados; frequência explícita; escrita única; duplicação impedida; chamada e diário consistentes; legados preservados.

### Evidências e resultado observado

Fontes: [Professor](../docs/professor.md), [serviço](../assets/js/services/professor.js), [calendário](../assets/js/services/calendario-professor.js).

A documentação e os módulos atuais descrevem registro integrado, exemplos compartilhados e regras de calendário demonstrativo. As datas de 2026 são exemplos, sem caráter oficial. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                          |
| ------ | ---------- | --------------------------------- | ---------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Registrar aula e frequência juntas, respeitando calendário e vínculos. |

<a id="edh-aca-002--notas-por-turma-e-unidade"></a>

## EDH-ACA-002 — Notas por turma e unidade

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

Notas dependem de aluno, turma, professor, disciplina, ano e unidade. Registrar seleção de contexto, persistência parcial e proteção de alterações.

### Prompt completo

```text
Reutilize o contexto e a fonte de alunos do professor. Apresente ano, turma, disciplina e unidade; mostre os alunos quando o contexto estiver completo. Preserve as notas fictícias existentes sem gravá-las automaticamente.

Aceite notas entre 0 e 10, incluindo decimal com vírgula ou ponto. Diferencie zero de vazio. Recuse negativos, valores acima de 10, texto, expoentes e valores não finitos. Permita lançamento parcial. Limpeza explícita de nota existente deve persistir null.

Identifique cada nota por aluno, turma, professor, disciplina, ano e unidade, com avaliacaoId correspondente. Atualize registros existentes sem duplicar nem sobrescrever notas não alteradas. Use educahub:notas:v1, mantendo IDs e compatibilidade. O lançamento não exige aula ou chamada prévia.

Ao trocar qualquer seleção com alterações pendentes, solicite confirmação de descarte. Cancelar mantém contexto e valores; confirmar carrega a nova seleção. Proteja também a saída da página. Informe erros e sucesso em regiões acessíveis, levando foco ao campo inválido quando aplicável. Não altere critérios de média nem prometa gravação fora do navegador.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Zero e vazio distintos; limites respeitados; contexto isola notas; lançamento parcial e limpeza funcionam; troca com alterações protegida; persistência após recarga.

### Evidências e resultado observado

Fontes: [Professor](../docs/professor.md), [notas](../assets/js/pages/professor/notas.js), [serviço](../assets/js/services/professor.js).

As fontes descrevem persistência contextual, confirmação de descarte e notas demonstrativas sobrepostas pelos registros salvos. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                                 |
| ------ | ---------- | --------------------------------- | ----------------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Registrar seleção de contexto, persistência parcial e proteção de alterações. |
