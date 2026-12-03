import test from 'node:test';
import assert from 'node:assert/strict';
import {
  criarServicoCalendarios,
  CHAVE_CALENDARIOS,
  calendarioInicial,
  eventosDoMes,
} from '../assets/js/services/calendarios-secretaria.js';

function preparar() {
  const mapa = new Map([['outro-perfil', 'preservado']]);
  const local = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
  let i = 0;
  return { mapa, local, servico: criarServicoCalendarios({ local, uuid: () => `id-${++i}` }) };
}
const calendario = (mais = {}) => ({
  nome: 'Calendário escolar',
  ano: 2027,
  descricao: 'Planejamento da rede',
  ...mais,
});
const evento = (mais = {}) => ({
  titulo: 'Reunião pedagógica',
  data: '2027-02-10',
  tipo: 'reuniao',
  descricao: 'Organização do semestre',
  ...mais,
});

test('calendário atual conserva eventos com ano explícito e a leitura inicial não grava', () => {
  const { mapa, servico } = preparar();
  assert.deepEqual(servico.estado(), calendarioInicial());
  assert.equal(mapa.has(CHAVE_CALENDARIOS), false);
  const atual = servico.estado().calendarios[0];
  assert.equal(atual.eventos.length, 12);
  assert.equal(eventosDoMes(atual, 11).length, 11);
  assert.equal(eventosDoMes({ ...atual, ano: 2027 }, 11).length, 0);
});

test('criação, seleção e edição de calendário persistem sem alterar outros calendários ou perfis', () => {
  const { mapa, local, servico } = preparar();
  const anterior = servico.estado().calendarios[0];
  const novo = servico.salvarCalendario(calendario());
  const atualizado = servico.salvarCalendario(
    calendario({ nome: 'Rede 2027', descricao: 'Novo planejamento' }),
    novo.id,
  );
  assert.equal(atualizado.id, novo.id);
  assert.deepEqual(servico.estado().calendarios[0], anterior);
  const recarregado = criarServicoCalendarios({ local });
  assert.equal(recarregado.estado().ativoId, novo.id);
  recarregado.selecionar(anterior.id);
  assert.equal(servico.estado().ativoId, anterior.id);
  assert.equal(mapa.get('outro-perfil'), 'preservado');
});

test('evento pode ser criado e editado, incluindo data e tipo, sem duplicar nem mudar outros eventos', () => {
  const { local, servico } = preparar();
  const novo = servico.salvarCalendario(calendario());
  const a = servico.salvarEvento(novo.id, evento());
  const b = servico.salvarEvento(
    novo.id,
    evento({ titulo: 'Início das aulas', data: '2027-02-08', tipo: 'evento' }),
  );
  const editado = servico.salvarEvento(
    novo.id,
    evento({ titulo: 'Reunião de abertura', data: '2027-03-01', tipo: 'prazo' }),
    a.id,
  );
  assert.equal(editado.id, a.id);
  const salvo = criarServicoCalendarios({ local })
    .estado()
    .calendarios.find((c) => c.id === novo.id);
  assert.deepEqual(salvo.eventos, [editado, b]);
  assert.deepEqual(eventosDoMes(salvo, 2), [b]);
  assert.deepEqual(eventosDoMes(salvo, 3), [editado]);
});

test('eventos do calendário demonstrativo são editáveis e mantêm seu identificador', () => {
  const { servico } = preparar();
  const atual = servico.estado().calendarios[0];
  const original = atual.eventos[0];
  const editado = servico.salvarEvento(
    atual.id,
    { ...original, titulo: 'Atividade da rede', data: '2026-12-03', descricao: 'Atualizada' },
    original.id,
  );
  const salvo = servico.estado().calendarios[0];
  assert.equal(salvo.eventos.length, 12);
  assert.equal(editado.id, original.id);
  assert.equal(eventosDoMes(salvo, 12)[0].titulo, 'Atividade da rede');
});

