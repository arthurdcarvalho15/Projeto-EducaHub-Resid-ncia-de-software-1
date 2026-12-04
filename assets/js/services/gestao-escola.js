import { CHAVES } from './prototipo.js';
import { turmasDemonstrativas } from './dados-escola.js';
import { criarHorarioExemplo } from './horarios-exemplo.js';
import { avaliarEncerramentoTurma } from './encerramento-escola.js';
import { criarExemploEncerramento } from './encerramento-exemplo-escola.js';

export const CHAVE_DESIGNACOES = 'educahub:designacoes:v1';
export const ETAPAS = {
  'Ensino Fundamental — Anos Iniciais': ['1º ano', '2º ano', '3º ano', '4º ano', '5º ano'],
  'Ensino Fundamental — Anos Finais': ['6º ano', '7º ano', '8º ano', '9º ano'],
  'Ensino Médio': ['1ª série', '2ª série', '3ª série'],
  EJA: ['EJA'],
};
export const TURNOS = ['Manhã', 'Tarde', 'Noite', 'Integral'];
export const normalizar = (v) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
export const hojeLocal = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const falhar = (mensagem) => {
  throw new Error(mensagem);
};
const texto = (v) => String(v ?? '').trim();
export const anoTurma = (t) =>
  Number(t.ano ?? t.anoLetivo ?? (/^\d{4}$/.test(t.anoLetivoId) ? t.anoLetivoId : 0)) || null;
export const ocupacaoIndefinida = (t) =>
  !Array.isArray(t.alunosLista) && !Array.isArray(t.alunos) && Number(t.alunos) > 0;
