import test from 'node:test';
import assert from 'node:assert/strict';
import { criarServicoCursos, CHAVE_CURSOS } from '../assets/js/services/cursos-secretaria.js';
import { cursosDemonstrativos } from '../assets/js/services/cursos-exemplo.js';

test('exemplos válidos são incluídos uma vez e preservam cursos próprios e edições', () => {
  const { servico } = preparar();
  const proprio = servico.salvar(dados());
  servico.incluirDemonstrativos();
  assert.equal(servico.listar().length, 5);
  for (const curso of cursosDemonstrativos)
    assert.doesNotThrow(() => servico.salvar(curso, curso.id));
  const exemplo = cursosDemonstrativos[0];
  servico.salvar({ ...exemplo, componentes: ['Projeto de leitura'] }, exemplo.id);
  servico.incluirDemonstrativos();
  assert.equal(servico.listar().length, 5);
  assert.deepEqual(
    servico.listar().find((c) => c.id === proprio.id),
    proprio,
  );
  assert.deepEqual(servico.listar().find((c) => c.id === exemplo.id).componentes, [
    'Projeto de leitura',
  ]);
});

test('exemplos não duplicam curso equivalente nem sobrescrevem armazenamento inválido', () => {
  const { mapa, servico } = preparar();
  servico.salvar({ ...cursosDemonstrativos[0], componentes: ['Leitura'] });
  servico.incluirDemonstrativos();
  assert.equal(servico.listar().length, 4);
  assert.deepEqual(servico.listar()[0].componentes, ['Leitura']);
  mapa.set(CHAVE_CURSOS, '{');
  assert.throws(() => servico.incluirDemonstrativos(), /Nenhum cadastro foi alterado/);
  assert.equal(mapa.get(CHAVE_CURSOS), '{');
});

function dados(mais = {}) {
  return {
    nome: 'Formação geral',
    etapa: 'Ensino Médio',
    series: ['1ª série', '2ª série'],
    componentes: ['Língua Portuguesa', 'Matemática', 'Projeto de Vida'],
    ...mais,
  };
}
function preparar(iniciais = []) {
  const mapa = new Map([
    [CHAVE_CURSOS, JSON.stringify(iniciais)],
    ['outro-cadastro', 'preservado'],
  ]);
  let sequencia = 0;
  const local = {
    getItem: (chave) => mapa.get(chave) ?? null,
    setItem: (chave, valor) => mapa.set(chave, valor),
  };
  return {
    mapa,
    local,
    servico: criarServicoCursos({ local, uuid: () => `curso-${++sequencia}` }),
  };
}

test('curso persiste etapa, séries e componentes e edição mantém ID e demais registros', () => {
  const { mapa, local, servico } = preparar();
  const curso = servico.salvar(dados());
  const outro = servico.salvar(dados({ nome: 'Formação complementar' }));
  const recarregado = criarServicoCursos({ local });
  assert.deepEqual(recarregado.listar()[0], curso);
  const editado = recarregado.salvar(
    dados({ series: ['3ª série'], componentes: ['Física'] }),
    curso.id,
  );
  assert.equal(editado.id, curso.id);
  assert.deepEqual(recarregado.listar(), [editado, outro]);
  assert.equal(mapa.get('outro-cadastro'), 'preservado');
});

test('validação rejeita campos ausentes, série incompatível e componentes duplicados sem salvar', () => {
  const { servico } = preparar();
  for (const invalido of [
    { nome: '' },
    { nome: 'a'.repeat(121) },
    { etapa: 'Outra' },
    { etapa: '__proto__' },
    { series: [] },
    { series: ['6º ano'] },
    { series: '1ª série' },
    { componentes: [] },
    { componentes: [''] },
    { componentes: [null] },
    { componentes: ['a'.repeat(81)] },
    { componentes: ['Ciências', ' ciencias '] },
  ])
    assert.throws(() => servico.salvar(dados(invalido)));
  assert.deepEqual(servico.listar(), []);
});

test('curso com mesmo nome e série sobreposta é recusado; outras séries e etapas são independentes', () => {
  const { servico } = preparar();
  const curso = servico.salvar(dados({ nome: 'Formação Geral' }));
  assert.throws(
    () => servico.salvar(dados({ nome: ' formacao   geral ', series: ['2ª série'] })),
    /Já existe/,
  );
  servico.salvar(dados({ series: ['3ª série'] }));
  servico.salvar(dados({ etapa: 'Ensino Fundamental — Anos Finais', series: ['6º ano'] }));
  assert.doesNotThrow(() => servico.salvar(dados(), curso.id));
  assert.equal(servico.listar().length, 3);
});

test('dados corrompidos e falhas de acesso ou gravação não apagam cadastros nem simulam sucesso', () => {
  for (const bruto of ['{', '{}', '[null]', '[{"id":"incompleto"}]']) {
    const { mapa, servico } = preparar();
    mapa.set(CHAVE_CURSOS, bruto);
    assert.throws(() => servico.listar(), /Nenhum cadastro foi alterado/);
    assert.throws(() => servico.salvar(dados()));
    assert.equal(mapa.get(CHAVE_CURSOS), bruto);
  }
  const { mapa, local, servico } = preparar();
  const curso = servico.salvar(dados());
  const antes = mapa.get(CHAVE_CURSOS);
  local.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(
    () => servico.salvar(dados({ nome: 'Editado' }), curso.id),
    /Não foi possível salvar/,
  );
  assert.equal(mapa.get(CHAVE_CURSOS), antes);
  local.getItem = () => {
    throw new Error('acesso bloqueado');
  };
  assert.throws(() => servico.salvar(dados()), /Não foi possível ler/);
});

test('edição com ID ausente não recria curso removido', () => {
  const { servico } = preparar();
  assert.throws(() => servico.salvar(dados(), 'ausente'), /Curso não encontrado/);
  assert.deepEqual(servico.listar(), []);
});
