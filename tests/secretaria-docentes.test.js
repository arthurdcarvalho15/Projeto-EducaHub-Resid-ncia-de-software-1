import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {
  criarServicoDocentes,
  DOCUMENTOS,
  CHAVE_DESIGNACOES,
  elegivel,
  situacaoDocumental,
} from '../assets/js/services/docentes-secretaria.js';
import { CHAVES } from '../assets/js/services/prototipo.js';

const escolas = [
  { id: 'a', nome: 'Escola A', municipio: 'Aracaju', diretoria: 'DEA' },
  { id: 'b', nome: 'Escola B', municipio: 'Lagarto', diretoria: 'DRE 02' },
  { id: 'c', nome: 'Escola C', municipio: 'Aracaju', diretoria: 'DEA' },
];
const documentos = () => Object.fromEntries(DOCUMENTOS.map(([id]) => [id, 'Conferido']));
const cadastro = (mais = {}) => ({
  nome: 'Docente Fictício',
  cpf: '529.982.247-25',
  rg: 'FICTICIO',
  nascimento: '1990-04-20',
  telefone: '(79) 99999-0000',
  email: 'docente@example.test',
  cep: '49000-000',
  municipio: 'Aracaju',
  endereco: 'Rua de demonstração, 1',
  matricula: 'DEMO001',
  formacao: 'Licenciatura',
  instituicao: 'Instituição fictícia',
  disciplinas: ['Matemática', 'Física'],
  vinculo: 'Efetivo',
  cargaHoraria: 40,
  ingresso: '2020-02-01',
  diretoria: 'DEA',
  situacaoFuncional: 'Ativo',
  documentos: documentos(),
  ...mais,
});
function preparar(iniciais = {}) {
  const mapa = new Map(Object.entries(iniciais).map(([k, v]) => [k, JSON.stringify(v)]));
  const local = { getItem: (k) => mapa.get(k) ?? null, setItem: (k, v) => mapa.set(k, v) };
  let contador = 0;
  const opcoes = {
    local,
    escolas: () => escolas,
    hoje: () => '2026-11-29',
    uuid: () => `id-${++contador}`,
  };
  const s = criarServicoDocentes(opcoes);
  return { s, mapa, local, reabrir: () => criarServicoDocentes(opcoes) };
}
const designacao = (professorId, mais = {}) => ({
  professorId,
  escolaId: 'a',
  disciplinaId: 'Matemática',
  ano: 2026,
  cargaHoraria: 20,
  inicio: '2026-02-01',
  fim: '2026-12-18',
  ...mais,
});

test('cadastro válido é único, persistente e independente de designação', () => {
  const { s, reabrir, mapa } = preparar();
  const p = s.salvarProfessor(cadastro());
  assert.ok(p.id);
  assert.equal(p.cpf, '52998224725');
  assert.equal(situacaoDocumental(p), 'Regular');
  assert.deepEqual(reabrir().professores(), [p]);
  assert.deepEqual(s.designacoes(), []);
  assert.equal(mapa.has(CHAVE_DESIGNACOES), false);
  assert.equal(mapa.has(CHAVES.turmas), false);
});

test('exemplos de professores possuem dados válidos e permitem salvar designações', () => {
  const { s, reabrir } = preparar();
  assert.equal(s.prepararExemplos(), 3);
  const exemplos = s.professores();
  assert.equal(exemplos.length, 3);
  for (const professor of exemplos) {
    assert.equal(professor.origem, 'demonstracao');
    assert.ok(elegivel(professor));
    s.salvarProfessor(professor, professor.id);
    const vinculo = s.salvarDesignacao(
      designacao(professor.id, {
        disciplinaId: professor.disciplinas[0],
      }),
    );
    assert.equal(vinculo.professorId, professor.id);
  }
  assert.equal(reabrir().prepararExemplos(), 0);
  assert.equal(reabrir().professores().length, 3);
  assert.equal(reabrir().designacoes().length, 3);
});

test('exemplos preservam cadastros com o mesmo CPF e não restauram professores inativados', () => {
  const { s, mapa } = preparar();
  const existente = s.salvarProfessor(cadastro({ nome: 'Servidor já cadastrado' }));
  assert.equal(s.prepararExemplos(), 2);
  assert.deepEqual(
    s.professores().find((p) => p.id === existente.id),
    existente,
  );
  const exemplo = s.professores().find((p) => p.origem === 'demonstracao');
  s.inativar(exemplo.id);
  const antes = mapa.get(CHAVES.professores);
  assert.equal(s.prepararExemplos(), 0);
  assert.equal(mapa.get(CHAVES.professores), antes);
  assert.equal(s.professores().find((p) => p.id === exemplo.id).situacaoFuncional, 'Inativo');
  assert.equal(mapa.has(CHAVE_DESIGNACOES), false);
  assert.equal(mapa.has(CHAVES.turmas), false);
});

