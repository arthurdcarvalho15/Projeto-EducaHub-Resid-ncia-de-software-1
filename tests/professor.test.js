import test from 'node:test';
import assert from 'node:assert/strict';
import {
  criarServicoProfessor,
  lerNota,
  calcularMedia,
  CHAVE_NOTAS,
} from '../assets/js/services/professor.js';
import {
  calendarioProfessor,
  dataLocal,
  validarDataAula,
} from '../assets/js/services/calendario-professor.js';
import { CHAVES } from '../assets/js/services/prototipo.js';

function preparar({ turmas, usuario = { cpf: '52998224725' }, perfilProfessor = false } = {}) {
  const dados = new Map();
  const sessoes = new Map([['educahub:sessao', JSON.stringify(usuario)]]);
  const horarios = [
    {
      id: 'h1',
      dia: 'Sexta',
      inicio: '07:00',
      fim: '07:50',
      materia: 'Matemática',
      professor: 'Carlos Menezes',
    },
    {
      id: 'h2',
      dia: 'Sexta',
      inicio: '07:50',
      fim: '08:40',
      materia: 'Matemática',
      professor: 'Carlos Menezes',
    },
    {
      id: 'h3',
      dia: 'Quinta',
      inicio: '07:00',
      fim: '07:50',
      materia: 'Matemática',
      professor: 'Carlos Menezes',
    },
    {
      id: 'especial',
      data: '2026-11-21',
      inicio: '08:00',
      fim: '08:50',
      materia: 'Matemática',
      professor: 'Carlos Menezes',
    },
  ];
  const fontes = turmas ?? [
    {
      id: 't1',
      nome: 'Turma A',
      ano: 2026,
      professores: { Matemática: 'Carlos Menezes', Português: 'Helena Costa' },
      alunosLista: [
        { id: 'a1', nome: 'Aluno Um' },
        { id: 'a2', nome: 'Aluno Dois' },
      ],
      horarios,
    },
    {
      id: 't2',
      nome: 'Turma B',
      ano: 2026,
      professores: { Matemática: 'Carlos Menezes' },
      alunosLista: [{ id: 'a3', nome: 'Aluno Três' }],
      horarios: [{ ...horarios[0], id: 'h-b' }],
    },
    {
      id: 'vazia',
      nome: 'Turma vazia',
      ano: 2026,
      professores: { Matemática: 'Carlos Menezes' },
      alunosLista: [],
      horarios: [{ ...horarios[0], id: 'h-vazia' }],
    },
    {
      id: 'alheia',
      nome: 'Turma de outra professora',
      ano: 2026,
      professores: { Matemática: 'Helena Costa' },
      alunosLista: [{ id: 'a4', nome: 'Aluno Quatro' }],
      horarios: [{ ...horarios[0], id: 'h-alheia', professor: 'Helena Costa' }],
    },
  ];
  dados.set(CHAVES.turmas, JSON.stringify(fontes));
  const armazenamento = (map) => ({
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
  });
  const local = armazenamento(dados);
  const sessao = armazenamento(sessoes);
  const criar = () =>
    criarServicoProfessor({
      local,
      sessao,
      perfilProfessor,
      agora: () => new Date('2026-11-28T15:00:00Z'),
    });
  return { dados, sessoes, local, sessao, criar, servico: criar() };
}
const filtro = { turmaId: 't1', disciplinaId: 'disc-matematica', periodo: '4', ano: 2026 };
const novaAula = () => ({
  ...filtro,
  data: '2026-11-27',
  horarioId: 'h1',
  conteudo: 'Frações equivalentes',
  observacao: 'Exercícios de revisão',
  alunos: [
    { id: 'a1', presenca: 'presente', observacao: '' },
    { id: 'a2', presenca: 'falta', observacao: 'Justificativa fictícia' },
  ],
});

