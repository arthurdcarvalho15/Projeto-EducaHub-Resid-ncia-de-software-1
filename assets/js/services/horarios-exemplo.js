const docentes = [
  ['Matemática', 'Rafael Duarte'],
  ['Português', 'Marina Azevedo'],
  ['Ciências', 'Clara Ribeiro'],
  ['História', 'André Nascimento'],
  ['Geografia', 'Beatriz Lima'],
  ['Inglês', 'Lucas Farias'],
  ['Arte', 'Juliana Teixeira'],
  ['Educação Física', 'Marcos Vieira'],
];
const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const periodos = ['07:00', '07:50', '08:40', '09:50', '10:40'];
const hora = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

// Exemplos acadêmicos, sem criar cadastros ou designações administrativas.
export function criarHorarioExemplo(turma, indice) {
  const professores = Object.fromEntries(
    docentes.map(([disciplina, nome], i) => [
      disciplina,
      { id: `prof-exemplo-${i + 1}`, professorId: `prof-exemplo-${i + 1}`, nome },
    ]),
  );
  const horarios = dias.flatMap((dia, d) =>
    periodos.map((inicio, aula) => {
      const [materia, professor] = docentes[(indice + d + aula) % docentes.length];
      const professorId = professores[materia].id;
      const [h, m] = inicio.split(':').map(Number);
      const minutos = h * 60 + m + (turma.turno === 'Tarde' ? 360 : 0);
      return {
        id: `horario-exemplo-${indice + 1}-${d + 1}-${aula + 1}`,
        dia,
        inicio: hora(minutos),
        fim: hora(minutos + 50),
        materia,
        disciplinaId: materia,
        professor,
        professorId,
      };
    }),
  );
  return {
    ...turma,
    sala: turma.sala || `Sala ${String(indice + 1).padStart(2, '0')}`,
    professores,
    horarios,
    exemploHorarios: true,
  };
}
