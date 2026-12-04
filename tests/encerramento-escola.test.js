import test from 'node:test';
import assert from 'node:assert/strict';
import { criarGestaoEscola, alunosMatriculados } from '../assets/js/services/gestao-escola.js';
import { CHAVES } from '../assets/js/services/prototipo.js';

function preparar(exemplos = true) {
  const mapa = new Map();
  const local = {
    getItem: (k) => mapa.get(k) ?? null,
    setItem: (k, v) => mapa.set(k, v),
    removeItem: (k) => mapa.delete(k),
  };
  const opcoes = {
    local,
    sessao: { getItem: () => null },
    escolas: [{ id: 'escola-rede-1', nome: 'Escola fictícia' }],
    hoje: () => '2026-12-04',
  };
  const s = criarGestaoEscola(opcoes);
  s.turmas();
  if (exemplos) s.prepararExemplosEncerramento();
  return { s, mapa, local, reabrir: () => criarGestaoEscola(opcoes) };
}
const alterarTurma = (mapa, id, acao) => {
  const turmas = JSON.parse(mapa.get(CHAVES.turmas));
  acao(turmas.find((t) => t.id === id));
  mapa.set(CHAVES.turmas, JSON.stringify(turmas));
};

test('6º A possui resultados finais e aulas completas; 6º B expõe ambas as pendências', () => {
  const { s } = preparar();
  const a = s.verificarEncerramento('turma-demo-6a');
  const b = s.verificarEncerramento('turma-demo-6b');
  assert.ok(a.podeEncerrar);
  assert.equal(a.alunos.length, 34);
  assert.ok(a.alunos.every((aluno) => aluno.concluido));
  assert.ok(a.alunos.some((aluno) => aluno.situacao === 'Reprovado'));
  assert.equal(a.aulas.length, 8);
  assert.ok(a.aulas.every((aula) => aula.necessarias === 2 && aula.ministradas === 2));
  assert.equal(b.podeEncerrar, false);
  assert.equal(b.alunos.length, 32);
  assert.equal(b.alunos.filter((aluno) => !aluno.concluido).length, 2);
  assert.equal(b.aulas.filter((aula) => !aula.concluido).length, 1);
  assert.match(b.pendencias.join(' '), /1 de 2 aula/);
});

test('encerramento conserva alunos, professores, horários e diário como histórico', () => {
  const { s, mapa, reabrir } = preparar();
  const antes = s.obter('turma-demo-6a');
  const aulas = mapa.get(CHAVES.aulas);
  s.encerrarTurma(antes.id);
  const depois = reabrir().obter(antes.id);
  assert.equal(depois.situacao, 'Encerrada');
  assert.equal(depois.encerradoEm, '2026-12-04');
  assert.deepEqual(depois.alunosLista, antes.alunosLista);
  assert.deepEqual(depois.professores, antes.professores);
  assert.deepEqual(depois.horarios, antes.horarios);
  assert.equal(mapa.get(CHAVES.aulas), aulas);
  assert.throws(() => s.adicionarAluno(antes.id, 'Outro aluno'), /encerrado/);
  assert.throws(() => s.encerrarTurma(antes.id), /ativos/);
});

test('chamada direta ao serviço não encerra B nem permite pular a revalidação', () => {
  const { s, mapa } = preparar();
  const antes = mapa.get(CHAVES.turmas);
  assert.throws(() => s.encerrarTurma('turma-demo-6b'), /pendentes/);
  assert.equal(mapa.get(CHAVES.turmas), antes);
  assert.ok(s.verificarEncerramento('turma-demo-6a').podeEncerrar);
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    t.alunosLista[0].situacaoFinal = 'Em recuperação';
  });
  assert.throws(() => s.encerrarTurma('turma-demo-6a'), /aprovação ou reprovação/);
  assert.equal(s.obter('turma-demo-6a').situacao, 'Ativa');
});

test('a regra usa os dados acadêmicos e não o nome ou a letra da turma', () => {
  const { s, mapa } = preparar();
  const turma = { ...s.obter('turma-demo-6a'), id: 'turma-outra', nome: '6º ano B' };
  mapa.set(CHAVES.turmas, JSON.stringify([turma]));
  const aulas = JSON.parse(mapa.get(CHAVES.aulas)).filter((a) => a.turmaId === 'turma-demo-6a');
  mapa.set(CHAVES.aulas, JSON.stringify(aulas.map((a) => ({ ...a, turmaId: turma.id }))));
  assert.ok(s.verificarEncerramento(turma.id).podeEncerrar);
  s.encerrarTurma(turma.id);
  assert.equal(s.obter(turma.id).situacao, 'Encerrada');
});

