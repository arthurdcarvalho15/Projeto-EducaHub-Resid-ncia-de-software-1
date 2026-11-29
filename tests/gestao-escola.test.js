import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {
  criarGestaoEscola,
  anoTurma,
  alunosMatriculados,
  CHAVE_DESIGNACOES,
} from '../assets/js/services/gestao-escola.js';
import { CHAVES } from '../assets/js/services/prototipo.js';
const escolas = [
  {
    id: 'escola-rede-1',
    nome: 'Escola demonstrativa',
    etapas: ['Ensino Fundamental — Anos Finais'],
    turnos: ['Matutino', 'Vespertino'],
  },
  { id: 'outra', nome: 'Outra escola', etapas: ['Ensino Médio'] },
];
const anos = {
  anos: [
    { ano: 2025, situacao: 'Encerrado' },
    { ano: 2026, situacao: 'Em andamento' },
    { ano: 2027, situacao: 'Planejado' },
    { ano: 2028, situacao: 'Planejado', habilitado: false },
  ],
  ativo: 2026,
};
const dados = (mais = {}) => ({
  nome: '6º ano C',
  ano: 2026,
  etapa: 'Ensino Fundamental — Anos Finais',
  serie: '6º ano',
  turno: 'Manhã',
  capacidade: 40,
  sala: 'Sala 3',
  situacao: 'Ativa',
  ...mais,
});
function preparar(iniciais = {}, escolaId = 'escola-rede-1') {
  const mapa = new Map(
    Object.entries({ [CHAVES.ano]: anos, [CHAVES.turmas]: [], ...iniciais }).map(([k, v]) => [
      k,
      JSON.stringify(v),
    ]),
  );
  const sessaoMapa = new Map([['educahub:sessao', JSON.stringify({ escolaId })]]);
  const local = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
  const sessao = { getItem: (k) => sessaoMapa.get(k) ?? null };
  let id = 0;
  const opcoes = { local, sessao, escolas, uuid: () => `id-${++id}`, hoje: () => '2026-11-29' };
  return {
    s: criarGestaoEscola(opcoes),
    mapa,
    local,
    sessaoMapa,
    reabrir: () => criarGestaoEscola(opcoes),
  };
}
const docente = {
  id: 'p1',
  nome: 'Docente fictício',
  matricula: 'DEMO01',
  disciplinas: ['Matemática', 'Física'],
  situacaoFuncional: 'Ativo',
  cpf: 'DADO-PRIVADO',
  rg: 'PRIVADO',
  documentos: { cpf: 'Conferido' },
};
const designacao = (mais = {}) => ({
  id: 'd1',
  professorId: 'p1',
  escolaId: 'escola-rede-1',
  disciplinaId: 'Matemática',
  ano: 2026,
  cargaHoraria: 20,
  inicio: '2026-02-01',
  fim: '2026-12-18',
  situacao: 'Ativa',
  ...mais,
});
const comDocentes = () => ({
  [CHAVES.professores]: [docente],
  [CHAVE_DESIGNACOES]: [designacao()],
});

