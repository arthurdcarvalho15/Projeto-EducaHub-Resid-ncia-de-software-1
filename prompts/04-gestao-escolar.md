# Gestão escolar e Secretaria

[Índice e procedência](README.md) · [Histórico central](CHANGELOG.md)

<a id="edh-esc-001--turmas-ano-letivo-e-encerramento"></a>

## EDH-ESC-001 — Turmas, ano letivo e encerramento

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

A gestão precisa separar unidades e anos e preservar o histórico ao encerrar turmas. Consolidar criação, edição, consulta e verificação de encerramento.

### Prompt completo

```text
Reutilize as rotas escolares, a unidade da sessão simulada e as coleções atuais. Na ausência de unidade explícita, identifique a escola demonstrativa; unidade explícita desconhecida deve bloquear acesso, sem atribuir dados a outra escola.

Crie turmas com ano habilitado, etapa, série, identificação, turno e capacidade inteira positiva, respeitando ofertas da unidade. Uma turma nova começa sem alunos, docentes ou grade. Duplicidade considera escola, ano, etapa, série, identificação normalizada e turno. Use IDs estáveis e preserve turmas homônimas em contextos distintos.

Calcule ocupação pelas matrículas efetivas, sem incorporar pré-matrículas pendentes. Não invente alunos para contagens legadas sem lista. Preserve esse dado e sinalize ocupação não confirmada. Impeça capacidade abaixo da ocupação e alterações estruturais incompatíveis com vínculos e histórico.

Reutilize educahub:ano-letivo:v1, sem gestão paralela do calendário. Preserve anos anteriores; iniciar outro ano não transfere alunos nem apaga turmas. Não atribua ano ou escola arbitrariamente a registros legados.

Antes de encerrar, apresente resultados finais dos alunos e, por disciplina, docente responsável, plano positivo de aulas necessárias e quantidade ministrada. Verifique turma e ano ativos e ocupação conhecida. Conte somente aulas válidas do contexto, com conteúdo, data não futura e intervalo válido, sem duplicar IDs ou períodos. Bloqueie enquanto faltarem resultados de aprovação/reprovação, responsável, plano ou aulas. Revalide ao confirmar, preserve o histórico e não promova alunos automaticamente. Inativação também exige confirmação e ausência de vínculos ativos.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Isolamento por unidade/ano; IDs e histórico preservados; ocupação real; bloqueios de encerramento explicados e revalidados; nenhuma promoção automática.

### Evidências e resultado observado

Fontes: [Gestão escolar](../docs/escola-tasks-06-08.md), [gestão](../assets/js/services/gestao-escola.js), [encerramento](../assets/js/services/encerramento-escola.js), [testes de encerramento](../tests/encerramento-escola.test.js).

O serviço de encerramento verifica resultados e aulas por contexto. O relatório escolar contém o fluxo atual; referências a branches em relatórios antigos são contexto histórico. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                       |
| ------ | ---------- | --------------------------------- | ------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Consolidar criação, edição, consulta e verificação de encerramento. |

<a id="edh-esc-002--servidores-designacoes-e-responsabilidades"></a>

## EDH-ESC-002 — Servidores, designações e responsabilidades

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

Cadastro funcional pertence à Secretaria; a escola consulta vínculos e organiza o trabalho acadêmico. Separar responsabilidades sem duplicar cadastros nem liberar vínculos incompatíveis.

### Prompt completo

```text
Mantenha Servidores e Designações como seções distintas da Secretaria. Cadastre servidores com dados fictícios, cargo, matrícula, habilitações, contrato, carga e indicadores documentais. Valide obrigatórios, CPF e duplicidades. Cadastro funcional não cria usuário, designação, aula, horário ou nota. Não solicite uploads pessoais.

Preserve IDs e propriedades legadas. Matrícula ausente gera cadastro pendente; documentação e situação funcional são independentes. Somente docente ativo, com matrícula e documentação regular, pode receber nova designação. Respeite os exemplos fictícios sem duplicá-los ou reinicializá-los.

Relacione designação a professor e escola por IDs existentes, disciplina canônica, ano, carga e vigência. Filtre escolas por diretoria/município e limpe seleções incompatíveis. Valide datas, contrato e pico de compromissos simultâneos nos intervalos sobrepostos. Na edição, exclua o próprio vínculo desse cálculo. Bloqueie duplicidade no mesmo contexto e período sobreposto.

Ofereça consulta, edição e encerramento com confirmação, preservando histórico. Proteja inativação, alterações contratuais e encerramento quando incompatíveis com dependências acadêmicas. Não apague aulas, notas ou horários.

Na escola, consulte a projeção de designações da unidade/ano, sem expor dados pessoais e documentais. Distinga vínculos futuros, vigentes e encerrados e respeite a disponibilidade destinada à unidade. Cadastro e designação administrativa permanecem na Secretaria; distribuição de alunos, disciplinas e horários pertence à escola. Trate falhas de persistência sem zerar coleções. Essas restrições são simulações de interface.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Seções distintas; elegibilidade, sobreposição e dependências validadas; IDs preservados; escola recebe apenas sua projeção; histórico permanece.

### Evidências e resultado observado

Fontes: [Secretaria](../docs/secretaria-docentes.md), [gestão escolar](../docs/escola-tasks-06-08.md), [docentes](../assets/js/services/docentes-secretaria.js).

A documentação da Secretaria registra uma fase em que a integração escolar ainda era pendente. O relatório escolar posterior descreve a TASK 08; não se deve repetir a pendência antiga como estado atual. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                                        |
| ------ | ---------- | --------------------------------- | ------------------------------------------------------------------------------------ |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Separar responsabilidades sem duplicar cadastros nem liberar vínculos incompatíveis. |
