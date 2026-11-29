import test from 'node:test';
import assert from 'node:assert/strict';
import { criarServicoDocentes, DOCUMENTOS } from '../assets/js/services/docentes-secretaria.js';
import { criarGestaoEscola, alunosMatriculados } from '../assets/js/services/gestao-escola.js';
import { criarServicoProfessor } from '../assets/js/services/professor.js';
import { concluirSolicitacao } from '../assets/js/services/solicitacoes.js';
import { carregarOfertas } from '../assets/js/services/ofertas-escolares.js';
import { CHAVES } from '../assets/js/services/prototipo.js';

function preparar() {
  const mapa = new Map([
    [CHAVES.turmas, '[]'],
    [CHAVES.ano, JSON.stringify({ anos: [2026, 2027], ativo: 2026 })],
  ]);
  const local = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
  const escolas = [
    { id: 'escola-rede-1', nome: 'E. E. Jardim das Mangabeiras', municipio: 'Aracaju' },
    {
      id: 'escola-rede-2',
      nome: 'Colégio Estadual Rio Sergipe',
      municipio: 'Nossa Senhora do Socorro',
    },
  ];
  const secretaria = criarServicoDocentes({
    local,
    escolas: () => escolas,
    hoje: () => '2026-11-29',
  });
  const escola = criarGestaoEscola({
    local,
    escolas,
    hoje: () => '2026-11-29',
    sessao: { getItem: () => JSON.stringify({ escolaId: 'escola-rede-1' }) },
  });
  return { mapa, local, escolas, secretaria, escola };
}
const dadosProfessor = {
  nome: 'Docente de Integração Fictício',
  cpf: '52998224725',
  rg: 'DEMONSTRACAO',
  nascimento: '1990-04-20',
  telefone: '79999990000',
  email: 'integracao@example.test',
  cep: '49000000',
  municipio: 'Aracaju',
  endereco: 'Rua fictícia, 1',
  matricula: 'DEMO-INTEGRACAO',
  formacao: 'Licenciatura',
  instituicao: 'Instituição fictícia',
  disciplinas: ['Matemática'],
  vinculo: 'Efetivo',
  cargaHoraria: 40,
  ingresso: '2020-02-01',
  situacaoFuncional: 'Ativo',
  documentos: Object.fromEntries(DOCUMENTOS.map(([id]) => [id, 'Conferido'])),
};
const dadosTurma = {
  nome: '6º ano Integração',
  ano: 2026,
  etapa: 'Ensino Fundamental — Anos Finais',
  serie: '6º ano',
  turno: 'Manhã',
  capacidade: 30,
  situacao: 'Ativa',
};

