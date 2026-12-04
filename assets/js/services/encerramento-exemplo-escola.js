export function criarExemploEncerramento(turma, bloqueada) {
  const alunosLista = turma.alunosLista.map((aluno, indice) => ({
    ...(typeof aluno === 'object' ? aluno : { nome: aluno }),
    id: aluno.id ?? `${turma.id}-aluno-${indice + 1}`,
    situacaoFinal:
      bloqueada && indice < 2
        ? indice
          ? 'Em recuperação'
          : 'Em avaliação'
        : indice % 7 === 0
          ? 'Reprovado'
          : 'Aprovado',
  }));
  const disciplinas = Object.keys(turma.professores);
  const aulas = disciplinas.flatMap((disciplina, indice) => {
    const horario = turma.horarios.find((h) => h.materia === disciplina);
    if (!horario) return [];
    const dia = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'].indexOf(horario.dia);
    return Array.from({ length: bloqueada && indice === 0 ? 1 : 2 }, (_, aula) => ({
      id: `encerramento-exemplo-${turma.id}-${indice + 1}-${aula + 1}`,
      turmaId: turma.id,
      escolaId: turma.escolaId,
      ano: 2026,
      turma: turma.nome,
      materia: disciplina,
      disciplinaId: horario.disciplinaId ?? disciplina,
      professorId: horario.professorId,
      professor: horario.professor,
      horarioId: horario.id,
      inicio: horario.inicio,
      fim: horario.fim,
      data: `2026-11-${String((aula ? 23 : 9) + dia).padStart(2, '0')}`,
      conteudo: `Aula fictícia de ${disciplina} para demonstrar a verificação de encerramento.`,
      observacao:
        'Registro fictício; o plano de duas aulas por disciplina serve apenas a este exemplo.',
      exemplo: true,
      alunos: alunosLista.map((aluno) => ({
        id: aluno.id,
        nome: aluno.nome,
        presenca: 'presente',
        observacao: '',
      })),
    }));
  });
  return {
    turma: {
      ...turma,
      alunosLista,
      exemploEncerramento: true,
      aulasNecessarias: Object.fromEntries(disciplinas.map((disciplina) => [disciplina, 2])),
    },
    aulas,
  };
}