test('falha de armazenamento ou dados inválidos não são sobrescritos ao preparar exemplos', () => {
  const { s, mapa, local } = preparar();
  mapa.set(CHAVES.professores, '{inválido');
  assert.throws(() => s.prepararExemplos(), /inválidos/);
  assert.equal(mapa.get(CHAVES.professores), '{inválido');
  mapa.set(CHAVES.professores, '[]');
  local.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(() => s.prepararExemplos(), /Não foi possível preparar/);
  assert.equal(mapa.get(CHAVES.professores), '[]');
});

test('servidor não docente salva cargo sem disciplinas e mantém o cargo ao editar e recarregar', () => {
  const { s, reabrir, mapa } = preparar();
  const servidor = s.salvarProfessor(
    cadastro({ cargo: 'Auxiliar administrativo', disciplinas: [] }),
  );
  assert.equal(servidor.cargo, 'Auxiliar administrativo');
  assert.deepEqual(servidor.disciplinas, []);
  assert.equal(elegivel(servidor), false);
  assert.throws(() => s.salvarDesignacao(designacao(servidor.id)), /não está disponível/);
  s.salvarProfessor(cadastro({ nome: 'Servidor atualizado', disciplinas: [] }), servidor.id);
  assert.equal(reabrir().professores()[0].cargo, 'Auxiliar administrativo');
  assert.equal(reabrir().professores()[0].nome, 'Servidor atualizado');
  assert.equal(mapa.has(CHAVE_DESIGNACOES), false);
});

test('cargo docente mantém a exigência de disciplinas e os cadastros anteriores continuam compatíveis', () => {
  const { s } = preparar();
  assert.throws(
    () => s.salvarProfessor(cadastro({ cargo: 'Professor', disciplinas: [] })),
    /disciplina/,
  );
  const docente = s.salvarProfessor(cadastro());
  assert.equal(docente.cargo, 'Professor');
  assert.ok(elegivel(docente));
});

test('cargo vazio ou acima do limite impede escrita sem alterar os cadastros', () => {
  const { s } = preparar();
  for (const cargo of ['', '   ', 'a'.repeat(81)])
    assert.throws(() => s.salvarProfessor(cadastro({ cargo })), /cargo/);
  assert.deepEqual(s.professores(), []);
});