test('Secretaria → escola → professor preserva os mesmos IDs para designação, aula, frequência e nota', () => {
  const { secretaria, escola, local, mapa, escolas } = preparar();
  const p = secretaria.salvarProfessor(dadosProfessor);
  const d = secretaria.salvarDesignacao({
    professorId: p.id,
    escolaId: escolas[0].id,
    disciplinaId: 'Matemática',
    ano: 2026,
    cargaHoraria: 20,
    inicio: '2026-02-01',
    fim: '2026-12-18',
  });
  secretaria.salvarDesignacao({ ...d, escolaId: escolas[1].id });
  assert.equal(escola.professores().length, 1);
  assert.equal(escola.professores()[0].cargaHoraria, 20);
  const turma = escola.salvarTurma(dadosTurma);
  escola.atribuirProfessor(turma.id, 'Matemática', d.id);
  assert.throws(() => secretaria.encerrar(d.id, '2026-11-28'), /vínculos acadêmicos ativos/);
  escola.salvarHorario(turma.id, {
    dia: 'Sexta',
    inicio: '07:00',
    fim: '07:50',
    materia: 'Matemática',
  });
  escola.adicionarAluno(turma.id, 'Aluno fictício de integração');
  const docente = criarServicoProfessor({
    local,
    sessao: { getItem: () => JSON.stringify({ professorId: p.id }) },
    agora: () => new Date('2026-11-29T12:00:00Z'),
  });
  const ctx = docente.contexto();
  assert.equal(ctx.turmas.length, 1);
  assert.equal(ctx.turmas[0].id, turma.id);
  assert.equal(ctx.turmas[0].alunos.length, 1);
  const h = docente.horariosNaData('2026-11-27').horarios[0];
  assert.ok(h);
  const filtro = {
    ano: 2026,
    turmaId: turma.id,
    disciplinaId: ctx.turmas[0].disciplinas[0].id,
    periodo: '1',
  };
  const aula = docente.salvarAula({
    ...filtro,
    data: '2026-11-27',
    horarioId: h.id,
    conteudo: 'Conteúdo fictício de integração',
    alunos: ctx.turmas[0].alunos.map((a) => ({ id: a.id, presenca: 'presente' })),
  });
  docente.salvarNotas(filtro, [{ alunoId: ctx.turmas[0].alunos[0].id, valor: '8,5' }]);
  assert.equal(docente.consultarNotas(filtro)[0].notas[0], 8.5);
  assert.equal(escola.registrosVisiveis(escola.obter(turma.id))[0].id, aula.id);
  assert.equal(aula.alunos[0].id, ctx.turmas[0].alunos[0].id);
  assert.equal(aula.alunos[0].presenca, 'presente');
  const historicoAulas = mapa.get(CHAVES.aulas),
    historicoNotas = mapa.get('educahub:notas:v1');
  escola.salvarTurma({ ...dadosTurma, capacidade: 35, sala: 'Sala de teste' }, turma.id);
  assert.equal(mapa.get(CHAVES.aulas), historicoAulas);
  assert.equal(mapa.get('educahub:notas:v1'), historicoNotas);
  assert.equal(secretaria.professores().length, 1);
  assert.equal(secretaria.designacoes().length, 2);
  const outra = criarGestaoEscola({
    local,
    escolas,
    hoje: () => '2026-11-29',
    sessao: { getItem: () => JSON.stringify({ escolaId: escolas[1].id }) },
  });
  assert.equal(outra.professores().length, 1);
  assert.deepEqual(outra.turmas(), []);
  assert.throws(() => outra.obter(turma.id), /unidade escolar/);
});

test('pré-matrícula integrada mantém oferta e comprovante sem ocupar turma ou criar vínculo acadêmico', (t) => {
  const { local, escola, mapa } = preparar();
  const anterior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: local });
  t.after(() => {
    if (anterior) Object.defineProperty(globalThis, 'localStorage', anterior);
    else delete globalThis.localStorage;
  });
  const turma = escola.salvarTurma(dadosTurma);
  const antes = mapa.get(CHAVES.turmas);
  const ofertas = carregarOfertas(new Date('2026-11-29T12:00:00Z'));
  assert.deepEqual(ofertas.anos, [2026, 2027]);
  const solicitacao = concluirSolicitacao(
    {
      cpf: '11144477735',
      nome: 'Aluno Fictício de Pré-Matrícula',
      selecao: {
        anoLetivo: 2026,
        serie: 'fundamental-6',
        municipioEscola: 'Aracaju',
        escola: 'jardim-mangabeiras',
        turno: 'Matutino',
      },
    },
    new Date('2026-11-29T12:00:00Z'),
  );
  assert.equal(solicitacao.status, 'analise');
  assert.equal(solicitacao.escolar.escola, 'E. E. Jardim das Mangabeiras');
  assert.equal(solicitacao.escolar.anoLetivo, 2026);
  assert.ok(solicitacao.protocolo);
  assert.equal(mapa.get(CHAVES.turmas), antes);
  assert.equal(alunosMatriculados(escola.obter(turma.id)).length, 0);
  assert.equal(mapa.has(CHAVES.aulas), false);
  assert.equal(mapa.has('educahub:notas:v1'), false);
});
