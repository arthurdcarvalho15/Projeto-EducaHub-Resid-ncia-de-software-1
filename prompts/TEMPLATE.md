# Modelo de registro de prompt

Copie a seção abaixo, substitua os marcadores e siga o [processo de manutenção](README.md#como-adicionar-um-prompt). Registre também a versão no [CHANGELOG](CHANGELOG.md). Este modelo não é um prompt executado nem integra a contagem de registros temáticos.

## EDH-GRUPO-NNN — Título descritivo

| Campo                    | Registro                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Classificação            | Instrução original encontrada / Prompt reconstruído para fins de documentação / Prompt criado nesta tarefa — revisão proposta |
| Versão documental        | 1.0.0                                                                                                                         |
| Data de registro         | AAAA-MM-DD                                                                                                                    |
| Data de execução         | Não registrado                                                                                                                |
| Ferramenta e modelo      | Não registrado                                                                                                                |
| Responsável pela redação | Não registrado                                                                                                                |
| Responsável humano       | Não registrado                                                                                                                |
| Origem                   | Arquivo, conversa ou requisito permitido; informar se é reconstrução.                                                         |
| Base da aplicação        | Branch e hash efetivamente consultados; registrar alterações locais relevantes.                                               |
| Revisão e aceite humanos | Pendente de validação                                                                                                         |
| Commit do prompt         | Não registrado                                                                                                                |

### Contexto e objetivo

Descreva o problema, o comportamento pretendido e o limite do trabalho.

### Prompt completo

```text
Insira aqui o texto completo do prompt, com contexto suficiente para reutilização.
Para original, preserve o texto literal e identifique supressões de dados pessoais ou segredos.
Para reconstrução, explicite que o texto não é uma transcrição histórica.
```

### Regras e restrições

Liste regras de negócio, rotas e perfis afetados, fontes reutilizadas, práticas de acessibilidade e limites de persistência. Preserve as simulações de login e matrícula e use dados fictícios. Observe [AGENTS.md](../AGENTS.md).

### Resultado esperado e critérios de aceite

Defina comportamentos verificáveis, incluindo cenários inválidos, cancelamento, recarga e compatibilidade quando aplicáveis.

### Evidências e resultado observado

Relacione fontes com links e descreva apenas o que foi efetivamente observado. Separe inspeção estática, execução de testes e avaliação humana. Para cada execução, registre data, ambiente, comandos, resultado e limitações. Na ausência de evidência, use **Não verificado** ou **Não registrado**.

### Revisão humana

Responsável, data e decisão: **Pendente de validação**. Preencha somente depois de revisão efetiva; testes aprovados não equivalem ao aceite humano.

### Histórico local

| Versão | Data       | Alteração                    | Justificativa                  | Responsável    |
| ------ | ---------- | ---------------------------- | ------------------------------ | -------------- |
| 1.0.0  | AAAA-MM-DD | Primeira versão documentada. | Explicar o motivo do registro. | Não registrado |

Mantenha o identificador estável e não invente versões anteriores, autores, execuções ou hashes. Atualize este histórico e o CHANGELOG juntos a cada alteração.
