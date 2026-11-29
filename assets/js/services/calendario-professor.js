export const eventosProfessor = [
  { ano: 2026, dia: 30, mes: 10, titulo: 'Feriado — Dia do Servidor Público', tipo: 'feriado' },
  { ano: 2026, dia: 2, mes: 11, titulo: 'Feriado — Finados', tipo: 'feriado' },
  { ano: 2026, dia: 3, mes: 11, titulo: 'Início da rematrícula 2027', tipo: 'prazo' },
  { ano: 2026, dia: 5, mes: 11, titulo: 'Avaliação de Matemática (8º B)', tipo: 'avaliacao' },
  { ano: 2026, dia: 6, mes: 11, titulo: 'Entrega das autorizações do passeio', tipo: 'prazo' },
  { ano: 2026, dia: 7, mes: 11, titulo: 'Reunião de pais e mestres', tipo: 'reuniao' },
  { ano: 2026, dia: 12, mes: 11, titulo: 'Avaliação de Português (8º B)', tipo: 'avaliacao' },
  { ano: 2026, dia: 13, mes: 11, titulo: 'Fim das inscrições da Feira de Ciências', tipo: 'prazo' },
  { ano: 2026, dia: 20, mes: 11, titulo: 'Feriado — Consciência Negra', tipo: 'feriado' },
  { ano: 2026, dia: 21, mes: 11, titulo: 'Feira de Ciências', tipo: 'evento' },
  { ano: 2026, dia: 26, mes: 11, titulo: 'Avaliação de Ciências (8º B)', tipo: 'avaliacao' },
  { ano: 2026, dia: 28, mes: 11, titulo: 'Fim da rematrícula 2027', tipo: 'prazo' },
];
export const calendarioProfessor = {
  ano: 2026,
  inicio: '2026-02-09',
  fim: '2026-12-18',
  diasSemana: [1, 2, 3, 4, 5],
  excecoes: [{ data: '2026-11-21', letivo: true, motivo: 'Feira de Ciências' }],
};

export function dataLocal(agora = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(agora);
  return ['year', 'month', 'day']
    .map((tipo) => partes.find((parte) => parte.type === tipo).value)
    .join('-');
}

export function diaSemana(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return null;
  const dia = new Date(`${data}T12:00:00Z`);
  if (!Number.isFinite(dia.getTime()) || dia.toISOString().slice(0, 10) !== data) return null;
  return dia.getUTCDay();
}

export function validarDataAula(
  data,
  hoje = dataLocal(),
  calendario = calendarioProfessor,
  eventos = eventosProfessor,
) {
  const semana = diaSemana(data);
  if (semana === null) return 'Preencha todas as informações obrigatórias da aula.';
  if (data > hoje) return 'Não é possível registrar uma aula em uma data futura.';
  if (
    data < calendario.inicio ||
    data > calendario.fim ||
    Number(data.slice(0, 4)) !== calendario.ano
  )
    return 'A data selecionada não corresponde a um dia letivo.';
  const feriado = eventos.some(
    (evento) =>
      ['feriado', 'recesso', 'nao-letivo'].includes(evento.tipo) &&
      `${evento.ano}-${String(evento.mes).padStart(2, '0')}-${String(evento.dia).padStart(2, '0')}` ===
        data,
  );
  if (feriado) return 'A data selecionada não corresponde a um dia letivo.';
  const excecao = calendario.excecoes.find((item) => item.data === data);
  const letivo = excecao ? excecao.letivo : calendario.diasSemana.includes(semana);
  return letivo ? '' : 'A data selecionada não corresponde a um dia letivo.';
}