test('troca para cargo não docente preserva designações ativas até o tratamento do vínculo', () => {
  const { s, mapa } = preparar();
  const docente = s.salvarProfessor(cadastro({ cargo: 'Professor' }));
  s.salvarDesignacao(designacao(docente.id));
  const antes = mapa.get(CHAVES.professores);
  assert.throws(
    () => s.salvarProfessor(cadastro({ cargo: 'Porteiro', disciplinas: [] }), docente.id),
    /designações ativas/,
  );
  assert.equal(mapa.get(CHAVES.professores), antes);
  assert.equal(s.designacoes().length, 1);
});
test('validação de obrigatórios, CPF, e-mail, telefone, CEP, datas, disciplina e carga impede gravação', () => {
  const erros = [
    { nome: '' },
    { cpf: '11111111111' },
    { cpf: '52998224724' },
    { email: 'invalido' },
    { telefone: '123' },
    { cep: '12' },
    { nascimento: '2027-01-01' },
    { nascimento: '2026-02-30' },
    { ingresso: '1980-01-01' },
    { disciplinas: [] },
    { disciplinas: ['Desconhecida'] },
    { cargaHoraria: 0 },
    { cargaHoraria: -1 },
    { cargaHoraria: 'x' },
    { vinculo: 'Outro' },
  ];
  for (const erro of erros) {
    const { s } = preparar();
    assert.throws(() => s.salvarProfessor(cadastro(erro)));
    assert.deepEqual(s.professores(), []);
  }
});
test('CPF sem máscara e matrícula com caixa/espaços diferentes não duplicam', () => {
  const { s } = preparar();
  s.salvarProfessor(cadastro());
  assert.throws(
    () => s.salvarProfessor(cadastro({ cpf: '52998224725', matricula: 'OUTRA' })),
    /CPF/,
  );
  assert.throws(
    () => s.salvarProfessor(cadastro({ cpf: '11144477735', matricula: ' demo001 ' })),
    /matrícula/,
  );
  assert.equal(s.professores().length, 1);
});
test('pendências documentais, documentos condicionais e matrícula pendente são independentes', () => {
  const { s } = preparar();
  let p = s.salvarProfessor(cadastro({ documentos: {} }));
  assert.equal(situacaoDocumental(p), 'Pendente');
  assert.equal(elegivel(p), false);
  assert.throws(() => s.salvarDesignacao(designacao(p.id)), /não está disponível/);
  p = s.salvarProfessor(
    cadastro({ documentos: { ...documentos(), militar: 'Não se aplica' } }),
    p.id,
  );
  assert.equal(elegivel(p), true);
  assert.throws(
    () =>
      s.salvarProfessor(cadastro({ documentos: { ...documentos(), cpf: 'Não se aplica' } }), p.id),
    /condicionais/,
  );
  p = s.salvarProfessor(cadastro({ matricula: '' }), p.id);
  assert.equal(p.situacaoFuncional, 'Cadastro pendente');
  assert.equal(situacaoDocumental(p), 'Regular');
  assert.equal(elegivel(p), false);
});
test('documento apresentado ainda aguarda conferência', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro({ documentos: { ...documentos(), aso: 'Apresentado' } }));
  assert.equal(situacaoDocumental(p), 'Pendente');
});
test('contrato temporário exige término válido e restringe a vigência da designação', () => {
  const { s } = preparar();
  assert.throws(
    () => s.salvarProfessor(cadastro({ vinculo: 'Temporário' })),
    /contrato temporário/,
  );
  const p = s.salvarProfessor(cadastro({ vinculo: 'Temporário', fimContrato: '2026-06-30' }));
  assert.throws(() => s.salvarDesignacao(designacao(p.id)), /contrato/);
  assert.ok(s.salvarDesignacao(designacao(p.id, { fim: '2026-06-30' })).id);
});
test('edição preserva ID, propriedades antigas, vínculos e registros acadêmicos', () => {
  const iniciais = {
    [CHAVES.aulas]: [{ id: 'aula-antiga' }],
    'educahub:notas:v1': [{ id: 'nota-antiga' }],
  };
  const { s, mapa } = preparar(iniciais);
  const p = s.salvarProfessor(cadastro());
  const d = s.salvarDesignacao(designacao(p.id));
  s.salvarProfessor(cadastro({ telefone: '79988880000' }), p.id);
  assert.equal(s.professores()[0].id, p.id);
  assert.deepEqual(s.designacoes(), [d]);
  for (const [k, v] of Object.entries(iniciais)) assert.equal(mapa.get(k), JSON.stringify(v));
});
test('migração aditiva de registros sem ID não invalida docentes antigos nem reinicializa listas', () => {
  const antigos = [
    {
      nome: 'Antigo',
      matricula: 'A1',
      disciplinas: ['Matemática'],
      cargaHoraria: 40,
      extra: 'preservado',
    },
    { id: 'fixo', nome: 'Outro', disciplina: 'Física' },
  ];
  const { s, reabrir } = preparar({ [CHAVES.professores]: antigos });
  const lista = s.professores();
  assert.ok(lista[0].id);
  assert.equal(lista[1].id, 'fixo');
  assert.equal(lista[0].extra, 'preservado');
  assert.equal(elegivel(lista[0]), true);
  assert.deepEqual(reabrir().professores(), lista);
});
test('migração reutiliza identificador já usado pelas tasks do professor', () => {
  const { s } = preparar({
    [CHAVES.professores]: [{ nome: 'Antigo', disciplina: 'Matemática' }],
    'educahub:professor:identificadores:v1': { 'professor:Antigo': 'id-anterior' },
  });
  assert.equal(s.professores()[0].id, 'id-anterior');
});
test('nome relacionado a registros antigos permanece intacto até migração acadêmica autorizada', () => {
  const { s, mapa } = preparar();
  const p = s.salvarProfessor(cadastro());
  mapa.set(CHAVES.turmas, JSON.stringify([{ professores: { Matemática: p.nome } }]));
  assert.throws(() => s.salvarProfessor(cadastro({ nome: 'Nome alterado' }), p.id), /migração/);
  assert.equal(s.professores()[0].nome, p.nome);
});
test('inativação sem designações preserva cadastro; designações atuais ou futuras impedem', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro());
  s.inativar(p.id);
  assert.equal(s.professores()[0].situacaoFuncional, 'Inativo');
  s.salvarProfessor(cadastro(), p.id);
  s.salvarDesignacao(designacao(p.id));
  assert.throws(() => s.inativar(p.id), /designações ativas/);
  assert.throws(
    () => s.salvarProfessor(cadastro({ situacaoFuncional: 'Inativo' }), p.id),
    /designações ativas/,
  );
  assert.throws(() => s.salvarProfessor(cadastro({ documentos: {} }), p.id), /inelegível/);
  assert.throws(() => s.salvarProfessor(cadastro({ disciplinas: ['Física'] }), p.id), /disciplina/);
  assert.throws(() => s.salvarProfessor(cadastro({ cargaHoraria: 10 }), p.id), /carga/);
});
test('designação valida existência, elegibilidade, escola, disciplina, ano, carga e datas', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro());
  for (const campos of [
    { professorId: '' },
    { professorId: 'ausente' },
    { escolaId: '' },
    { escolaId: 'ausente' },
    { disciplinaId: 'Geografia' },
    { ano: 0 },
    { ano: 2026.5 },
    { cargaHoraria: 0 },
    { cargaHoraria: -1 },
    { inicio: '2026-02-30' },
    { inicio: '2027-02-01' },
    { fim: '2026-01-01' },
    { fim: '2027-01-01' },
  ])
    assert.throws(() => s.salvarDesignacao(designacao(p.id, campos)));
  s.inativar(p.id);
  assert.throws(() => s.salvarDesignacao(designacao(p.id)), /não está disponível/);
  assert.deepEqual(s.designacoes(), []);
});
test('múltiplas escolas compartilham professor e respeitam a jornada contratada', () => {
  const { s, reabrir } = preparar();
  const p = s.salvarProfessor(cadastro());
  s.salvarDesignacao(designacao(p.id));
  s.salvarDesignacao(designacao(p.id, { escolaId: 'b', cargaHoraria: 15 }));
  assert.deepEqual(s.disponibilidade(p.id, designacao(p.id)), {
    contratada: 40,
    comprometida: 35,
    disponivel: 5,
  });
  assert.throws(
    () => s.salvarDesignacao(designacao(p.id, { escolaId: 'c', cargaHoraria: 6 })),
    /ultrapassa/,
  );
  assert.equal(s.professores().length, 1);
  assert.equal(reabrir().designacoes().length, 2);
});
test('duplicidade inclui professor, escola, disciplina, ano e sobreposição inclusiva', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro());
  s.salvarDesignacao(designacao(p.id, { fim: '2026-06-30' }));
  assert.throws(
    () => s.salvarDesignacao(designacao(p.id, { inicio: '2026-06-30', fim: '2026-08-30' })),
    /Já existe/,
  );
  assert.ok(s.salvarDesignacao(designacao(p.id, { inicio: '2026-07-01' })));
  assert.ok(s.salvarDesignacao(designacao(p.id, { disciplinaId: 'Física', cargaHoraria: 10 })));
});
test('pico temporal permite vínculos consecutivos e anos diferentes sem somar cargas incompatíveis', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro());
  s.salvarDesignacao(designacao(p.id, { escolaId: 'a', cargaHoraria: 30, fim: '2026-06-30' }));
  s.salvarDesignacao(designacao(p.id, { escolaId: 'b', cargaHoraria: 30, inicio: '2026-07-01' }));
  assert.equal(s.disponibilidade(p.id, designacao(p.id)).comprometida, 30);
  assert.ok(s.salvarDesignacao(designacao(p.id, { escolaId: 'c', cargaHoraria: 10 })));
  assert.ok(
    s.salvarDesignacao(
      designacao(p.id, { ano: 2027, cargaHoraria: 40, inicio: '2027-02-01', fim: '2027-12-18' }),
    ),
  );
});
test('edição exclui carga anterior do cálculo e não duplica o vínculo', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro()),
    d = s.salvarDesignacao(designacao(p.id));
  s.salvarDesignacao({ ...d, cargaHoraria: 40 }, d.id);
  assert.equal(s.designacoes().length, 1);
  assert.equal(s.designacoes()[0].id, d.id);
  assert.equal(s.designacoes()[0].cargaHoraria, 40);
});
test('encerramento mantém histórico, conta carga passada e libera períodos posteriores', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro()),
    d = s.salvarDesignacao(designacao(p.id, { cargaHoraria: 40 }));
  s.encerrar(d.id, '2026-06-30');
  assert.equal(s.designacoes()[0].situacao, 'Encerrada');
  assert.equal(s.disponibilidade(p.id, designacao(p.id, { inicio: '2026-07-01' })).disponivel, 40);
  assert.equal(s.disponibilidade(p.id, designacao(p.id, { fim: '2026-06-30' })).disponivel, 0);
  assert.throws(() => s.salvarDesignacao(d, d.id), /somente para consulta/);
  assert.ok(s.salvarDesignacao(designacao(p.id, { inicio: '2026-07-01' })));
  assert.equal(s.designacoes().length, 2);
});
test('datas de encerramento inválidas ou futuras são recusadas', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro()),
    d = s.salvarDesignacao(designacao(p.id));
  for (const data of ['2026-01-01', '2026-02-30', '2026-12-01', '2027-01-01'])
    assert.throws(() => s.encerrar(d.id, data));
  assert.equal(s.designacoes()[0].situacao, 'Ativa');
});
test('dependências acadêmicas por ID ou nome impedem encerramento e edição inconsistente', () => {
  for (const modo of ['nome', 'id', 'horario']) {
    const { s, mapa } = preparar();
    const p = s.salvarProfessor(cadastro()),
      d = s.salvarDesignacao(designacao(p.id));
    const turma = {
      id: 't1',
      ano: 2026,
      escolaId: 'a',
      professores: modo === 'horario' ? {} : { Matemática: modo === 'id' ? p.id : p.nome },
      horarios: modo === 'horario' ? [{ designacaoId: d.id }] : [],
    };
    mapa.set(CHAVES.turmas, JSON.stringify([turma]));
    assert.throws(() => s.encerrar(d.id, '2026-06-30'), /vínculos acadêmicos ativos/);
    assert.throws(
      () => s.salvarDesignacao({ ...d, escolaId: 'b' }, d.id),
      /vínculos acadêmicos ativos/,
    );
    assert.throws(
      () => s.salvarDesignacao({ ...d, cargaHoraria: 10 }, d.id),
      /vínculos acadêmicos ativos/,
    );
    assert.equal(mapa.get(CHAVES.turmas), JSON.stringify([turma]));
  }
});
test('projeção profissional para TASK 08 isola escolas e não revela dados pessoais', () => {
  const { s } = preparar();
  const p = s.salvarProfessor(cadastro());
  s.salvarDesignacao(designacao(p.id));
  s.salvarDesignacao(designacao(p.id, { escolaId: 'b' }));
  assert.equal(s.professoresDaEscola('a').length, 1);
  assert.equal(s.professoresDaEscola('b').length, 1);
  assert.equal(s.professoresDaEscola('c').length, 0);
  for (const item of s.professoresDaEscola('a'))
    assert.deepEqual(
      Object.keys(item).sort(),
      [
        'designacaoId',
        'professorId',
        'nome',
        'matricula',
        'disciplina',
        'cargaHoraria',
        'situacao',
      ].sort(),
    );
  s.encerrar(s.designacoes()[0].id, '2026-11-20');
  assert.equal(s.professoresDaEscola('a').length, 0);
});
test('JSON inválido e falha de armazenamento não apagam dados nem simulam sucesso', () => {
  const { s, mapa, local } = preparar();
  mapa.set(CHAVES.professores, 'inválido');
  assert.throws(() => s.professores(), /inválidos/);
  assert.equal(mapa.get(CHAVES.professores), 'inválido');
  mapa.delete(CHAVES.professores);
  const p = s.salvarProfessor(cadastro());
  const antes = mapa.get(CHAVES.professores);
  local.setItem = () => {
    throw new Error('quota');
  };
  assert.throws(
    () => s.salvarProfessor(cadastro({ nome: 'Outra pessoa' }), p.id),
    /Não foi possível salvar/,
  );
  assert.equal(mapa.get(CHAVES.professores), antes);
  assert.throws(() => s.salvarDesignacao(designacao(p.id)), /Não foi possível salvar a designação/);
  assert.equal(mapa.has(CHAVE_DESIGNACOES), false);
});
test('escola não oferece cadastro direto e Secretaria mantém as rotas existentes', async () => {
  const escola = await fs.readFile(new URL('../escola/turmas/index.html', import.meta.url), 'utf8');
  const js = await fs.readFile(
    new URL('../assets/js/pages/escola/turmas.js', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(escola, /id="(?:abrir-professor|form-professor|dialogo-professor)"/);
  assert.doesNotMatch(js, /salvos\.push|setItem\(chaveProfessores/);
  const secretaria = await fs.readFile(
    new URL('../secretaria/escolas/index.html', import.meta.url),
    'utf8',
  );
  assert.doesNotMatch(secretaria, /pages\/secretaria\/professores.js/);
  const app = await fs.readFile(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  assert.match(app, /components\/MenuDocentesSecretaria.js/);
});
