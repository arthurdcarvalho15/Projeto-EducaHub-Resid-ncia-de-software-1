const normalizar = (valor) =>
  String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const horarioValido = (valor) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(valor);
const dataValida = (valor) =>
  /^\d{4}-\d{2}-\d{2}$/.test(valor) &&
  Number.isFinite(Date.parse(valor)) &&
  new Date(valor).toISOString().slice(0, 10) === valor;

export function avaliarEncerramentoTurma({
  turma,
  alunos,
  aulas,
  hoje,
  aberta,
  ocupacaoIndefinida,
}) {
  const ano = Number(turma.ano ?? turma.anoLetivo);
  const pendencias = [];
  if (!aberta || (turma.situacao && turma.situacao !== 'Ativa'))
    pendencias.push('A turma e o ano letivo precisam estar ativos.');
  if (ocupacaoIndefinida)
    pendencias.push('Regularize a lista de matrículas para verificar todos os alunos.');
  const resultados = alunos.map((aluno) => {
    const situacao = typeof aluno === 'object' ? (aluno.situacaoFinal ?? aluno.situacao ?? '') : '';
    return {
      nome: typeof aluno === 'string' ? aluno : aluno.nome,
      situacao: situacao || 'Resultado final não informado',
      concluido: ['aprovado', 'aprovada', 'reprovado', 'reprovada'].includes(normalizar(situacao)),
    };
  });
  const semResultado = resultados.filter((aluno) => !aluno.concluido).length;
  if (semResultado)
    pendencias.push(`${semResultado} aluno(s) ainda sem aprovação ou reprovação final.`);
  const plano = turma.aulasNecessarias ?? {};
  const disciplinas = [
    ...new Set(
      [
        ...Object.keys(turma.professores ?? {}),
        ...(turma.horarios ?? []).map((horario) => horario.materia),
        ...Object.keys(plano),
      ].filter(Boolean),
    ),
  ];
  if (alunos.length && !disciplinas.length)
    pendencias.push('Informe as disciplinas e o plano de aulas necessárias.');
  const andamento = disciplinas.map((disciplina) => {
    const atribuido = turma.professores?.[disciplina];
    const professorId =
      typeof atribuido === 'object' ? (atribuido?.professorId ?? atribuido?.id) : null;
    const professor = typeof atribuido === 'object' ? atribuido?.nome : atribuido;
    const previstas = plano[disciplina];
    const necessarias = Number.isInteger(previstas) && previstas > 0 ? previstas : null;
    const ids = new Set(),
      periodos = new Set();
    const ministradas = aulas.filter((aula) => {
      if (
        aula.turmaId !== turma.id ||
        Number(aula.ano) !== ano ||
        (aula.escolaId && aula.escolaId !== turma.escolaId) ||
        (aula.materia !== disciplina && aula.disciplinaId !== disciplina) ||
        !(professorId
          ? aula.professorId === professorId
          : professor && (aula.professor === professor || aula.professorNome === professor)) ||
        !dataValida(aula.data) ||
        Number(aula.data.slice(0, 4)) !== ano ||
        aula.data > hoje ||
        !horarioValido(aula.inicio) ||
        !horarioValido(aula.fim) ||
        aula.inicio >= aula.fim ||
        !String(aula.conteudo ?? '').trim() ||
        (aula.situacao &&
          !['ministrada', 'realizada', 'registrada', 'concluida'].includes(
            normalizar(aula.situacao),
          ))
      )
        return false;
      const periodo = `${aula.data}:${aula.inicio}:${aula.fim}`;
      if ((aula.id && ids.has(aula.id)) || periodos.has(periodo)) return false;
      if (aula.id) ids.add(aula.id);
      periodos.add(periodo);
      return true;
    }).length;
    const concluido = Boolean(
      (professorId || professor) && necessarias !== null && ministradas >= necessarias,
    );
    if (!professorId && !professor)
      pendencias.push(`${disciplina}: professor responsável não informado.`);
    if (necessarias === null)
      pendencias.push(`${disciplina}: quantidade de aulas necessárias não informada.`);
    else if (ministradas < necessarias)
      pendencias.push(`${disciplina}: ${ministradas} de ${necessarias} aula(s) ministrada(s).`);
    return {
      disciplina,
      professor: professor || professorId || 'Não informado',
      necessarias,
      ministradas,
      concluido,
    };
  });
  return {
    turmaId: turma.id,
    turma: turma.nome,
    podeEncerrar: pendencias.length === 0,
    pendencias,
    alunos: resultados,
    aulas: andamento,
  };
}