test('resultados finais não removem alunos da verificação e solicitações não viram matrícula', () => {
  const alunos = alunosMatriculados({
    alunosLista: [
      { id: '1', nome: 'A', situacao: 'Aprovado' },
      { id: '2', nome: 'B', situacao: 'Reprovado' },
      { id: '3', nome: 'C', situacao: 'Em análise', solicitacao: true },
      { id: '4', nome: 'D', situacao: 'Em recuperação' },
    ],
  });
  assert.equal(alunos.length, 3);
  const { s, mapa } = preparar();
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    t.alunosLista = alunos;
  });
  assert.equal(s.verificarEncerramento('turma-demo-6a').alunos.length, 3);
  assert.equal(s.verificarEncerramento('turma-demo-6a').podeEncerrar, false);
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    t.alunosLista[2].situacaoFinal = 'Aprovado';
  });
  assert.ok(s.verificarEncerramento('turma-demo-6a').podeEncerrar);
});

test('plano ausente ou professor sem atribuição impedem o encerramento', () => {
  const { s, mapa } = preparar();
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    delete t.aulasNecessarias;
  });
  assert.equal(s.verificarEncerramento('turma-demo-6a').podeEncerrar, false);
  assert.match(
    s.verificarEncerramento('turma-demo-6a').pendencias.join(' '),
    /quantidade de aulas/,
  );
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    t.aulasNecessarias = Object.fromEntries(Object.keys(t.professores).map((d) => [d, 2]));
    t.professores = {};
  });
  assert.match(
    s.verificarEncerramento('turma-demo-6a').pendencias.join(' '),
    /responsável não informado/,
  );
});

test('aulas duplicadas, futuras, incompletas ou de outra escola, turma, ano ou professor não quitam o plano', () => {
  const { s, mapa } = preparar();
  const aulas = JSON.parse(mapa.get(CHAVES.aulas));
  const removida = aulas.find((a) => a.turmaId === 'turma-demo-6a');
  const restante = aulas.filter((a) => a.id !== removida.id);
  const existente = restante.find(
    (a) => a.turmaId === removida.turmaId && a.materia === removida.materia,
  );
  const invalidas = [
    { turmaId: 'outra' },
    { escolaId: 'outra' },
    { ano: 2025 },
    { professorId: 'outro' },
    { data: '2026-12-31' },
    { conteudo: '' },
    { data: '2026-02-30' },
    { fim: '00:00' },
    { situacao: 'Cancelada' },
  ].map((mais, i) => ({ ...removida, ...mais, id: `invalida-${i}` }));
  mapa.set(
    CHAVES.aulas,
    JSON.stringify([...restante, ...invalidas, existente, { ...existente, id: 'duplicada' }]),
  );
  const resultado = s.verificarEncerramento('turma-demo-6a');
  assert.equal(resultado.podeEncerrar, false);
  assert.equal(resultado.aulas.find((a) => a.disciplina === removida.materia).ministradas, 1);
});

test('exemplos são preparados uma vez e não sobrescrevem resultados ou alunos alterados', () => {
  const { s, mapa } = preparar();
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    t.alunosLista[0].situacaoFinal = 'Em avaliação';
  });
  const antes = new Map(mapa);
  s.prepararExemplosEncerramento();
  assert.deepEqual(mapa, antes);
  const outro = preparar(false);
  alterarTurma(outro.mapa, 'turma-demo-6a', (t) => {
    t.alunosLista.push('Aluno incluído manualmente');
  });
  outro.s.prepararExemplosEncerramento();
  assert.equal(outro.s.obter('turma-demo-6a').exemploEncerramento, undefined);
  const legado = preparar(false);
  alterarTurma(legado.mapa, 'turma-demo-6a', (t) => {
    t.alunosLista[0] = { nome: t.alunosLista[0], situacao: 'Reprovado' };
  });
  legado.s.prepararExemplosEncerramento();
  assert.equal(legado.s.obter('turma-demo-6a').exemploEncerramento, undefined);
  assert.equal(legado.s.obter('turma-demo-6a').alunosLista[0].situacao, 'Reprovado');
});

test('mudança de unidade e dados inválidos bloqueiam a verificação sem encerrar turmas', () => {
  const { s, mapa } = preparar();
  alterarTurma(mapa, 'turma-demo-6a', (t) => {
    t.escolaId = 'outra';
  });
  assert.throws(() => s.verificarEncerramento('turma-demo-6a'), /unidade escolar/);
  mapa.set(CHAVES.aulas, '{inválido');
  assert.throws(() => s.encerrarTurma('turma-demo-6b'), /indisponíveis/);
  assert.equal(mapa.get(CHAVES.aulas), '{inválido');
});

test('falha na gravação dos exemplos desfaz a inclusão das aulas e mantém as turmas', () => {
  const { s, mapa, local } = preparar(false);
  const antes = new Map(mapa);
  const gravar = local.setItem;
  let falhou = false;
  local.setItem = (chave, valor) => {
    if (chave === CHAVES.turmas && !falhou) {
      falhou = true;
      throw new Error('quota');
    }
    gravar(chave, valor);
  };
  assert.throws(() => s.prepararExemplosEncerramento(), /Não foi possível preparar/);
  assert.deepEqual(mapa, antes);
});
