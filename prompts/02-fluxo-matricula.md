# Fluxo de pré-matrícula

[Índice e procedência](README.md) · [Histórico central](CHANGELOG.md)

<a id="edh-mat-001--cpf-e-identificacao-simulada"></a>

## EDH-MAT-001 — CPF e identificação simulada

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

A entrada do aluno distingue documento já cadastrado de uma nova pré-matrícula. Documentar a identificação progressiva e a passagem temporária do CPF.

### Prompt completo

```text
Inspecione o login exclusivo do aluno e os serviços existentes antes de alterar o fluxo. Preserve a escolha dos cinco perfis e o acesso demonstrativo. Ofereça Informar outro CPF para reiniciar a identificação.

Aplique máscara e validação matemática do CPF, rejeitando sequências repetidas e dígitos verificadores inválidos. Para CPF cadastrado, solicite a senha da simulação; para documento não cadastrado, ofereça iniciar a pré-matrícula. Não revele dados pessoais nem faça login automático ao reconhecer o documento.

Transfira o CPF somente pela chave temporária de sessionStorage já utilizada, educahub:pre-matricula:cpf. Consuma e remova essa chave na chegada ao cadastro, revalidando o documento e a existência do registro. Não coloque CPF na URL. Trate falha de armazenamento com mensagem acessível. Não altere o login compartilhado nem as contas dos outros perfis. Use somente dados fictícios para verificar os cenários.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

CPF inválido bloqueado; caminhos de cadastrado e novo distintos; chave temporária consumida; URL sem CPF; demonstração preservada.

### Evidências e resultado observado

Fontes: [Cadastro](../docs/cadastro.md), [entrada do aluno](../assets/js/pages/login-aluno.js), [testes disponíveis](../tests/).

O relatório de cadastro descreve a máscara, validação, demonstração e transferência temporária. Os resultados históricos ali relatados pertencem à implementação. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                          |
| ------ | ---------- | --------------------------------- | ---------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Documentar a identificação progressiva e a passagem temporária do CPF. |

<a id="edh-mat-002--selecao-da-serie-e-da-escola"></a>

## EDH-MAT-002 — Seleção da série e da escola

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

A oferta escolar precisa ser compatível com o contexto escolhido antes dos dados cadastrais. Registrar dependências dos campos e a revalidação da oferta.

### Prompt completo

```text
Na pré-matrícula, apresente a seleção escolar após a identificação, antes dos dados pessoais. Exija ano letivo, série, município, escola e turno nessa ordem. Desabilite escolhas dependentes até haver contexto suficiente.

Reutilize anos configurados e os cadastros de escolas existentes. Se faltarem anos, ofereça o atual e o seguinte calculados em execução. Use o complemento demonstrativo de ofertas apenas conforme o serviço atual, sem criar outro cadastro administrativo. Escolas devem corresponder a ano, série e município; turnos devem corresponder à oferta selecionada. Cadastros locais da mesma unidade prevalecem sobre o complemento simulado.

Ao alterar ano, série ou município, limpe escola e turno; ao alterar escola, limpe turno. Preserve escolhas compatíveis ao voltar às etapas anteriores. Mostre mensagens para ausência de escolas ou turnos. Revalide a oferta com os dados atuais antes de concluir. Não escreva nas chaves da Secretaria, turmas ou planejamento. Preencha CEP e endereço manualmente, sem APIs externas. A escolha não confirma matrícula nem garante vaga.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Filtros e limpeza coerentes; retorno preserva dados compatíveis; oferta obsoleta bloqueada na conclusão; cadastros administrativos preservados.

### Evidências e resultado observado

Fontes: [Cadastro](../docs/cadastro.md), [ofertas escolares](../assets/js/services/ofertas-escolares.js), [seleção escolar](../assets/js/pages/aluno/oferta-matricula.js).

As fontes documentam catálogo demonstrativo, precedência de ofertas locais e validação repetida antes da gravação. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                |
| ------ | ---------- | --------------------------------- | ------------------------------------------------------------ |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Registrar dependências dos campos e a revalidação da oferta. |

<a id="edh-mat-003--comprovante-demonstrativo"></a>

## EDH-MAT-003 — Comprovante demonstrativo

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

Uma solicitação salva precisa ser consultável sem expor documentos completos nem sugerir aprovação automática. Documentar gravação, recuperação e impressão do comprovante.

### Prompt completo

```text
Conclua a pré-matrícula somente após revisar e validar o formulário e a oferta atual. Reutilize educahub:alunos:v1 e preserve registros anteriores. Grave aluno e solicitação em uma única escrita; falha não pode anunciar sucesso ou deixar cadastro parcial. Gere protocolo único somente na confirmação, evitando colisões locais e duplicações por cliques repetidos.

Mostre o comprovante a partir da solicitação efetivamente salva, com protocolo, data, horário de Brasília, ano, escola, município, série e turno. Abrevie sobrenomes e mascare o CPF na apresentação. Não inclua endereço, telefone, dados do responsável ou anexos no comprovante. O mascaramento visual não equivale a anonimizar o registro de origem.

Status analise ou pendente deve produzir Comprovante de Pré-Matrícula e situação de espera; somente registro já confirmada admite Comprovante de Matrícula. Não implemente confirmação automática. Informe ausência de garantia de vaga e caráter demonstrativo sem validade oficial.

Use apenas o protocolo no fragmento da URL. Recarregar deve recuperar o mesmo registro, data e protocolo. Bloqueie exibição e impressão se o registro estiver ausente ou inválido. Imprimir e Salvar comprovante em PDF usam window.print(), com escolha de PDF na janela do navegador. Imprima somente o artigo mascarado em A4, sem menus e controles.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Uma solicitação por conclusão; recuperação estável; status coerente; dados mascarados; impressão restrita; falhas sem falso sucesso.

### Evidências e resultado observado

Fontes: [Cadastro](../docs/cadastro.md), [solicitações](../assets/js/services/solicitacoes.js), [comprovante](../assets/js/components/ComprovanteAluno.js).

As fontes descrevem persistência local e impressão nativa. Não há envio à rede escolar nem emissão oficial. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                |
| ------ | ---------- | --------------------------------- | ------------------------------------------------------------ |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Documentar gravação, recuperação e impressão do comprovante. |