export function alunosMatriculados(t) {
  const lista = Array.isArray(t.alunosLista)
    ? t.alunosLista
    : Array.isArray(t.alunos)
      ? t.alunos
      : [];
  const unicos = new Map();
  lista.forEach((a, i) => {
    const nome = typeof a === 'string' ? a : a?.nome;
    if (
      !nome ||
      (typeof a === 'object' &&
        (a.solicitacao ||
          (a.situacao &&
            ![
              'matriculado',
              'confirmada',
              'confirmado',
              'ativo',
              'aprovado',
              'aprovada',
              'reprovado',
              'reprovada',
              'em recuperacao',
              'em avaliacao',
              'cursando',
              'em andamento',
            ].includes(normalizar(a.situacao)))))
    )
      return;
    const chave = typeof a === 'object' && a.id ? a.id : `legado:${nome}:${i}`;
    if (!unicos.has(chave)) unicos.set(chave, a);
  });
  return [...unicos.values()];
}
export function escolasDoHtml(doc) {
  return [...doc.querySelectorAll('#corpo-escolas tr')].map((l, i) => ({
    id: l.dataset.escolaId || `escola-rede-${i + 1}`,
    nome: l.querySelector('.escola-nome')?.textContent.trim(),
    municipio: l.cells[1]?.textContent.trim(),
  }));
}
export function criarGestaoEscola({
  local = localStorage,
  sessao = { getItem: (k) => sessionStorage.getItem(k) },
  escolas = [],
  hoje = hojeLocal,
  uuid = () => crypto.randomUUID(),
  demo = turmasDemonstrativas,
} = {}) {
  function ler(chave, padrao = [], lista = true) {
    let valor;
    try {
      valor = JSON.parse(local.getItem(chave) ?? 'null');
    } catch {
      falhar('Os registros locais estão indisponíveis. Nenhum dado foi alterado.');
    }
    if (valor === null) return structuredClone(padrao);
    if (lista && !Array.isArray(valor))
      falhar('Os registros locais estão inválidos. Nenhum dado foi alterado.');
    return valor;
  }
  function gravar(chave, valor, mensagem = 'Não foi possível salvar a turma. Tente novamente.') {
    try {
      local.setItem(chave, JSON.stringify(valor));
    } catch {
      falhar(mensagem);
    }
    if (typeof window !== 'undefined')
      window.dispatchEvent(new CustomEvent('educahub:dados-atualizados', { detail: { chave } }));
  }
  function contexto() {
    let usuario;
    try {
      usuario = JSON.parse(sessao.getItem('educahub:sessao') ?? 'null');
    } catch {
      usuario = null;
    }
    const id = usuario?.escolaId ?? 'escola-rede-1';
    const catalogo = [...escolas, ...ler('educahub:secretaria:escolas')];
    const escola = catalogo.find((e) => e.id === id);
    if (!escola)
      falhar(
        'Não foi possível identificar a unidade escolar ativa. Verifique a sessão simulada e o cadastro da escola.',
      );
    return { escola, demonstracao: !usuario?.escolaId };
  }
  function anos() {
    const atual = Number(hoje().slice(0, 4));
    const dados = ler(CHAVES.ano, { anos: [atual], ativo: atual }, false);
    if (!Array.isArray(dados.anos))
      falhar('Não foi possível consultar os anos letivos disponíveis.');
    return dados.anos.map((a) => {
      const registro = typeof a === 'object' ? a : { ano: Number(a) };
      const ano = Number(registro.ano);
      if (!Number.isInteger(ano) || ano < 2020 || ano > 2100)
        falhar('Ano letivo inválido no cadastro compartilhado.');
      const situacao =
        registro.situacao ??
        dados.situacoes?.[ano] ??
        (ano < atual ? 'Encerrado' : ano > atual ? 'Planejado' : 'Em andamento');
      return {
        ...registro,
        id: registro.id ?? String(ano),
        ano,
        situacao,
        habilitado: registro.habilitado !== false,
        ativo: ano === Number(dados.ativo),
      };
    });
  }
  function ofertas() {
    const { escola } = contexto();
    if (!Array.isArray(escola.etapas) || !escola.etapas.length) return structuredClone(ETAPAS);
    const resultado = {};
    for (const oferta of escola.etapas) {
      const titulo = typeof oferta === 'object' ? (oferta.nome ?? oferta.etapa) : oferta;
      if (typeof oferta === 'object' && Array.isArray(oferta.series)) {
        resultado[titulo] = [...oferta.series];
        continue;
      }
      for (const [etapa, series] of Object.entries(ETAPAS))
        if (
          normalizar(titulo) === normalizar(etapa) ||
          (normalizar(titulo) === 'ensino fundamental' && etapa.startsWith('Ensino Fundamental'))
        )
          resultado[etapa] = series;
    }
    return resultado;
  }
  function turmasIniciais() {
    return structuredClone(demo).map((t) => {
      const serie = t.nome.match(/^\d+[ºª]? (?:ano|série)/i)?.[0];
      const id = `turma-demo-${t.nome
        .replace(/[^0-9a-z]/gi, '')
        .replace(/ano/i, '')
        .toLowerCase()}`;
      const alunosLista = t.alunosIniciais ?? t.alunosLista ?? [];
      return {
        ...t,
        id,
        escolaId: 'escola-rede-1',
        ano: 2026,
        anoLetivoId: '2026',
        etapa: 'Ensino Fundamental — Anos Finais',
        serie,
        capacidade: Math.max(40, alunosLista.length),
        situacao: 'Ativa',
        alunosLista,
        alunos: alunosLista.length,
        professores: t.professores ?? {},
        horarios: t.horarios ?? [],
      };
    });
  }
  const todasTurmas = () => ler(CHAVES.turmas, turmasIniciais());
  function turmas() {
    const { escola, demonstracao } = contexto(),
      todas = todasTurmas();
    let mudou = false;
    const ids = ler('educahub:professor:identificadores:v1', {}, false);
    for (const t of todas)
      if (t.escolaId === escola.id) {
        if (!t.id) {
          t.id = ids[`turma:${anoTurma(t)}:${t.nome}`] ?? uuid();
          mudou = true;
        }
        const serie = t.nome?.match(/^\d+[ºª]? (?:ano|série)/i)?.[0];
        if (!t.serie && serie) {
          t.serie = serie;
          mudou = true;
        }
        if (!t.etapa && serie) {
          t.etapa = Object.entries(ETAPAS).find(([, series]) => series.includes(serie))?.[0];
          if (t.etapa) mudou = true;
        }
      }
    // Complementa apenas as turmas originais ainda vazias, uma única vez.
    const exemplos = turmasIniciais();
    for (const t of todas) {
      const exemplo = exemplos.find((e) => e.id === t.id && e.exemploHorarios);
      if (
        exemplo &&
        t.escolaId === escola.id &&
        t.escolaId === exemplo.escolaId &&
        t.nome === exemplo.nome &&
        t.turno === exemplo.turno &&
        anoTurma(t) === 2026 &&
        t.exemploHorarios === undefined &&
        !Object.keys(t.professores ?? {}).length &&
        !Object.keys(t.designacoes ?? {}).length &&
        !(t.horarios ?? []).length &&
        !referencias(t).length &&
        !['Encerrada', 'Inativa'].includes(t.situacao)
      ) {
        t.professores = exemplo.professores;
        t.horarios = exemplo.horarios;
        t.sala ||= exemplo.sala;
        t.exemploHorarios = true;
        mudou = true;
      }
    }
    const chaveEmbaralhamento = 'educahub:turmas-demonstrativas-professores-v4';
    const embaralhamentoAnterior = ler(
      'educahub:turmas-demonstrativas-professores-v2',
      false,
      false,
    );
    if (demonstracao && !ler(chaveEmbaralhamento, false, false)) {
      const demonstrativas = todas.filter(
        (t) => t.escolaId === escola.id && t.exemploHorarios && t.id.startsWith('turma-demo-'),
      );
      if (
        demonstrativas.length &&
        (embaralhamentoAnterior ||
          demonstrativas.every((t) =>
            Object.values(t.professores ?? {}).every(
              (professor) =>
                !String(professor?.professorId || professor?.id).startsWith('prof-extra-'),
            ),
          ))
      ) {
        demonstrativas.forEach((t, indice) => {
          const exemplo = criarHorarioExemplo(t, indice);
          t.professores = exemplo.professores;
          t.horarios = exemplo.horarios;
          t.sala ||= exemplo.sala;
        });
        gravar(chaveEmbaralhamento, true);
        mudou = true;
      }
    }
    if (mudou) gravar(CHAVES.turmas, todas);
    return todas.filter((t) => t.escolaId === escola.id);
  }
  function pendencias() {
    return todasTurmas().filter((t) => !t.escolaId).length;
  }
  function obter(id) {
    const t = turmas().find((t) => t.id === id);
    if (!t) falhar('A turma selecionada não pertence à unidade escolar ativa.');
    return t;
  }
  const emAberto = (t) =>
    !['Encerrada', 'Inativa'].includes(t.situacao) &&
    anos().some((a) => a.ano === anoTurma(t) && a.situacao !== 'Encerrado' && a.habilitado);
  function referencias(t) {
    const registros = [...ler(CHAVES.aulas), ...ler('educahub:notas:v1')];
    return registros.filter((r) => (r.turmaId ? r.turmaId === t.id : r.turma === t.nome));
  }
  function registrosVisiveis(t) {
    obter(t.id);
    return referencias(t).filter(
      (r) =>
        r.turmaId === t.id ||
        (r.escolaId === t.escolaId && Number(r.ano) === anoTurma(t) && r.turma === t.nome),
    );
  }
  function temVinculos(t) {
    return (
      ocupacaoIndefinida(t) ||
      alunosMatriculados(t).length > 0 ||
      Object.keys(t.professores ?? {}).length > 0 ||
      (t.horarios ?? []).length > 0 ||
      referencias(t).length > 0
    );
  }
  function salvarTurma(dados, id) {
    const { escola } = contexto(),
      anterior = id ? obter(id) : null;
    if (dados.escolaId && dados.escolaId !== escola.id)
      falhar('Não é permitido cadastrar ou editar turmas de outra unidade escolar.');
    if (anterior && !emAberto(anterior) && anoTurma(anterior))
      falhar('Esta turma está disponível somente para consulta histórica.');
    const ano = Number(dados.ano),
      nome = texto(dados.nome),
      etapa = texto(dados.etapa),
      serie = texto(dados.serie),
      turno = texto(dados.turno);
    if (!ano || !nome || !etapa || !serie || !turno)
      falhar('Preencha todas as informações obrigatórias da turma.');
    const periodo = anos().find((a) => a.ano === ano);
    if (!periodo || periodo.situacao === 'Encerrado' || !periodo.habilitado)
      falhar('O ano letivo selecionado não está disponível para criação ou alteração de turmas.');
    if (!ofertas()[etapa]?.includes(serie))
      falhar('A série selecionada não faz parte da oferta de ensino desta unidade escolar.');
    const turnosEscola = (escola.turnos ?? []).map(
      (t) => ({ Matutino: 'Manhã', Vespertino: 'Tarde', Noturno: 'Noite' })[t] ?? t,
    );
    if (!TURNOS.includes(turno) || (turnosEscola.length && !turnosEscola.includes(turno)))
      falhar('Selecione um turno ofertado por esta unidade escolar.');
    const capacidade = Number(dados.capacidade);
    if (!Number.isInteger(capacidade) || capacidade <= 0)
      falhar('Informe uma capacidade máxima válida.');
    if (anterior && capacidade < alunosMatriculados(anterior).length)
      falhar('A capacidade informada não pode ser inferior à quantidade de alunos matriculados.');
    if (
      anterior &&
      ocupacaoIndefinida(anterior) &&
      capacidade < Number(anterior.capacidade ?? anterior.alunos)
    )
      falhar('Regularize a lista de matrículas antigas antes de reduzir a capacidade.');
    const situacao = texto(dados.situacao || 'Ativa');
    if (!['Ativa', 'Planejada'].includes(situacao))
      falhar('Use a ação de encerramento ou inativação para preservar os vínculos da turma.');
    const estrutural =
      anterior &&
      (anoTurma(anterior) !== ano ||
        anterior.nome !== nome ||
        anterior.etapa !== etapa ||
        anterior.serie !== serie ||
        anterior.turno !== turno);
    if (estrutural && temVinculos(anterior))
      falhar(
        'A turma possui vínculos acadêmicos. Identificação, série, turno e ano devem ser preservados.',
      );
    if (
      turmas().some(
        (t) =>
          t.id !== id &&
          anoTurma(t) === ano &&
          normalizar(t.etapa) === normalizar(etapa) &&
          normalizar(t.serie) === normalizar(serie) &&
          normalizar(t.nome) === normalizar(nome) &&
          normalizar(t.turno) === normalizar(turno),
      )
    )
      falhar('Já existe uma turma com essa identificação no ano letivo e turno selecionados.');
    const t = {
      ...anterior,
      id: anterior?.id ?? uuid(),
      escolaId: escola.id,
      ano,
      anoLetivoId: periodo.id,
      etapa,
      serie,
      nome,
      turno,
      capacidade,
      sala: texto(dados.sala),
      observacoes: texto(dados.observacoes),
      situacao,
      criadoEm: anterior?.criadoEm ?? hoje(),
      alunosLista:
        anterior?.alunosLista ?? (Array.isArray(anterior?.alunos) ? anterior.alunos : []),
      alunos: anterior ? alunosMatriculados(anterior).length : 0,
      professores: anterior?.professores ?? {},
      horarios: anterior?.horarios ?? [],
    };
    if (anterior && ocupacaoIndefinida(anterior)) {
      delete t.alunosLista;
      t.alunos = anterior.alunos;
    }
    const todas = todasTurmas(),
      indice = todas.findIndex((t) => t.id === id);
    if (anterior) todas[indice] = t;
    else todas.push(t);
    gravar(CHAVES.turmas, todas);
    return t;
  }
  function atualizar(id, acao) {
    const turma = obter(id);
    if (!emAberto(turma))
      falhar('Esta turma ou ano letivo está encerrado, inativo ou sem período definido.');
    if (ocupacaoIndefinida(turma))
      falhar(
        'Regularize a lista de matrículas antigas antes de alterar a distribuição desta turma.',
      );
    const todas = todasTurmas(),
      indice = todas.findIndex((t) => t.id === id);
    const alvo = todas[indice];
    if (!Array.isArray(alvo.alunosLista) && Array.isArray(alvo.alunos))
      alvo.alunosLista = structuredClone(alvo.alunos);
    acao(alvo);
    alvo.alunos = alunosMatriculados(alvo).length;
    gravar(CHAVES.turmas, todas);
    return alvo;
  }
  function encerrarTurma(id, situacao = 'Encerrada') {
    if (!['Encerrada', 'Inativa'].includes(situacao)) falhar('Situação inválida.');
    const t = obter(id);
    if (situacao === 'Encerrada') {
      const verificacao = verificarEncerramento(id);
      if (!verificacao.podeEncerrar)
        falhar(
          `A turma ainda possui vínculos acadêmicos pendentes. ${verificacao.pendencias.join(' ')}`,
        );
    } else if (
      ocupacaoIndefinida(t) ||
      alunosMatriculados(t).length ||
      Object.keys(t.professores ?? {}).length ||
      t.horarios?.length
    )
      falhar(
        'Esta turma possui alunos, professores ou horários ativos. Trate os vínculos antes do encerramento.',
      );
    const todas = todasTurmas(),
      alvo = todas.find((t) => t.id === id);
    alvo.situacao = situacao;
    alvo.encerradoEm = hoje();
    gravar(CHAVES.turmas, todas);
  }
  function verificarEncerramento(id) {
    const turma = obter(id);
    return avaliarEncerramentoTurma({
      turma,
      alunos: alunosMatriculados(turma),
      aulas: ler(CHAVES.aulas),
      hoje: hoje(),
      aberta: emAberto(turma),
      ocupacaoIndefinida: ocupacaoIndefinida(turma),
    });
  }
  function prepararExemplosEncerramento() {
    const { escola } = contexto();
    const lista = turmas();
    const todas = todasTurmas();
    const registros = ler(CHAVES.aulas);
    let mudou = false;
    for (const [id, bloqueada] of [
      ['turma-demo-6a', false],
      ['turma-demo-6b', true],
    ]) {
      const turma = lista.find((t) => t.id === id);
      const original = turmasIniciais().find((t) => t.id === id);
      if (
        !turma ||
        !original ||
        escola.id !== 'escola-rede-1' ||
        anoTurma(turma) !== 2026 ||
        !turma.exemploHorarios ||
        turma.exemploEncerramento ||
        !emAberto(turma) ||
        turma.aulasNecessarias ||
        referencias(turma).length ||
        turma.alunosLista?.length !== original.alunosLista.length ||
        turma.alunosLista.some(
          (a, i) =>
            (typeof a === 'string' ? a : a.nome) !== original.alunosLista[i] ||
            (typeof a === 'object' &&
              (Object.hasOwn(a, 'situacaoFinal') ||
                (a.situacao &&
                  !['matriculado', 'ativo', 'confirmada', 'confirmado'].includes(
                    normalizar(a.situacao),
                  )))),
        )
      )
        continue;
      const exemplo = criarExemploEncerramento(turma, bloqueada);
      todas[todas.findIndex((t) => t.id === id)] = exemplo.turma;
      registros.push(...exemplo.aulas);
      mudou = true;
    }
    if (!mudou) return;
    const anteriores = [CHAVES.aulas, CHAVES.turmas].map((chave) => local.getItem(chave));
    try {
      local.setItem(CHAVES.aulas, JSON.stringify(registros));
      local.setItem(CHAVES.turmas, JSON.stringify(todas));
    } catch {
      [CHAVES.aulas, CHAVES.turmas].forEach((chave, i) => {
        try {
          if (anteriores[i] === null && local.removeItem) local.removeItem(chave);
          else local.setItem(chave, anteriores[i] ?? '[]');
        } catch {}
      });
      falhar('Não foi possível preparar os exemplos de encerramento. Tente novamente.');
    }
    if (typeof window !== 'undefined')
      window.dispatchEvent(new CustomEvent('educahub:dados-atualizados'));
  }
  function professores({ ano = '', situacao = 'Vigente', busca = '', disciplina = '' } = {}) {
    const { escola, demonstracao } = contexto(),
      cadastros = ler(CHAVES.professores);
    let designacoes = ler(CHAVE_DESIGNACOES);
    if (!designacoes.length && demonstracao) {
      const turmasDemo = todasTurmas(),
        professoresDemo = [
          ...new Map(
            turmasDemo.flatMap((t) =>
              Object.values(t.professores ?? {}).map((professor) => [
                professor.professorId || professor.id,
                professor,
              ]),
            ),
          ).values(),
        ],
        disciplinasDemo = [...new Set(turmasDemo.flatMap((t) => Object.keys(t.professores ?? {})))],
        professoresExtras = [
          ['prof-extra-1', 'Camila Nogueira'],
          ['prof-extra-2', 'Diego Martins'],
          ['prof-extra-3', 'Fernanda Costa'],
          ['prof-extra-4', 'Gustavo Almeida'],
        ],
        exemplos = professoresDemo.flatMap((professor) =>
          disciplinasDemo.map((disciplina) => ({
            id: `demo:${professor.professorId || professor.id}:${disciplina}`,
            professorId: professor.professorId || professor.id,
            escolaId: escola.id,
            disciplinaId: disciplina,
            nome: professor.nome,
            matricula: '',
            ano: 2026,
            inicio: '2026-01-01',
            fim: '2026-12-31',
            cargaHoraria: 20,
            demonstrativa: true,
          })),
        );
      exemplos.push(
        ...professoresExtras.flatMap(([professorId, nome]) =>
          disciplinasDemo.map((disciplina) => ({
            id: `demo:${professorId}:${disciplina}`,
            professorId,
            escolaId: escola.id,
            disciplinaId: disciplina,
            nome,
            matricula: '',
            ano: 2026,
            inicio: '2026-01-01',
            fim: '2026-12-31',
            cargaHoraria: 20,
            demonstrativa: true,
          })),
        ),
      );
      designacoes = [...new Map(exemplos.map((d) => [d.id, d])).values()];
    }
    return designacoes
      .filter((d) => d.escolaId === escola.id && (!ano || Number(d.ano) === Number(ano)))
      .map((d) => {
        const p = cadastros.find((p) => p.id === d.professorId);
        const estado =
          d.situacao === 'Encerrada'
            ? 'Encerrada'
            : d.inicio > hoje()
              ? 'Futura'
              : (d.fim || `${d.ano}-12-31`) < hoje()
                ? 'Vigência finalizada'
                : 'Vigente';
        const ativo = d.demonstrativa
          ? true
          : p && (!p.situacaoFuncional || p.situacaoFuncional === 'Ativo');
        return {
          designacaoId: d.id,
          professorId: d.professorId,
          nome: p?.nome ?? d.nome ?? 'Cadastro indisponível',
          matricula: p?.matricula ?? d.matricula ?? '',
          disciplina: d.disciplinaId,
          cargaHoraria: Number(d.cargaHoraria),
          ano: Number(d.ano),
          inicio: d.inicio,
          fim: d.fim || `${d.ano}-12-31`,
          situacao: estado,
          elegivel: Boolean(ativo && estado === 'Vigente'),
        };
      })
      .filter(
        (p) =>
          (!situacao || p.situacao === situacao) &&
          (!disciplina || p.disciplina === disciplina) &&
          normalizar(`${p.nome} ${p.matricula}`).includes(normalizar(busca)),
      );
  }
  function designacaoValida(turma, designacaoId, disciplina) {
    const d = professores({ ano: anoTurma(turma), situacao: 'Vigente' }).find(
      (d) => d.designacaoId === designacaoId && d.disciplina === disciplina && d.elegivel,
    );
    if (!d)
      falhar(
        'O professor selecionado não possui uma designação compatível com esta unidade escolar.',
      );
    return d;
  }
  function atribuirProfessor(turmaId, disciplina, designacaoId) {
    const turma = obter(turmaId),
      d = designacaoValida(turma, designacaoId, disciplina);
    return atualizar(turmaId, (t) => {
      if (t.horarios?.some((h) => h.materia === disciplina))
        falhar('Trate os horários desta disciplina antes de substituir o professor.');
      (t.professores ||= {})[disciplina] = {
        id: d.professorId,
        nome: d.nome,
        professorId: d.professorId,
        designacaoId: d.designacaoId,
      };
      (t.designacoes ||= {})[disciplina] = d.designacaoId;
    });
  }
  function substituirProfessor(turmaId, disciplina, designacaoId) {
    const turma = obter(turmaId),
      d = designacaoValida(turma, designacaoId, disciplina);
    return atualizar(turmaId, (t) => {
      (t.professores ||= {})[disciplina] = {
        id: d.professorId,
        nome: d.nome,
        professorId: d.professorId,
        designacaoId: d.designacaoId,
      };
      (t.designacoes ||= {})[disciplina] = d.designacaoId;
      (t.horarios ?? [])
        .filter((h) => h.materia === disciplina)
        .forEach((h) => {
          h.professor = d.nome;
          h.professorId = d.professorId;
          h.designacaoId = d.designacaoId;
        });
    });
  }
  function desvincularProfessor(turmaId, disciplina) {
    return atualizar(turmaId, (t) => {
      delete t.professores[disciplina];
      if (t.designacoes) delete t.designacoes[disciplina];
      (t.horarios ?? [])
        .filter((h) => h.materia === disciplina)
        .forEach((h) => {
          delete h.professor;
          delete h.professorId;
          delete h.designacaoId;
        });
    });
  }
  function removerProfessor(turmaId, disciplina) {
    return atualizar(turmaId, (t) => {
      if (t.horarios?.some((h) => h.materia === disciplina))
        falhar('Remova ou ajuste os horários desta disciplina antes de retirar a atribuição.');
      delete t.professores[disciplina];
      if (t.designacoes) delete t.designacoes[disciplina];
    });
  }
  function salvarHorario(turmaId, dados, horarioId = '') {
    const t = obter(turmaId),
      designacaoId = dados.designacao || t.designacoes?.[dados.materia],
      d = designacaoValida(t, designacaoId, dados.materia);
    if (
      !['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'].includes(dados.dia) ||
      ![dados.inicio, dados.fim].every((h) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(h)) ||
      dados.inicio >= dados.fim
    )
      falhar('Confira o dia, a matéria e os horários.');
    const h = {
      id: horarioId || uuid(),
      dia: dados.dia,
      inicio: dados.inicio,
      fim: dados.fim,
      materia: dados.materia,
      disciplinaId: dados.materia,
      professor: d.nome,
      professorId: d.professorId,
      designacaoId: d.designacaoId,
    };
    const conflito = todasTurmas().some(
      (outra) =>
        anoTurma(outra) === anoTurma(t) &&
        outra.situacao !== 'Encerrada' &&
        (outra.horarios ?? []).some(
          (ant) =>
            ant.dia === h.dia &&
            ant.inicio < h.fim &&
            h.inicio < ant.fim &&
            (outra.id !== t.id || ant.id !== horarioId) &&
            (outra.id === t.id ||
              ant.professorId === h.professorId ||
              (!ant.professorId && ant.professor === h.professor) ||
              (outra.escolaId === t.escolaId && t.sala && t.sala === outra.sala)),
        ),
    );
    if (conflito) falhar('Conflito de turma, professor ou sala neste horário.');
    return atualizar(turmaId, (t) => {
      t.horarios ||= [];
      const indice = t.horarios.findIndex((horario) => horario.id === horarioId);
      if (indice >= 0) t.horarios[indice] = h;
      else t.horarios.push(h);
    });
  }
  const removerHorario = (turmaId, id) =>
    atualizar(turmaId, (t) => {
      t.horarios = (t.horarios ?? []).filter((h) => h.id !== id);
    });
  function adicionarAluno(turmaId, nome) {
    nome = texto(nome);
    if (!nome) falhar('Informe o nome do aluno.');
    return atualizar(turmaId, (t) => {
      if (!Number.isInteger(Number(t.capacidade)) || Number(t.capacidade) <= 0)
        falhar('Defina uma capacidade máxima válida antes de adicionar alunos.');
      if (alunosMatriculados(t).length >= Number(t.capacidade))
        falhar('A turma não possui vagas disponíveis.');
      (t.alunosLista ||= []).push({ id: uuid(), nome, situacao: 'Matriculado' });
    });
  }
  function removerAlunos(turmaId, indices) {
    return atualizar(turmaId, (t) => {
      t.alunosLista = (t.alunosLista ?? []).filter((a, i) => !indices.includes(i));
    });
  }
  function realocar(turmaId, destinoId, indices) {
    const origem = obter(turmaId),
      destino = obter(destinoId);
    if (
      origem.id === destino.id ||
      anoTurma(origem) !== anoTurma(destino) ||
      origem.serie !== destino.serie ||
      !emAberto(origem) ||
      !emAberto(destino)
    )
      falhar('Selecione outra turma ativa da mesma escola e do mesmo ano letivo e série.');
    if (ocupacaoIndefinida(origem) || ocupacaoIndefinida(destino))
      falhar('Regularize a lista de matrículas antigas antes da realocação.');
    if (!Number.isInteger(Number(destino.capacidade)) || Number(destino.capacidade) <= 0)
      falhar('Defina uma capacidade máxima válida na turma de destino.');
    const alunos = (
      origem.alunosLista ?? (Array.isArray(origem.alunos) ? origem.alunos : [])
    ).filter((a, i) => indices.includes(i));
    if (alunosMatriculados(destino).length + alunos.length > destino.capacidade)
      falhar('A turma de destino não possui vagas suficientes.');
    const todas = todasTurmas(),
      o = todas.find((t) => t.id === origem.id),
      d = todas.find((t) => t.id === destino.id);
    if (!Array.isArray(o.alunosLista)) o.alunosLista = Array.isArray(o.alunos) ? o.alunos : [];
    if (!Array.isArray(d.alunosLista)) d.alunosLista = Array.isArray(d.alunos) ? d.alunos : [];
    d.alunosLista = [...(d.alunosLista ?? []), ...alunos];
    o.alunosLista = o.alunosLista.filter((a, i) => !indices.includes(i));
    o.alunos = alunosMatriculados(o).length;
    d.alunos = alunosMatriculados(d).length;
    gravar(CHAVES.turmas, todas);
  }
  function cargaAcademica(designacao) {
    let minutos = 0;
    for (const t of turmas().filter(
      (t) => anoTurma(t) === designacao.ano && !['Encerrada', 'Inativa'].includes(t.situacao),
    ))
      for (const h of t.horarios ?? []) {
        if (
          !h.designacaoId &&
          (h.professorId === designacao.professorId || h.professor === designacao.nome)
        )
          return null;
        if (h.designacaoId !== designacao.designacaoId) continue;
        const inicio = /^(\d\d):(\d\d)$/.exec(h.inicio),
          fim = /^(\d\d):(\d\d)$/.exec(h.fim);
        if (!inicio || !fim) return null;
        minutos +=
          Number(fim[1]) * 60 + Number(fim[2]) - (Number(inicio[1]) * 60 + Number(inicio[2]));
      }
    return minutos / 60;
  }
  return {
    contexto,
    anos,
    ofertas,
    turmas,
    pendencias,
    obter,
    emAberto,
    salvarTurma,
    encerrarTurma,
    verificarEncerramento,
    prepararExemplosEncerramento,
    referencias,
    registrosVisiveis,
    professores,
    atribuirProfessor,
    substituirProfessor,
    desvincularProfessor,
    removerProfessor,
    salvarHorario,
    removerHorario,
    adicionarAluno,
    removerAlunos,
    realocar,
    cargaAcademica,
  };
}
