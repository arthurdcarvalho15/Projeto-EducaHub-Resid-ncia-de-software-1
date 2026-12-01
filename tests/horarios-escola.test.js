import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ordenarHorarios,
  renderizarGradeTurma,
  renderizarHorariosTurmas,
} from '../assets/js/pages/escola/horarios.js';

test('consulta geral inclui turmas de todos os anos, vazias e com professores por aula', () => {
  const turmas = [
    { nome: '6º A', ano: 2025, horarios: [] },
    {
      nome: '7º B',
      anoLetivo: 2026,
      turno: 'Manhã',
      horarios: [
        { dia: 'Terça', inicio: '08:00', fim: '09:00', materia: 'Matemática', professor: 'Ana' },
        { dia: 'Segunda', inicio: '09:00', fim: '10:00', materia: 'Física', professor: 'Carlos' },
      ],
    },
  ];
  const antes = structuredClone(turmas);
  const html = renderizarHorariosTurmas(turmas);
  assert.ok(html.indexOf('7º B · 2026') < html.indexOf('6º A · 2025'));
  assert.ok(html.indexOf('Segunda') < html.indexOf('Terça'));
  assert.match(html, /Física<\/strong><span>Carlos/);
  assert.match(html, /Matemática<\/strong><span>Ana/);
  assert.match(html, /Nenhum horário configurado para esta turma/);
  assert.deepEqual(turmas, antes);
});

test('grade semanal alinha durações diferentes e mantém lacunas sem repetir aulas', () => {
  const html = renderizarGradeTurma({
    nome: '8º A',
    horarios: [
      {
        id: 'a',
        dia: 'Segunda',
        inicio: '07:00',
        fim: '09:00',
        materia: 'Matemática',
        professor: 'Ana',
      },
      {
        id: 'b',
        dia: 'Terça',
        inicio: '08:00',
        fim: '09:00',
        materia: 'Física',
        professor: 'Carlos',
      },
      { id: 'c', dia: 'Sexta', inicio: '10:00', fim: '11:00', materia: 'Artes', professor: 'Bia' },
    ],
  });
  assert.match(html, /rowspan="2" class="grade-aula"><strong>Matemática/);
  assert.equal((html.match(/<strong>Matemática/g) ?? []).length, 1);
  assert.match(html, /09:00–10:00/);
  for (const dia of ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'])
    assert.ok(html.includes(`<th scope="col">${dia}</th>`));
  assert.doesNotMatch(html, /data-acao="remover-horario"/);
});

test('grade sem aulas mantém os cinco dias e remoção só aparece na edição', () => {
  const vazia = renderizarGradeTurma({ nome: '6º A' });
  assert.match(vazia, /Nenhum horário configurado/);
  assert.equal((vazia.match(/class="grade-vazia"/g) ?? []).length, 5);
  const edicao = renderizarGradeTurma(
    {
      nome: '6º A',
      horarios: [{ id: 'h1', dia: 'Segunda', inicio: '07:00', fim: '08:00', materia: 'Artes' }],
    },
    { permitirRemocao: true },
  );
  assert.match(edicao, /data-acao="remover-horario" data-id="h1"/);
});

test('horários são ordenados por dia e início sem alterar os registros', () => {
  const horarios = [
    { dia: 'Sexta', inicio: '07:00' },
    { dia: 'Segunda', inicio: '09:00' },
    { dia: 'Segunda', inicio: '07:00' },
  ];
  assert.deepEqual(ordenarHorarios(horarios), [horarios[2], horarios[1], horarios[0]]);
  assert.equal(horarios[0].dia, 'Sexta');
});

test('consulta trata ausência de registros e escapa dados exibidos', () => {
  assert.match(renderizarHorariosTurmas([]), /Nenhuma turma cadastrada/);
  const html = renderizarHorariosTurmas([
    {
      nome: '<script>',
      horarios: [
        {
          dia: 'Segunda',
          inicio: '07:00',
          fim: '08:00',
          materia: '<img>',
          professor: '<b>Ana</b>',
        },
      ],
    },
  ]);
  assert.doesNotMatch(html, /<script>|<img>|<b>/);
  assert.match(html, /&lt;b&gt;Ana&lt;\/b&gt;/);
  assert.match(html, /Sem ano definido/);
});