test('ano, datas impossíveis, campos inválidos e tipos desconhecidos impedem escrita', () => {
  const { mapa, servico } = preparar();
  for (const dados of [
    { nome: '' },
    { nome: 'a'.repeat(121) },
    { ano: '' },
    { ano: 2027.5 },
    { ano: 1899 },
    { descricao: 'a'.repeat(1001) },
  ])
    assert.throws(() => servico.salvarCalendario(calendario(dados)));
  assert.equal(mapa.has(CHAVE_CALENDARIOS), false);
  const novo = servico.salvarCalendario(calendario());
  const antes = mapa.get(CHAVE_CALENDARIOS);
  for (const dados of [
    { titulo: '' },
    { titulo: 'a'.repeat(161) },
    { data: '2027-02-29' },
    { data: '2026-02-10' },
    { data: '2027-04-31' },
    { data: '10/02/2027' },
    { tipo: '__proto__' },
    { descricao: 'a'.repeat(1001) },
  ]) {
    assert.throws(() => servico.salvarEvento(novo.id, evento(dados)));
    assert.equal(mapa.get(CHAVE_CALENDARIOS), antes);
  }
});

test('ano bissexto, múltiplos eventos no mesmo dia e ordenação mensal são respeitados', () => {
  const { servico } = preparar();
  const novo = servico.salvarCalendario(calendario({ ano: 2028 }));
  const a = servico.salvarEvento(novo.id, evento({ data: '2028-02-29' }));
  const b = servico.salvarEvento(novo.id, evento({ data: '2028-02-01' }));
  const c = servico.salvarEvento(novo.id, evento({ data: '2028-02-01', titulo: 'Avaliação' }));
  const salvo = servico.estado().calendarios.find((v) => v.id === novo.id);
  assert.deepEqual(eventosDoMes(salvo, 2), [c, b, a]);
  assert.deepEqual(salvo.eventos, [a, b, c]);
});

test('duplicidades são bloqueadas e trocar o ano com eventos não move datas silenciosamente', () => {
  const { mapa, servico } = preparar();
  const novo = servico.salvarCalendario(calendario());
  assert.throws(
    () => servico.salvarCalendario(calendario({ nome: ' calendario  escolar ' })),
    /Já existe/,
  );
  servico.salvarEvento(novo.id, evento());
  const antes = mapa.get(CHAVE_CALENDARIOS);
  assert.throws(
    () => servico.salvarEvento(novo.id, evento({ titulo: ' reuniao  pedagogica ' })),
    /já está cadastrado/,
  );
  assert.throws(() => servico.salvarCalendario(calendario({ ano: 2028 }), novo.id), /outro ano/);
  assert.equal(mapa.get(CHAVE_CALENDARIOS), antes);
});

test('identificadores de calendário e evento impedem edições em outro contexto', () => {
  const { mapa, servico } = preparar();
  const a = servico.salvarCalendario(calendario());
  const e = servico.salvarEvento(a.id, evento());
  const b = servico.salvarCalendario(calendario({ nome: 'Outra unidade' }));
  const antes = mapa.get(CHAVE_CALENDARIOS);
  assert.throws(() => servico.salvarEvento(b.id, evento(), e.id), /Evento não encontrado/);
  assert.throws(() => servico.salvarEvento('ausente', evento()), /Calendário não encontrado/);
  assert.throws(
    () => servico.salvarCalendario(calendario(), 'ausente'),
    /Calendário não encontrado/,
  );
  assert.throws(() => servico.selecionar('ausente'), /Calendário não encontrado/);
  assert.equal(mapa.get(CHAVE_CALENDARIOS), antes);
});

test('armazenamento corrompido ou indisponível não é reinicializado e quota não simula sucesso', () => {
  for (const bruto of [
    '{',
    'null',
    '[]',
    '{}',
    JSON.stringify({ ...calendarioInicial(), ativoId: 'ausente' }),
  ]) {
    const { mapa, servico } = preparar();
    mapa.set(CHAVE_CALENDARIOS, bruto);
    assert.throws(() => servico.estado(), /Nenhum dado foi alterado/);
    assert.throws(() => servico.salvarCalendario(calendario()));
    assert.equal(mapa.get(CHAVE_CALENDARIOS), bruto);
  }
  const { mapa, local, servico } = preparar();
  const novo = servico.salvarCalendario(calendario());
  const antes = mapa.get(CHAVE_CALENDARIOS);
  local.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(() => servico.salvarEvento(novo.id, evento()), /Não foi possível salvar/);
  assert.equal(mapa.get(CHAVE_CALENDARIOS), antes);
  local.getItem = () => {
    throw new Error('negado');
  };
  assert.throws(() => servico.estado(), /Não foi possível ler/);
});