test('criação válida pertence à escola da sessão e preserva ID na edição e recarga', () => {
  const { s, reabrir, mapa } = preparar();
  const t = s.salvarTurma(dados());
  assert.ok(t.id);
  assert.equal(t.escolaId, 'escola-rede-1');
  assert.equal(t.anoLetivoId, '2026');
  assert.equal(t.alunos, 0);
  assert.deepEqual(t.professores, {});
  assert.deepEqual(t.horarios, []);
  s.salvarTurma(dados({ capacidade: 35, sala: 'Sala 4' }), t.id);
  assert.equal(s.turmas().length, 1);
  assert.equal(reabrir().turmas()[0].id, t.id);
  assert.equal(mapa.has(CHAVES.aulas), false);
  assert.equal(mapa.has('educahub:alunos:v1'), false);
});
test('campos obrigatórios e capacidades zero, negativa, decimal ou não numérica são recusados', () => {
  for (const invalido of [
    { nome: '' },
    { ano: '' },
    { etapa: '' },
    { serie: '' },
    { turno: '' },
    { capacidade: 0 },
    { capacidade: -1 },
    { capacidade: 20.5 },
    { capacidade: 'x' },
  ]) {
    const { s } = preparar();
    assert.throws(() => s.salvarTurma(dados(invalido)));
    assert.deepEqual(s.turmas(), []);
  }
});
test('duplicidade normalizada respeita escola, ano, etapa, série, identificação e turno', () => {
  const { s } = preparar();
  s.salvarTurma(dados());
  assert.throws(() => s.salvarTurma(dados({ nome: ' 6º ANO C ' })), /Já existe/);
  assert.ok(s.salvarTurma(dados({ nome: '6º ano D' })));
  assert.ok(s.salvarTurma(dados({ ano: 2027 })));
  assert.ok(s.salvarTurma(dados({ turno: 'Tarde' })));
  assert.equal(s.turmas().length, 4);
});
test('oferta de ensino e turnos existentes limitam novas turmas sem alterar a escola', () => {
  const { s, mapa } = preparar();
  assert.throws(() => s.salvarTurma(dados({ etapa: 'Ensino Médio', serie: '1ª série' })), /oferta/);
  assert.throws(() => s.salvarTurma(dados({ turno: 'Noite' })), /turno ofertado/);
  assert.equal(mapa.has('educahub:secretaria:escolas'), false);
});
test('anos futuros habilitados aceitam turma e períodos encerrados ou desabilitados não aceitam', () => {
  const { s, mapa } = preparar();
  assert.ok(s.salvarTurma(dados({ ano: 2027 })));
  for (const ano of [2025, 2028, 2030])
    assert.throws(() => s.salvarTurma(dados({ ano })), /ano letivo/);
  assert.equal(mapa.get(CHAVES.ano), JSON.stringify(anos));
});
test('estrutura antiga de anos numéricos e ausência de configuração usam representação mínima', () => {
  const { s, mapa } = preparar({ [CHAVES.ano]: { anos: [2025, 2026, 2027], ativo: 2026 } });
  assert.deepEqual(
    s.anos().map((a) => a.situacao),
    ['Encerrado', 'Em andamento', 'Planejado'],
  );
  mapa.delete(CHAVES.ano);
  assert.deepEqual(
    s.anos().map((a) => a.ano),
    [2026],
  );
  assert.equal(mapa.has(CHAVES.ano), false);
});
test('turmas de outras escolas não são consultadas nem editadas nem encerradas', () => {
  const outra = { ...dados(), id: 'outra-turma', escolaId: 'outra', alunosLista: [] };
  const { s, mapa } = preparar({ [CHAVES.turmas]: [outra] });
  assert.deepEqual(s.turmas(), []);
  assert.throws(() => s.obter(outra.id), /unidade escolar/);
  assert.throws(() => s.salvarTurma(dados(), outra.id));
  assert.throws(() => s.encerrarTurma(outra.id));
  assert.throws(() => s.salvarTurma(dados({ escolaId: 'outra' })));
  assert.equal(mapa.get(CHAVES.turmas), JSON.stringify([outra]));
});
test('sessão sem escola usa unidade demonstrativa; escola explícita desconhecida não recebe fallback', () => {
  const { s, sessaoMapa } = preparar();
  sessaoMapa.delete('educahub:sessao');
  assert.equal(s.contexto().demonstracao, true);
  sessaoMapa.set('educahub:sessao', JSON.stringify({ escolaId: 'inexistente' }));
  assert.throws(() => s.turmas(), /unidade escolar ativa/);
});
test('ocupação é calculada pelo cadastro efetivo, ignora solicitações e deduplica IDs', () => {
  const t = {
    alunos: 100,
    alunosLista: [
      'Antigo',
      { id: 'a', nome: 'Efetivo', situacao: 'Matriculado' },
      { id: 'a', nome: 'Efetivo', situacao: 'Matriculado' },
      { id: 'b', nome: 'Pré', solicitacao: { protocolo: 'TESTE' } },
      { id: 'c', nome: 'Pendente', situacao: 'Em análise' },
    ],
  };
  assert.equal(alunosMatriculados(t).length, 2);
  const { s, mapa } = preparar();
  const turma = s.salvarTurma(dados());
  const registros = JSON.parse(mapa.get(CHAVES.turmas));
  registros[0].alunosLista = t.alunosLista;
  mapa.set(CHAVES.turmas, JSON.stringify(registros));
  assert.throws(() => s.salvarTurma(dados({ capacidade: 1 }), turma.id), /inferior/);
  s.salvarTurma(dados({ capacidade: 2 }), turma.id);
  assert.equal(s.turmas()[0].alunos, 2);
  const legado = preparar({
    [CHAVES.turmas]: [
      {
        ...dados(),
        id: 'legado-array',
        escolaId: 'escola-rede-1',
        alunos: [{ id: 'aluno-original', nome: 'Original' }],
      },
    ],
  });
  legado.s.adicionarAluno('legado-array', 'Novo aluno');
  assert.equal(alunosMatriculados(legado.s.obter('legado-array')).length, 2);
  assert.equal(legado.s.obter('legado-array').alunosLista[0].id, 'aluno-original');
});
test('ano ausente permanece indefinido; regularização sem vínculos mantém ID', () => {
  const legado = {
    id: 'antiga',
    escolaId: 'escola-rede-1',
    nome: '6º ano C',
    turno: 'Manhã',
    alunosLista: [],
    professores: {},
    horarios: [],
  };
  const { s } = preparar({ [CHAVES.turmas]: [legado] });
  assert.equal(anoTurma(s.turmas()[0]), null);
  s.salvarTurma(dados(), legado.id);
  assert.equal(s.turmas()[0].id, legado.id);
  assert.equal(anoTurma(s.turmas()[0]), 2026);
});
test('registros sem escola não são atribuídos arbitrariamente nem expostos como turmas da sessão', () => {
  const legado = { id: 'sem-escola', nome: 'Turma antiga sem unidade', alunos: 30 };
  const { s, mapa } = preparar({ [CHAVES.turmas]: [legado] });
  assert.equal(s.pendencias(), 1);
  assert.deepEqual(s.turmas(), []);
  assert.equal(mapa.get(CHAVES.turmas), JSON.stringify([legado]));
});
test('migração aditiva de IDs reutiliza identificador das tasks do professor e preserva ano ausente', () => {
  const { s, reabrir } = preparar({
    [CHAVES.turmas]: [{ ...dados(), escolaId: 'escola-rede-1', alunosLista: [] }],
    'educahub:professor:identificadores:v1': { 'turma:2026:6º ano C': 'id-historico' },
  });
  assert.equal(s.turmas()[0].id, 'id-historico');
  assert.equal(reabrir().turmas()[0].id, 'id-historico');
});
test('edição estrutural com alunos, horários, aulas ou notas é bloqueada sem apagar histórico', () => {
  const { s, mapa } = preparar();
  const t = s.salvarTurma(dados());
  const aulas = [{ id: 'a1', turmaId: t.id, ano: 2026, conteudo: 'Histórico' }],
    notas = [{ turmaId: t.id, nota: 8 }];
  mapa.set(CHAVES.aulas, JSON.stringify(aulas));
  mapa.set('educahub:notas:v1', JSON.stringify(notas));
  for (const mais of [{ ano: 2027 }, { nome: '6º ano E' }, { serie: '7º ano' }, { turno: 'Tarde' }])
    assert.throws(() => s.salvarTurma(dados(mais), t.id), /vínculos acadêmicos/);
  s.salvarTurma(dados({ sala: 'Sala 5' }), t.id);
  assert.equal(mapa.get(CHAVES.aulas), JSON.stringify(aulas));
  assert.equal(mapa.get('educahub:notas:v1'), JSON.stringify(notas));
});
test('encerramento preserva histórico sem vínculos atuais; alunos ativos impedem', () => {
  const { s, mapa } = preparar();
  const t = s.salvarTurma(dados());
  mapa.set(CHAVES.aulas, JSON.stringify([{ turmaId: t.id, conteudo: 'Histórico' }]));
  s.encerrarTurma(t.id);
  assert.equal(s.turmas()[0].situacao, 'Encerrada');
  assert.equal(s.referencias(t).length, 1);
  assert.throws(() => s.adicionarAluno(t.id, 'Nome'), /encerrado/);
  const outra = s.salvarTurma(dados({ nome: '6º ano D' }));
  s.adicionarAluno(outra.id, 'Aluno');
  assert.throws(() => s.encerrarTurma(outra.id), /vínculos/);
  assert.throws(() => s.salvarTurma(dados({ nome: '6º ano D', capacidade: 0 }), outra.id));
});
test('listagem de designações isola escola, ano, situação e dados pessoais', () => {
  const { s } = preparar({
    ...comDocentes(),
    [CHAVE_DESIGNACOES]: [
      designacao(),
      designacao({ id: 'd2', escolaId: 'outra' }),
      designacao({ id: 'd3', ano: 2027, inicio: '2027-02-01', fim: '2027-12-18' }),
      designacao({ id: 'd4', situacao: 'Encerrada', fim: '2026-03-01' }),
    ],
  });
  assert.equal(s.professores().length, 1);
  assert.equal(s.professores({ situacao: '' }).length, 3);
  assert.equal(s.professores({ situacao: 'Futura', ano: 2027 }).length, 1);
  assert.equal(s.professores({ situacao: 'Encerrada' }).length, 1);
  assert.equal(s.professores({ busca: 'DEMO01' }).length, 1);
  assert.equal(s.professores({ disciplina: 'Física' }).length, 0);
  for (const p of s.professores({ situacao: '' })) {
    for (const proibido of ['cpf', 'rg', 'documentos', 'endereco', 'contato'])
      assert.equal(proibido in p, false);
  }
});
test('professor com duas disciplinas mantém uma identidade e múltiplos vínculos profissionais', () => {
  const { s } = preparar({
    ...comDocentes(),
    [CHAVE_DESIGNACOES]: [designacao(), designacao({ id: 'd2', disciplinaId: 'Física' })],
  });
  const lista = s.professores();
  assert.equal(lista.length, 2);
  assert.equal(new Set(lista.map((p) => p.professorId)).size, 1);
  assert.deepEqual(
    lista.map((p) => p.cargaHoraria),
    [20, 20],
  );
});
test('atribuição válida usa IDs, respeita período e não altera o cadastro da Secretaria', () => {
  const { s, mapa } = preparar(comDocentes());
  const t = s.salvarTurma(dados());
  const cadastroAntes = mapa.get(CHAVES.professores),
    designacoesAntes = mapa.get(CHAVE_DESIGNACOES);
  s.atribuirProfessor(t.id, 'Matemática', 'd1');
  const atual = s.obter(t.id);
  assert.deepEqual(atual.professores.Matemática, {
    id: 'p1',
    nome: 'Docente fictício',
    professorId: 'p1',
    designacaoId: 'd1',
  });
  assert.equal(atual.designacoes.Matemática, 'd1');
  assert.equal(mapa.get(CHAVES.professores), cadastroAntes);
  assert.equal(mapa.get(CHAVE_DESIGNACOES), designacoesAntes);
});
test('escola, disciplina, futuro, encerramento ou professor inativo incompatíveis impedem atribuição', () => {
  for (const designacoes of [
    [designacao({ escolaId: 'outra' })],
    [designacao({ disciplinaId: 'Física' })],
    [designacao({ inicio: '2026-12-01' })],
    [designacao({ situacao: 'Encerrada' })],
    [designacao({ fim: '2026-02-28' })],
  ]) {
    const { s } = preparar({ ...comDocentes(), [CHAVE_DESIGNACOES]: designacoes });
    const t = s.salvarTurma(dados());
    assert.throws(() => s.atribuirProfessor(t.id, 'Matemática', 'd1'), /designação compatível/);
  }
  const { s } = preparar({
    ...comDocentes(),
    [CHAVES.professores]: [{ ...docente, situacaoFuncional: 'Inativo' }],
  });
  assert.equal(s.professores()[0].elegivel, false);
});
test('horários preservam regras de conflito e relacionam professor/designação/turma por ID', () => {
  const { s } = preparar(comDocentes());
  const t = s.salvarTurma(dados());
  s.atribuirProfessor(t.id, 'Matemática', 'd1');
  const horario = { dia: 'Segunda', inicio: '07:00', fim: '08:00', materia: 'Matemática' };
  s.salvarHorario(t.id, horario);
  assert.equal(s.obter(t.id).horarios[0].professorId, 'p1');
  assert.equal(s.obter(t.id).horarios[0].designacaoId, 'd1');
  assert.equal(s.cargaAcademica(s.professores()[0]), 1);
  assert.throws(() => s.salvarHorario(t.id, { ...horario, inicio: '07:30' }), /Conflito/);
  assert.throws(() => s.removerProfessor(t.id, 'Matemática'), /horários/);
  assert.throws(
    () => s.salvarHorario(t.id, { ...horario, inicio: '09:00', fim: '08:00' }),
    /horários/,
  );
});
test('nova distribuição não usa designação encerrada após atualização, mas preserva horários existentes', () => {
  const { s, mapa } = preparar(comDocentes());
  const t = s.salvarTurma(dados());
  s.atribuirProfessor(t.id, 'Matemática', 'd1');
  s.salvarHorario(t.id, { dia: 'Segunda', inicio: '07:00', fim: '08:00', materia: 'Matemática' });
  mapa.set(
    CHAVE_DESIGNACOES,
    JSON.stringify([designacao({ situacao: 'Encerrada', fim: '2026-11-20' })]),
  );
  assert.throws(
    () =>
      s.salvarHorario(t.id, { dia: 'Terça', inicio: '07:00', fim: '08:00', materia: 'Matemática' }),
    /designação compatível/,
  );
  assert.equal(s.obter(t.id).horarios.length, 1);
  assert.equal(s.professores({ situacao: 'Encerrada' }).length, 1);
});
test('adição e realocação respeitam capacidade, escola e ano sem modificar pré-matrículas', () => {
  const { s, mapa } = preparar({
    'educahub:alunos:v1': [{ cpf: 'CPF-TESTE', solicitacao: { protocolo: 'PRE' } }],
  });
  const a = s.salvarTurma(dados({ capacidade: 1 })),
    b = s.salvarTurma(dados({ nome: '6º ano D', capacidade: 1 })),
    c = s.salvarTurma(dados({ ano: 2027 }));
  s.adicionarAluno(a.id, 'Aluno');
  assert.throws(() => s.adicionarAluno(a.id, 'Outro'), /vagas/);
  assert.throws(() => s.realocar(a.id, c.id, [0]), /mesmo ano/);
  s.realocar(a.id, b.id, [0]);
  assert.equal(alunosMatriculados(s.obter(a.id)).length, 0);
  assert.equal(alunosMatriculados(s.obter(b.id)).length, 1);
  assert.equal(JSON.parse(mapa.get('educahub:alunos:v1'))[0].solicitacao.protocolo, 'PRE');
});
test('JSON corrompido e erro de quota não reinicializam registros nem simulam sucesso', () => {
  const { s, mapa, local } = preparar();
  mapa.set(CHAVES.turmas, 'inválido');
  assert.throws(() => s.turmas(), /indisponíveis/);
  assert.equal(mapa.get(CHAVES.turmas), 'inválido');
  mapa.set(CHAVES.turmas, '[]');
  local.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(() => s.salvarTurma(dados()), /Não foi possível salvar a turma/);
  assert.equal(mapa.get(CHAVES.turmas), '[]');
});
test('sessão muda de unidade sem permitir ação sobre formulário aberto de outra escola', () => {
  const { s, sessaoMapa } = preparar();
  const t = s.salvarTurma(dados());
  sessaoMapa.set('educahub:sessao', JSON.stringify({ escolaId: 'outra' }));
  assert.deepEqual(s.turmas(), []);
  assert.throws(() => s.salvarTurma(dados(), t.id), /unidade escolar/);
});
test('páginas preservam rotas, retiram cadastro direto e não carregam gerenciamento global de anos', async () => {
  for (const caminho of ['escola/turmas/index.html', 'escola/gestao-turmas/index.html']) {
    const html = await fs.readFile(new URL(`../${caminho}`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /id="(?:form-professor|abrir-professor|dialogo-professor)"/);
    assert.match(html, /gestao-academica.css/);
    assert.doesNotMatch(html, /src="\/assets\/js\/pages\/escola\/planejamento.js"/);
  }
});
test('consulta de aulas não revela históricos antigos sem escola e ano identificáveis', () => {
  const { s, mapa } = preparar();
  const t = s.salvarTurma(dados());
  mapa.set(
    CHAVES.aulas,
    JSON.stringify([
      { id: 'a1', turmaId: t.id, conteudo: 'Própria' },
      { id: 'a2', turma: t.nome, conteudo: 'Origem incerta' },
      { id: 'a3', turma: t.nome, escolaId: 'outra', ano: 2026, conteudo: 'Outra escola' },
    ]),
  );
  assert.deepEqual(
    s.registrosVisiveis(t).map((r) => r.id),
    ['a1'],
  );
  assert.throws(() => s.salvarTurma(dados({ nome: 'Mudança' }), t.id), /vínculos/);
});
test('cadastro legado apenas com contagem numérica não tem ocupação presumida nem capacidade reduzida', () => {
  const { s } = preparar({
    [CHAVES.turmas]: [{ ...dados(), id: 'legada', escolaId: 'escola-rede-1', alunos: 30 }],
  });
  assert.equal(alunosMatriculados(s.turmas()[0]).length, 0);
  assert.throws(() => s.salvarTurma(dados({ capacidade: 20 }), 'legada'), /lista de matrículas/);
  assert.throws(() => s.adicionarAluno('legada', 'Aluno'), /lista de matrículas/);
  assert.throws(() => s.encerrarTurma('legada'), /vínculos/);
});
