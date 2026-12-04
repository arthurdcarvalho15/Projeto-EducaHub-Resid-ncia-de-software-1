# Acessibilidade

[Índice e procedência](README.md) · [Histórico central](CHANGELOG.md)

<a id="edh-ace-001--contraste-temas-e-legibilidade"></a>

## EDH-ACE-001 — Contraste, temas e legibilidade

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

O projeto mantém práticas próprias de legibilidade e preferências visuais. Orientar mudanças visuais preservando identidade e requisitos documentados.

### Prompt completo

```text
Leia docs/acessibilidade.md e os estilos e preferências existentes antes de alterar a interface. Preserve tokens, identidade visual e suporte aos temas claro e escuro. Reutilize preferências de tamanho e espaçamento, sem criar controles duplicados.

Use como requisitos do projeto contraste mínimo de 4,5:1 e objetivo de 7:1, fonte sem serifa de pelo menos 16 px e fundos sólidos nas áreas de conteúdo. Evite gradientes nessas áreas. Preserve capacidade de ajuste de espaçamento e verifique se os valores ampliados descritos na documentação não cortam conteúdo.

Não use somente cor para transmitir erro, situação ou ação: associe texto, forma ou outro indicador identificável. Confira texto, campos, botões, bordas e estados nos dois temas. Considere também zoom e aumento de fonte.

Diferencie requisito de evidência: meça combinações efetivamente renderizadas e registre método, valores e telas verificadas. Não declare conformidade WCAG integral com base em preferências ou inspeção do CSS. Relate testes manuais pendentes e inconsistências entre decisões documentadas e comportamento atual sem inventar aprovação.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Contraste documentado por combinação testada; dois temas legíveis; fonte e espaçamento sem cortes; estados compreensíveis sem cor; limitações explícitas.

### Evidências e resultado observado

Fontes: [Práticas de acessibilidade](../docs/acessibilidade.md), [preferências](../assets/js/scripts/preferencias.js), [estilos](../assets/css/).

Há requisitos documentados e mecanismos de tema/escala/espaçamento. A leitura estática não comprova contraste renderizado. O módulo de preferências também considera o tema aplicado no documento; não se presume que toda abertura seja clara. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                               |
| ------ | ---------- | --------------------------------- | --------------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Orientar mudanças visuais preservando identidade e requisitos documentados. |

<a id="edh-ace-002--teclado-voz-e-responsividade"></a>

## EDH-ACE-002 — Teclado, voz e responsividade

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

Os fluxos precisam ser utilizáveis com teclado, telas pequenas e recursos de apoio. Orientar semântica, foco e leitura opcional sem prometer suporte universal.

### Prompt completo

```text
Preserve HTML semântico, labels associados aos campos, botões nativos, cabeçalhos de tabela e mensagens acessíveis. Reutilize os componentes de ajuda e informação existentes. Implemente descrições adicionais quando necessárias para entender controles complexos.

Permita concluir os fluxos somente com teclado, com ordem de foco coerente, foco visível e ausência de bloqueios. Confira abertura, cancelamento e fechamento de diálogos, retorno do foco e foco no erro. Siga a documentação do projeto para bordas de foco/hover de pelo menos 2 px e alvos interativos de pelo menos 45 por 45 px.

Teste telas pequenas, zoom e ampliação de texto. Preserve acesso ao conteúdo e aos controles, com rolagem apropriada para tabelas quando necessária. Situações e validações não podem depender apenas da cor.

A leitura em voz alta é opcional e usa speechSynthesis do navegador. Detecte disponibilidade e mantenha o conteúdo textual utilizável se não houver suporte ou voz adequada. Verifique início, interrupção e mensagens do recurso nos ambientes testados. Não apresente a voz como IA integrada nem garanta funcionamento offline para toda voz ou navegador.

Relate rotas, dispositivos e tecnologias assistivas efetivamente verificados. Onde não houver teste real, registre a pendência.
```

### Regras e restrições

Aplicam-se [AGENTS.md](../AGENTS.md) e o [processo de manutenção](README.md#como-adicionar-um-prompt). Use dados fictícios, preserve alterações existentes e não apresente simulações como operações reais. O texto acima é uma reconstrução documental; não constitui transcrição original nem autorização para executar alterações agora.

### Resultado esperado e critérios de aceite

Navegação completa por teclado; foco recuperado; labels e mensagens claros; telas pequenas sem perda funcional; ausência de voz não impede uso.

### Evidências e resultado observado

Fontes: [Práticas](../docs/acessibilidade.md), [voz](../assets/js/scripts/voz.js), [preferências](../assets/js/scripts/preferencias.js).

O módulo de voz verifica speechSynthesis e procura voz em português. Disponibilidade de API não prova qualidade, suporte offline ou funcionamento em todos os navegadores. A conclusão desta documentação não comprova que este prompt tenha produzido a implementação. Testes da aplicação e aceite humano são registros distintos.

### Histórico local

| Versão | Data       | Alteração                         | Justificativa                                                               |
| ------ | ---------- | --------------------------------- | --------------------------------------------------------------------------- |
| 1.0.0  | 04/12/2026 | Primeira reconstrução documental. | Orientar semântica, foco e leitura opcional sem prometer suporte universal. |
