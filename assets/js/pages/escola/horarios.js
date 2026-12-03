import { anoTurma } from '../../services/gestao-escola.js';

const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const escapar = (valor) =>
  String(valor ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

export function ordenarHorarios(horarios = []) {
  return [...horarios].sort(
    (a, b) => dias.indexOf(a.dia) - dias.indexOf(b.dia) || a.inicio.localeCompare(b.inicio),
  );
}

export function renderizarGradeTurma(
  turma,
  { permitirRemocao = false, permitirEdicao = false, permitirAdicao = false } = {},
) {
  const horarios = ordenarHorarios(turma.horarios);
  const limites = [...new Set(horarios.flatMap((h) => [h.inicio, h.fim]))].sort();
  const avisoExemplo = turma.exemploHorarios
    ? '<p class="suave">Grade de exemplo com professores fictícios. Intervalo entre a terceira e a quarta aula. Os nomes ilustram a distribuição e não representam designações da Secretaria.</p>'
    : '';
  const linhas = limites
    .slice(0, -1)
    .map((inicio, i) => {
      const celulas = dias
        .map((dia) => {
          if (horarios.some((h) => h.dia === dia && h.inicio < inicio && h.fim > inicio)) return '';
          const aula = horarios.find((h) => h.dia === dia && h.inicio === inicio);
          if (!aula && turma.exemploHorarios && ['09:30', '15:30'].includes(inicio))
            return '<td class="grade-vazia">Intervalo</td>';
          if (!aula && permitirAdicao)
            return `<td class="grade-vazia"><span aria-label="Sem aula">&mdash;</span><button type="button" class="btn btn-primario btn-adicionar-aula" data-acao="adicionar-horario" data-dia="${escapar(dia)}" data-inicio="${escapar(inicio)}" data-fim="${escapar(limites[i + 1])}">Adicionar aula</button></td>`;
          if (!aula)
            return `<td class="grade-vazia">${turma.exemploHorarios && ['09:30', '15:30'].includes(inicio) ? 'Intervalo' : '<span aria-label="Sem aula">—</span>'}</td>`;
          const duracao = limites.indexOf(aula.fim) - i;
          return `<td rowspan="${duracao}" class="grade-aula"><strong>${escapar(aula.materia)}</strong><span>${escapar(aula.professor || 'Professor não informado')}</span><span class="grade-periodo">${escapar(aula.inicio)}–${escapar(aula.fim)}</span>${permitirEdicao ? `<button class="btn btn-secundario" type="button" data-acao="editar-horario" data-id="${escapar(aula.id)}">Editar horário</button>` : ''}${permitirRemocao ? `<button class="btn btn-secundario" type="button" data-acao="remover-horario" data-id="${escapar(aula.id)}" aria-label="Remover ${escapar(aula.materia)}, ${escapar(dia)}, ${escapar(aula.inicio)}">Remover aula</button>` : ''}</td>`;
        })
        .join('');
      return `<tr><th scope="row">${escapar(inicio)}–${escapar(limites[i + 1])}</th>${celulas}</tr>`;
    })
    .join('');
  return `${avisoExemplo}${horarios.length ? '' : '<p>Nenhum horário configurado para esta turma.</p>'}<div class="escola-tabela grade-semanal" role="region" tabindex="0" aria-label="Grade semanal de ${escapar(turma.nome)}"><table><caption>Grade semanal de ${escapar(turma.nome)}</caption><thead><tr><th scope="col">Horário</th>${dias.map((dia) => `<th scope="col">${dia}</th>`).join('')}</tr></thead><tbody>${linhas || `<tr><th scope="row">Sem horários</th>${dias.map(() => '<td class="grade-vazia">Sem aula</td>').join('')}</tr>`}</tbody></table></div>`;
}

export function renderizarHorariosTurmas(turmas) {
  return (
    [...turmas]
      .sort(
        (a, b) =>
          (anoTurma(b) ?? 0) - (anoTurma(a) ?? 0) ||
          a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }),
      )
      .map((t) => {
        const titulo = `${t.nome} · ${anoTurma(t) ?? 'Sem ano definido'} · ${t.turno || 'Turno não informado'}`;
        return `<article class="horario-turma"><h3>${escapar(titulo)}</h3><p>Sala: ${escapar(t.sala || 'Não definida')} · ${escapar(t.situacao || 'Ativa')}</p>${renderizarGradeTurma(t)}</article>`;
      })
      .join('') || '<p>Nenhuma turma cadastrada nesta unidade.</p>'
  );
}
