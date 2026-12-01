import test from 'node:test';
import assert from 'node:assert/strict';
import { turmasDemonstrativas } from '../assets/js/services/dados-escola.js';
import { criarGestaoEscola } from '../assets/js/services/gestao-escola.js';
import { CHAVES } from '../assets/js/services/prototipo.js';

test('oito grades de exemplo cobrem a semana com professores compatíveis e sem sobreposição', () => {
  assert.equal(turmasDemonstrativas.length, 8);
  const ids = new Set();
  for (const t of turmasDemonstrativas) {
    assert.equal(t.horarios.length, 25);
    assert.equal(t.exemploHorarios, true);
    for (const h of t.horarios) {
      assert.equal(t.professores[h.materia].nome, h.professor);
      assert.equal(t.professores[h.materia].professorId, h.professorId);
      assert.ok(h.inicio < h.fim);
      assert.ok(t.turno === 'Tarde' ? h.inicio >= '13:00' : h.fim <= '11:30');
      assert.ok(!ids.has(h.id));
      ids.add(h.id);
      for (const outra of turmasDemonstrativas)
        for (const anterior of outra.horarios) {
          if (h.id === anterior.id || h.dia !== anterior.dia) continue;
          if (h.inicio < anterior.fim && anterior.inicio < h.fim) {
            assert.notEqual(h.professorId, anterior.professorId);
            if (outra !== t) assert.notEqual(t.sala, outra.sala);
          }
        }
    }
  }
});

test('complemento preenche apenas demonstrações vazias e não reaparece após remoção', () => {
  const mapa = new Map();
  const local = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
  const s = criarGestaoEscola({
    local,
    sessao: { getItem: () => null },
    escolas: [{ id: 'escola-rede-1', nome: 'Exemplo' }],
  });
  const [original, segunda, terceira] = s.turmas();
  const vazia = {
    ...original,
    professores: {},
    horarios: [],
    sala: '',
    exemploHorarios: undefined,
  };
  const preenchida = {
    ...segunda,
    exemploHorarios: undefined,
    horarios: [{ id: 'usuario', materia: 'Artes' }],
  };
  const personalizada = {
    ...terceira,
    id: 'turma-usuario',
    professores: {},
    horarios: [],
    exemploHorarios: undefined,
  };
  const entradas = [vazia, preenchida, personalizada];
  mapa.set(CHAVES.turmas, JSON.stringify(entradas));
  const resultado = s.turmas();
  assert.equal(resultado[0].horarios.length, 25);
  assert.deepEqual(resultado[1], JSON.parse(JSON.stringify(preenchida)));
  assert.deepEqual(resultado[2], JSON.parse(JSON.stringify(personalizada)));
  assert.equal(mapa.has(CHAVES.professores), false);
  assert.equal(mapa.has('educahub:designacoes:v1'), false);
  for (const h of resultado[0].horarios) s.removerHorario(original.id, h.id);
  assert.equal(s.turmas()[0].horarios.length, 0);
  assert.equal(s.turmas()[0].exemploHorarios, true);
});
