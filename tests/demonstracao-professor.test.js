import test from 'node:test';
import assert from 'node:assert/strict';
import { criarGestaoEscola } from '../assets/js/services/gestao-escola.js';
import { criarServicoProfessor, CHAVE_NOTAS } from '../assets/js/services/professor.js';
import { CHAVES } from '../assets/js/services/prototipo.js';

function preparar() {
  const dados = new Map();
  const local = {
    getItem: (chave) => dados.get(chave) ?? null,
    setItem: (chave, valor) => dados.set(chave, valor),
  };
  const sessao = { getItem: () => null };
  const escola = criarGestaoEscola({
    local,
    sessao,
    escolas: [{ id: 'escola-rede-1', nome: 'Escola fictícia' }],
    hoje: () => '2026-12-03',
  });
  escola.turmas();
  const criar = (opcoes = {}) =>
    criarServicoProfessor({
      local,
      sessao,
      perfilProfessor: true,
      agora: () => new Date('2026-12-03T15:00:00Z'),
      ...opcoes,
    });
  return { dados, local, criar, servico: criar() };
}

test('acessar a escola antes do professor mantém exemplos utilizáveis sem modificar cadastros', () => {
  const { dados, servico } = preparar();
  const turmasEscola = dados.get(CHAVES.turmas);
  assert.ok(JSON.parse(turmasEscola).length);
  const ctx = servico.contexto();
  assert.equal(ctx.demonstracao, true);
  assert.equal(ctx.professor.nome, 'Carlos Menezes');
  assert.equal(ctx.turmas.length, 3);
  assert.ok(ctx.turmas.every((turma) => turma.alunos.length && turma.horarios.length));
  assert.equal(servico.historico().length, 3);
  assert.ok(servico.historico().every((aula) => aula.exemplo && aula.alunos.length));
  assert.equal(dados.get(CHAVES.turmas), turmasEscola);
  assert.equal(dados.has(CHAVES.aulas), false);
  assert.equal(dados.has(CHAVE_NOTAS), false);
});

test('notas fictícias e novos lançamentos persistem ao reabrir após acessar a escola', () => {
  const { servico, criar, dados } = preparar();
  const filtro = {
    ano: 2026,
    turmaId: 'turma-demo-8b',
    disciplinaId: 'disc-matematica',
    periodo: '4',
  };
  const antes = servico.consultarNotas(filtro);
  assert.deepEqual(antes[0].notas, [6, 5.5, 7.2, null]);
  servico.salvarNotas(filtro, [{ alunoId: antes[0].id, valor: '8,5' }]);
  assert.deepEqual(criar().consultarNotas(filtro)[0].notas, [6, 5.5, 7.2, 8.5]);
  assert.equal(JSON.parse(dados.get(CHAVE_NOTAS)).length, 1);
});

test('aula de exemplo pode ser editada, sem duplicar o diário nem alterar outras aulas', () => {
  const { servico, criar, dados } = preparar();
  const antes = servico.historico();
  const original = antes[0];
  const entrada = {
    ...original,
    conteudo: 'Conteúdo fictício editado',
    alunos: original.alunos.map((a) => ({ ...a, presenca: 'presente' })),
  };
  assert.throws(() => servico.salvarAula({ ...entrada, id: undefined }), /Já existe uma aula/);
  servico.salvarAula(entrada);
  const depois = criar().historico();
  assert.equal(depois.length, antes.length);
  assert.equal(depois[0].id, original.id);
  assert.equal(depois[0].conteudo, entrada.conteudo);
  assert.ok(depois[0].alunos.every((a) => a.presenca === 'presente'));
  assert.deepEqual(depois.slice(1), antes.slice(1));
  assert.equal(JSON.parse(dados.get(CHAVES.aulas)).length, 1);
});

test('chamada sugere data letiva com aula disponível e persiste nova aula no diário', () => {
  const { criar, dados } = preparar();
  const servico = criar({ agora: () => new Date('2026-11-28T15:00:00Z') });
  const data = servico.sugerirDataAula();
  assert.equal(data, '2026-11-27');
  const horario = servico.horariosNaData(data).horarios[0];
  const turma = servico.contexto().turmas.find((t) => t.id === horario.turmaId);
  const nova = servico.salvarAula({
    ano: turma.ano,
    turmaId: turma.id,
    disciplinaId: horario.disciplinaId,
    horarioId: horario.id,
    data,
    conteudo: 'Revisão fictícia de geometria',
    alunos: turma.alunos.map((aluno, i) => ({
      id: aluno.id,
      presenca: i === 0 ? 'falta' : 'presente',
    })),
  });
  assert.equal(criar().historico().length, 4);
  assert.equal(
    criar()
      .historico()
      .find((aula) => aula.id === nova.id).alunos[0].presenca,
    'falta',
  );
  assert.equal(JSON.parse(dados.get(CHAVES.aulas)).length, 1);
});

test('vínculos existentes com professorId e anoLetivo prevalecem sobre os exemplos', () => {
  const { dados, servico } = preparar();
  dados.set(
    CHAVES.turmas,
    JSON.stringify([
      {
        id: 'turma-vinculada',
        nome: 'Turma local',
        anoLetivo: 2027,
        professores: { Matemática: { professorId: 'prof-carlos-menezes', nome: 'Carlos Menezes' } },
        alunosLista: [{ id: 'aluno-local', nome: 'Aluno local' }],
        horarios: [],
      },
    ]),
  );
  const ctx = servico.contexto();
  assert.equal(ctx.demonstracao, false);
  assert.equal(ctx.turmas[0].ano, 2027);
  assert.deepEqual(
    ctx.turmas.map((t) => t.id),
    ['turma-vinculada'],
  );
  assert.deepEqual(servico.historico(), []);
});

test('professor cadastrado sem vínculos e armazenamento corrompido não recebem exemplos de Carlos', () => {
  const { dados, criar, servico } = preparar();
  dados.set(CHAVES.professores, JSON.stringify([{ id: 'outro', nome: 'Outra docente' }]));
  const outro = criar({ sessao: { getItem: () => JSON.stringify({ professorId: 'outro' }) } });
  assert.deepEqual(outro.contexto().turmas, []);
  assert.equal(outro.contexto().professor.id, 'outro');
  assert.equal(outro.contexto().demonstracao, false);
  dados.set(CHAVES.turmas, '{inválido');
  assert.throws(() => servico.contexto());
  assert.equal(dados.get(CHAVES.turmas), '{inválido');
});
