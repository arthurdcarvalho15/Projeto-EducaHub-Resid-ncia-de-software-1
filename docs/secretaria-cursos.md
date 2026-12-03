# Cursos da Secretaria

A lista inclui quatro cursos demonstrativos: Fundamental (Anos Iniciais e Anos
Finais), Ensino Médio e EJA. Os exemplos são acrescentados sem sobrescrever cursos
existentes nem edições anteriores. As matrizes são fictícias para demonstração.
Cada curso mantém seus componentes ocultos até selecionar **Mostrar componentes
curriculares**. O mesmo botão permite ocultar a seção novamente.

No perfil Secretaria, selecione **Cursos** no menu e depois **Novo curso**.
Informe o nome, escolha a etapa de ensino, marque as séries abrangidas e selecione
os componentes curriculares. Para incluir outra disciplina, preencha **Outro
componente curricular** e selecione **Adicionar componente** antes de salvar.

A lista exibe todos os cursos em ordem alfabética e permite editar um curso
mantendo seu identificador. Séries incompatíveis com a etapa, componentes repetidos
e cursos com mesmo nome e séries sobrepostas na mesma etapa são recusados.

Os registros são demonstrativos e ficam apenas no navegador, na chave
`educahub:secretaria:cursos:v1`, sem envio à Secretaria. O catálogo não altera
automaticamente turmas, horários ou designações existentes.

A aba usa `/secretaria/?aba=cursos`, preservando as 44 rotas HTML. As etapas e
séries reutilizam o catálogo da gestão escolar. Os componentes iniciais reutilizam
as disciplinas da Secretaria; componentes adicionais pertencem ao curso salvo.

Os testes em `tests/cursos-secretaria.test.js` verificam persistência, edição,
validação, duplicidades e preservação dos dados em falhas de armazenamento.