test('TASK 04: calendário, vínculos, aulas e frequência integrada', async (t) => {
  await t.test(
    'usa o calendário completo e datas locais, incluindo exceções e dias não letivos',
    () => {
      assert.equal(dataLocal(new Date('2026-11-28T01:00:00Z')), '2026-11-27');
      assert.equal(validarDataAula('2026-11-27', '2026-11-28'), '');
      assert.match(validarDataAula('2026-11-30', '2026-11-28'), /data futura/);
      for (const data of ['2026-11-20', '2026-11-02', '2026-11-28', '2026-01-06', '2026-02-31'])
        assert.notEqual(validarDataAula(data, '2026-11-28'), '');
      assert.equal(validarDataAula('2026-11-21', '2026-11-28'), '');
      assert.match(
        validarDataAula('2026-11-26', '2026-11-28', {
          ...calendarioProfessor,
          excecoes: [{ data: '2026-11-26', letivo: false }],
        }),
        /dia letivo/,
      );
    },
  );
  await t.test('somente vínculos do professor ativo e horários da data são apresentados', () => {
    const { servico } = preparar();
    const ctx = servico.contexto();
    assert.equal(ctx.professor.id, 'prof-carlos-menezes');
    assert.deepEqual(
      ctx.turmas.map((turma) => turma.id),
      ['t1', 't2', 'vazia'],
    );
    assert.deepEqual(
      ctx.turmas[0].disciplinas.map((d) => d.nome),
      ['Matemática'],
    );
    assert.equal(servico.horariosNaData('2026-11-27').horarios.length, 4);
    assert.match(servico.horariosNaData('2026-11-24').erro, /Não existem aulas previstas/);
    assert.match(servico.horariosNaData('2026-11-20').erro, /dia letivo/);
    assert.equal(servico.horariosNaData('2026-11-21').horarios.length, 1);
  });
  await t.test('sem sessão ou com CPF não identificado não atribui automaticamente Carlos', () => {
    for (const usuario of [null, {}, { cpf: '11144477735' }]) {
      const { servico } = preparar({ usuario });
      assert.equal(servico.contexto().professor, null);
      assert.throws(() => servico.salvarAula(novaAula()), /Acesse como professor/);
    }
    assert.deepEqual(preparar({ turmas: [] }).servico.contexto().turmas, []);
  });
  await t.test('área do professor mantém o contexto demonstrativo sem exigir novo login', () => {
    for (const usuario of [null, {}, { cpf: '11144477735' }, { professorId: 'desconhecido' }]) {
      const { servico, sessoes, criar } = preparar({ usuario, perfilProfessor: true });
      const antes = new Map(sessoes);
      assert.equal(servico.contexto().professor.id, 'prof-carlos-menezes');
      assert.equal(criar().contexto().professor.id, 'prof-carlos-menezes');
      assert.equal(servico.contexto().turmas.length, 3);
      assert.equal(servico.consultarNotas(filtro).length, 2);
      assert.deepEqual(sessoes, antes);
    }
  });
  await t.test('sessão reconhecida de outro professor prevalece sobre a demonstração', () => {
    const { servico, dados } = preparar({ usuario: { cpf: '11144477735' }, perfilProfessor: true });
    dados.set(
      CHAVES.professores,
      JSON.stringify([{ id: 'prof-helena', nome: 'Helena Costa', cpf: '11144477735' }]),
    );
    assert.equal(servico.contexto().professor.id, 'prof-helena');
    assert.deepEqual(
      servico.contexto().turmas.map((turma) => turma.id),
      ['t1', 'alheia'],
    );
    assert.throws(() => servico.consultarNotas(filtro), /não está vinculada/);
  });
  await t.test(
    'prévia sem acesso ao sessionStorage não bloqueia o contexto do perfil professor',
    (t) => {
      const { servico, sessao, local } = preparar({ usuario: null, perfilProfessor: true });
      sessao.getItem = () => {
        throw new Error('Sessão indisponível na prévia');
      };
      assert.equal(servico.contexto().professor.id, 'prof-carlos-menezes');
      assert.equal(servico.horariosNaData('2026-11-27').horarios.length, 4);
      const anterior = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
      Object.defineProperty(globalThis, 'sessionStorage', {
        configurable: true,
        get() {
          throw new Error('Armazenamento da sessão bloqueado');
        },
      });
      t.after(() => {
        if (anterior) Object.defineProperty(globalThis, 'sessionStorage', anterior);
        else delete globalThis.sessionStorage;
      });
      const semAcesso = criarServicoProfessor({ local, perfilProfessor: true });
      assert.equal(semAcesso.contexto().professor.id, 'prof-carlos-menezes');
    },
  );
  await t.test(
    'identificadores de dados antigos permanecem estáveis sem modificar turmas ou alunos',
    () => {
      const turmas = [
        {
          nome: 'Turma antiga',
          professores: { Matemática: 'Carlos Menezes' },
          alunosLista: ['Nome Fictício', 'Nome Fictício'],
          horarios: [],
        },
      ];
      const { servico, criar, dados } = preparar({ turmas });
      const antes = dados.get(CHAVES.turmas);
      const primeiro = servico.contexto().turmas[0];
      const segundo = criar().contexto().turmas[0];
      assert.equal(primeiro.id, segundo.id);
      assert.notEqual(primeiro.alunos[0].id, primeiro.alunos[1].id);
      assert.deepEqual(primeiro.alunos, segundo.alunos);
      assert.equal(dados.get(CHAVES.turmas), antes);
    },
  );
  await t.test(
    'datas futuras, não letivas, turma alheia e horário incompatível são recusados',
    () => {
      const { servico, dados } = preparar();
      for (const alteracao of [
        { data: '2026-11-30' },
        { data: '2026-11-20' },
        { turmaId: 'alheia' },
        { disciplinaId: 'disc-portugues' },
        { horarioId: 'inexistente' },
        { data: '2026-11-24' },
      ])
        assert.throws(() => servico.salvarAula({ ...novaAula(), ...alteracao }));
      assert.equal(dados.has(CHAVES.aulas), false);
    },
  );
  await t.test(
    'horários malformados são ignorados e turmas homônimas de anos diferentes têm IDs distintos',
    () => {
      const { servico } = preparar({
        turmas: [
          {
            nome: 'Turma A',
            ano: 2026,
            professores: { Matemática: 'Carlos Menezes' },
            alunosLista: ['Aluno Fictício'],
            horarios: [
              {
                dia: 'Sexta',
                inicio: '07:99',
                fim: '08:99',
                materia: 'Matemática',
                professor: 'Carlos Menezes',
              },
            ],
          },
          {
            nome: 'Turma A',
            ano: 2027,
            professores: { Matemática: 'Carlos Menezes' },
            alunosLista: ['Outro Fictício'],
            horarios: [],
          },
        ],
      });
      assert.notEqual(servico.contexto().turmas[0].id, servico.contexto().turmas[1].id);
      assert.equal(servico.horariosNaData('2026-11-27').horarios.length, 0);
    },
  );
  await t.test(
    'conteúdo obrigatório, turma vazia e todas as presenças devem estar definidos',
    () => {
      const { servico, dados } = preparar();
      assert.throws(
        () => servico.salvarAula({ ...novaAula(), conteudo: '' }),
        /informações obrigatórias/,
      );
      assert.throws(
        () =>
          servico.salvarAula({ ...novaAula(), turmaId: 'vazia', horarioId: 'h-vazia', alunos: [] }),
        /Não existem alunos/,
      );
      for (const alunos of [
        [],
        [{ id: 'a1', presenca: 'presente' }],
        [
          { id: 'a1', presenca: null },
          { id: 'a2', presenca: 'presente' },
        ],
        [
          { id: 'a1', presenca: 'presente' },
          { id: 'a3', presenca: 'presente' },
        ],
      ])
        assert.throws(() => servico.salvarAula({ ...novaAula(), alunos }), /todos os alunos/);
      assert.equal(dados.has(CHAVES.aulas), false);
    },
  );
  await t.test(
    'aula e frequência são salvas em um registro compatível com os consumidores antigos',
    () => {
      const { servico, criar, dados } = preparar();
      const legado = {
        id: 'antigo',
        turma: 'Turma antiga',
        materia: 'Matemática',
        data: '2026-10-29',
        conteudo: 'Registro anterior',
        alunos: [{ nome: 'Nome Antigo', presenca: 'presente', observacao: 'Preservar' }],
      };
      dados.set(CHAVES.aulas, JSON.stringify([legado]));
      const aula = servico.salvarAula(novaAula());
      assert.ok(aula.id);
      assert.equal(aula.professorId, 'prof-carlos-menezes');
      assert.equal(aula.turma, 'Turma A');
      assert.equal(aula.materia, 'Matemática');
      assert.equal(aula.ano, 2026);
      assert.equal(aula.alunos[1].presenca, 'falta');
      assert.equal(aula.alunos[1].nome, 'Aluno Dois');
      assert.deepEqual(criar().historico(), [aula]);
      assert.deepEqual(servico.anteriores(), [legado]);
      assert.deepEqual(JSON.parse(dados.get(CHAVES.aulas))[0], legado);
    },
  );
  await t.test(
    'duplicatas são impedidas, mas horários diferentes da mesma disciplina são permitidos',
    () => {
      const { servico } = preparar();
      const primeira = servico.salvarAula(novaAula());
      assert.throws(
        () => servico.salvarAula(novaAula()),
        (erro) => erro.aulaId === primeira.id && /Já existe uma aula/.test(erro.message),
      );
      const segunda = servico.salvarAula({ ...novaAula(), horarioId: 'h2' });
      assert.notEqual(primeira.id, segunda.id);
      assert.equal(servico.historico().length, 2);
    },
  );
  await t.test('edição atualiza o original e preserva o contexto, sem duplicar frequências', () => {
    const { servico } = preparar();
    const original = servico.salvarAula(novaAula());
    const corrigida = servico.salvarAula({
      ...novaAula(),
      id: original.id,
      conteudo: 'Conteúdo corrigido',
      alunos: [
        { id: 'a1', presenca: 'falta' },
        { id: 'a2', presenca: 'presente' },
      ],
    });
    assert.equal(corrigida.id, original.id);
    assert.equal(servico.historico().length, 1);
    assert.equal(corrigida.alunos.length, 2);
    assert.throws(
      () => servico.salvarAula({ ...novaAula(), id: original.id, horarioId: 'h2' }),
      /preservar/,
    );
  });
  await t.test(
    'erro de armazenamento ou JSON corrompido não apaga registros nem simula sucesso',
    () => {
      const { servico, local, dados } = preparar();
      local.setItem = () => {
        throw new Error('Sem espaço');
      };
      assert.throws(() => servico.salvarAula(novaAula()), /Não foi possível salvar o registro/);
      assert.equal(dados.has(CHAVES.aulas), false);
      dados.set(CHAVES.aulas, '{');
      assert.throws(() => servico.salvarAula(novaAula()));
      assert.equal(dados.get(CHAVES.aulas), '{');
    },
  );
});

test('TASK 05: notas por turma, disciplina, professor, unidade e aluno', async (t) => {
  await t.test(
    'a mesma fonte de alunos é usada nas chamadas e notas, sem depender de aula salva',
    () => {
      const { servico } = preparar();
      const turma = servico.contexto().turmas.find((t) => t.id === filtro.turmaId);
      assert.deepEqual(
        servico.consultarNotas(filtro).map((aluno) => aluno.id),
        turma.alunos.map((aluno) => aluno.id),
      );
      assert.deepEqual(servico.historico(), []);
      assert.deepEqual(servico.consultarNotas(filtro)[0].notas, [null, null, null, null]);
    },
  );
  await t.test('valida decimais, zero e vazio sem conversão indevida', () => {
    assert.equal(lerNota(''), null);
    assert.equal(lerNota('0'), 0);
    assert.equal(lerNota('7,25'), 7.25);
    assert.equal(lerNota('9.5'), 9.5);
    for (const nota of ['-1', '10.1', 'abc', '1e1', 'Infinity', '7,2,1'])
      assert.throws(() => lerNota(nota), /intervalo permitido/);
    assert.equal(calcularMedia([null, null]), null);
    assert.equal(calcularMedia([0, null, 6]), 3);
  });
  await t.test('lançamento parcial preserva notas não modificadas, zero e campos vazios', () => {
    const { servico, dados } = preparar();
    servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '0' }]);
    assert.equal(servico.consultarNotas(filtro)[0].notas[3], 0);
    assert.equal(servico.consultarNotas(filtro)[1].notas[3], null);
    servico.salvarNotas(filtro, [{ alunoId: 'a2', valor: '7,5' }]);
    assert.equal(servico.consultarNotas(filtro)[0].notas[3], 0);
    assert.equal(servico.consultarNotas(filtro)[1].notas[3], 7.5);
    assert.equal(JSON.parse(dados.get(CHAVE_NOTAS)).length, 2);
  });
  await t.test('edições e limpeza atualizam o mesmo registro sem duplicação', () => {
    const { servico, dados } = preparar();
    servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '6' }]);
    const id = JSON.parse(dados.get(CHAVE_NOTAS))[0].id;
    servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '8.5' }]);
    servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '' }]);
    const registros = JSON.parse(dados.get(CHAVE_NOTAS));
    assert.equal(registros.length, 1);
    assert.equal(registros[0].id, id);
    assert.equal(registros[0].valor, null);
  });
  await t.test(
    'turma, disciplina, período e identificação impedem misturar notas entre contextos',
    () => {
      const { servico, criar, dados } = preparar();
      servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '8' }]);
      servico.salvarNotas({ ...filtro, periodo: '2' }, [{ alunoId: 'a1', valor: '5' }]);
      servico.salvarNotas({ ...filtro, turmaId: 't2' }, [{ alunoId: 'a3', valor: '9' }]);
      assert.deepEqual(criar().consultarNotas(filtro)[0].notas, [null, 5, null, 8]);
      assert.equal(criar().consultarNotas({ ...filtro, turmaId: 't2' })[0].notas[3], 9);
      const registro = JSON.parse(dados.get(CHAVE_NOTAS))[0];
      assert.equal(registro.professorId, 'prof-carlos-menezes');
      assert.equal(registro.avaliacaoId, 'unidade-4');
      assert.equal(registro.ano, 2026);
    },
  );
  await t.test('valores inválidos ou alunos alheios impedem escrita parcial', () => {
    const { servico, dados } = preparar();
    for (const valor of ['-1', '11', 'abc'])
      assert.throws(
        () =>
          servico.salvarNotas(filtro, [
            { alunoId: 'a1', valor: '7' },
            { alunoId: 'a2', valor },
          ]),
        /intervalo permitido/,
      );
    assert.throws(
      () => servico.salvarNotas(filtro, [{ alunoId: 'a3', valor: '7' }]),
      /não pertence/,
    );
    for (const alteracao of [
      { turmaId: 'alheia' },
      { disciplinaId: 'outro' },
      { periodo: '5' },
      { ano: 2027 },
    ])
      assert.throws(() =>
        servico.salvarNotas({ ...filtro, ...alteracao }, [{ alunoId: 'a1', valor: '7' }]),
      );
    assert.equal(dados.has(CHAVE_NOTAS), false);
  });
  await t.test('turma vazia e erro de salvamento produzem erro, sem apagar notas antigas', () => {
    const { servico, local, dados } = preparar();
    assert.throws(
      () => servico.salvarNotas({ ...filtro, turmaId: 'vazia' }, []),
      /Não existem alunos/,
    );
    servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '5' }]);
    const antes = dados.get(CHAVE_NOTAS);
    local.setItem = () => {
      throw new Error('Sem espaço');
    };
    assert.throws(
      () => servico.salvarNotas(filtro, [{ alunoId: 'a1', valor: '9' }]),
      /Não foi possível salvar as notas/,
    );
    assert.equal(dados.get(CHAVE_NOTAS), antes);
  });
  await t.test(
    'demonstração reutiliza as notas antigas sem gravá-las ou transformar vazios em zero',
    () => {
      const { servico, dados } = preparar();
      dados.delete(CHAVES.turmas);
      const turma = servico.contexto().turmas.find((turma) => turma.id === 'turma-demo-8b');
      const consulta = {
        turmaId: turma.id,
        disciplinaId: 'disc-matematica',
        periodo: '4',
        ano: 2026,
      };
      const notas = servico.consultarNotas(consulta);
      assert.deepEqual(notas[0].notas, [6, 5.5, 7.2, null]);
      assert.equal(dados.has(CHAVE_NOTAS), false);
      assert.equal(dados.has(CHAVES.turmas), false);
    },
  );
});
