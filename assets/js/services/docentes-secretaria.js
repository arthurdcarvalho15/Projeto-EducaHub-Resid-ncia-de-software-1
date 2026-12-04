import { CHAVES } from './prototipo.js';
import { cpfValidator } from '../utils/cpfValidator.js';
import { professoresExemploSecretaria } from './professores-exemplo-secretaria.js';

export const CHAVE_DESIGNACOES = 'educahub:designacoes:v1';
export const DOCUMENTOS = [
  ['ficha', 'Ficha cadastral'],
  ['foto', 'Fotografia 3x4'],
  ['identidade', 'Documento de identidade'],
  ['cpf', 'CPF'],
  ['titulo', 'Título eleitoral'],
  ['residencia', 'Comprovante de residência'],
  ['formacao', 'Comprovante de formação acadêmica'],
  ['pis', 'Inscrição no PIS/PASEP'],
  ['conta', 'Comprovante de conta salário'],
  ['militar', 'Documentação militar', true],
  ['aso', 'Atestado de Saúde Ocupacional (ASO)'],
  ['acumulacao', 'Declaração de não acumulação de cargos públicos'],
  ['antecedentes', 'Certidão de antecedentes criminais'],
  ['quitacao', 'Certidão de quitação eleitoral'],
  ['crimesEleitorais', 'Certidão de crimes eleitorais'],
  ['criminalEstadual', 'Certidão negativa criminal estadual'],
  ['criminalFederal', 'Certidão negativa criminal federal'],
];
export const DISCIPLINAS = [
  'Arte',
  'Biologia',
  'Ciências',
  'Educação Física',
  'Ensino Religioso',
  'Filosofia',
  'Física',
  'Geografia',
  'História',
  'Língua Espanhola',
  'Língua Inglesa',
  'Língua Portuguesa',
  'Matemática',
  'Química',
  'Sociologia',
];
export const normalizar = (v) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const texto = (v) => String(v ?? '').trim();
const digitos = (v) => texto(v).replace(/\D/g, '');
const falhar = (mensagem) => {
  throw new Error(mensagem);
};
export const hojeLocal = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
function dataValida(v) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    !Number.isNaN(Date.parse(v)) &&
    new Date(v).toISOString().slice(0, 10) === v
  );
}
export function situacaoDocumental(p) {
  if (!p.documentos) return 'Regular'; // Cadastros anteriores permanecem elegíveis.
  return DOCUMENTOS.every(
    ([id, , condicional]) =>
      p.documentos[id] === 'Conferido' || (condicional && p.documentos[id] === 'Não se aplica'),
  )
    ? 'Regular'
    : 'Pendente';
}
export const situacaoFuncional = (p) => p.situacaoFuncional ?? 'Ativo';
export const cargoServidor = (p) => p.cargo ?? 'Professor';
export const cargoDocente = (p) =>
  /^(professor(a)?|docente)(\s|$)/.test(normalizar(cargoServidor(p)));
export const elegivel = (p) =>
  Boolean(p) &&
  cargoDocente(p) &&
  situacaoFuncional(p) === 'Ativo' &&
  situacaoDocumental(p) === 'Regular' &&
  Boolean(p.matricula);
export const disciplinasProfessor = (p) => p.disciplinas ?? (p.disciplina ? [p.disciplina] : []);

export function criarServicoDocentes({
  local = localStorage,
  escolas = () => [],
  hoje = hojeLocal,
  uuid = () => crypto.randomUUID(),
} = {}) {
  function ler(chave, padrao = []) {
    const bruto = local.getItem(chave);
    if (bruto === null) return structuredClone(padrao);
    let valor;
    try {
      valor = JSON.parse(bruto);
    } catch {
      falhar('Os dados locais estão inválidos. Nenhum registro foi alterado.');
    }
    if (!Array.isArray(valor))
      falhar('Os dados locais estão inválidos. Nenhum registro foi alterado.');
    return valor;
  }
  function gravar(chave, registros, mensagem) {
    try {
      local.setItem(chave, JSON.stringify(registros));
    } catch {
      falhar(mensagem);
    }
    if (typeof window !== 'undefined')
      window.dispatchEvent(new CustomEvent('educahub:dados-atualizados', { detail: { chave } }));
  }
  function professores() {
    const lista = ler(CHAVES.professores);
    let mudou = false;
    let identificadores = {};
    try {
      identificadores =
        JSON.parse(local.getItem('educahub:professor:identificadores:v1') ?? '{}') ?? {};
    } catch {
      falhar('Os identificadores locais estão inválidos. Nenhum registro foi alterado.');
    }
    lista.forEach((p) => {
      if (!p.id) {
        p.id = identificadores[`professor:${p.cpf ?? p.nome}`] ?? uuid();
        mudou = true;
      }
    });
    if (mudou)
      gravar(
        CHAVES.professores,
        lista,
        'Não foi possível identificar os cadastros anteriores. Tente novamente.',
      );
    return lista;
  }
  const designacoes = () => ler(CHAVE_DESIGNACOES);
  function prepararExemplos() {
    const lista = professores();
    const novos = professoresExemploSecretaria.filter(
      (exemplo) =>
        !lista.some(
          (p) =>
            p.id === exemplo.id ||
            (p.cpf && digitos(p.cpf) === exemplo.cpf) ||
            normalizar(p.matricula) === normalizar(exemplo.matricula),
        ),
    );
    if (!novos.length) return 0;
    const exemplos = novos.map((exemplo) => ({
      ...structuredClone(exemplo),
      documentos: Object.fromEntries(DOCUMENTOS.map(([id]) => [id, 'Conferido'])),
      atualizadoEm: hoje(),
    }));
    gravar(
      CHAVES.professores,
      [...lista, ...exemplos],
      'Não foi possível preparar os professores fictícios. Tente novamente.',
    );
    return exemplos.length;
  }
  const escolasDisponiveis = () => escolas().filter((e) => e.id && e.nome);
  function disciplinas() {
    return [
      ...new Set(
        [
          ...DISCIPLINAS,
          ...ler(CHAVES.materias).map((m) => m.nome),
          ...professores().flatMap(disciplinasProfessor),
        ].filter(Boolean),
      ),
    ].sort();
  }
  function intervalo(d) {
    const ano = Number(d.ano);
    return [
      d.inicio > `${ano}-01-01` ? d.inicio : `${ano}-01-01`,
      d.fim && d.fim < `${ano}-12-31` ? d.fim : `${ano}-12-31`,
    ];
  }
  const sobrepoe = (a, b) => {
    const [ai, af] = intervalo(a),
      [bi, bf] = intervalo(b);
    return ai <= bf && bi <= af;
  };
  const vigente = (d, data = hoje()) => {
    const [i, f] = intervalo(d);
    return d.situacao !== 'Encerrada' && i <= data && f >= data;
  };
  const naoEncerrada = (d) => d.situacao !== 'Encerrada' && intervalo(d)[1] >= hoje();
  function distribuida(professorId, periodo, ignorarId) {
    const candidatos = designacoes().filter(
      (d) => d.professorId === professorId && d.id !== ignorarId && sobrepoe(d, periodo),
    );
    const [inicio, fim] = intervalo(periodo);
    // O pico simultâneo evita somar indevidamente designações consecutivas.
    const pontos = [
      inicio,
      ...candidatos.map((d) => intervalo(d)[0]).filter((d) => d >= inicio && d <= fim),
    ];
    return Math.max(
      0,
      ...pontos.map((data) =>
        candidatos.reduce((s, d) => {
          const [i, f] = intervalo(d);
          return s + (i <= data && f >= data ? Number(d.cargaHoraria) : 0);
        }, 0),
      ),
    );
  }
  function disponibilidade(professorId, periodo, ignorarId) {
    const p = professores().find((p) => p.id === professorId);
    const contratada = Number(p?.cargaHoraria) || 0,
      comprometida = distribuida(professorId, periodo, ignorarId);
    return { contratada, comprometida, disponivel: contratada - comprometida };
  }
  function salvarProfessor(dados, id) {
    const lista = professores(),
      anterior = id ? lista.find((p) => p.id === id) : null;
    if (id && !anterior) falhar('Professor não encontrado.');
    const p = {};
    for (const campo of [
      'nome',
      'cpf',
      'rg',
      'nascimento',
      'telefone',
      'email',
      'cep',
      'municipio',
      'endereco',
      'matricula',
      'formacao',
      'instituicao',
      'vinculo',
      'ingresso',
      'diretoria',
      'situacaoFuncional',
      'fimContrato',
    ])
      p[campo] = texto(dados[campo]);
    p.cargo = texto(dados.cargo ?? anterior?.cargo ?? 'Professor');
    if (!p.cargo || p.cargo.length > 80) falhar('Informe um cargo com até 80 caracteres.');
    for (const campo of [
      'nome',
      'cpf',
      'rg',
      'nascimento',
      'telefone',
      'email',
      'cep',
      'municipio',
      'endereco',
      'formacao',
      'instituicao',
      'vinculo',
      'ingresso',
      'situacaoFuncional',
    ])
      if (!p[campo]) falhar('Preencha os campos obrigatórios.');
    if (!cpfValidator(p.cpf)) falhar('Informe um CPF válido.');
    p.cpf = digitos(p.cpf);
    if (lista.some((outro) => outro.id !== id && outro.cpf && digitos(outro.cpf) === p.cpf))
      falhar('Já existe um servidor com este CPF.');
    if (
      p.matricula &&
      lista.some(
        (outro) => outro.id !== id && normalizar(outro.matricula) === normalizar(p.matricula),
      )
    )
      falhar('Já existe um servidor com esta matrícula funcional.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) falhar('Informe um e-mail válido.');
    if (![10, 11].includes(digitos(p.telefone).length) || digitos(p.cep).length !== 8)
      falhar('Informe telefone e CEP válidos.');
    if (!dataValida(p.nascimento) || p.nascimento > hoje())
      falhar('Informe uma data de nascimento válida, sem data futura.');
    if (!dataValida(p.ingresso) || p.ingresso < p.nascimento)
      falhar('Informe uma data de ingresso válida.');
    if (!['Efetivo', 'Temporário'].includes(p.vinculo)) falhar('Selecione o tipo de vínculo.');
    if (p.vinculo === 'Temporário' && (!dataValida(p.fimContrato) || p.fimContrato < p.ingresso))
      falhar('Informe o término do contrato temporário, após o ingresso.');
    if (p.vinculo === 'Efetivo') p.fimContrato = '';
    p.cargaHoraria = Number(dados.cargaHoraria);
    if (!Number.isFinite(p.cargaHoraria) || p.cargaHoraria <= 0)
      falhar('Informe uma carga horária semanal maior que zero.');
    p.disciplinas = cargoDocente(p)
      ? [...new Set((dados.disciplinas ?? []).map(texto).filter(Boolean))]
      : [];
    if (
      cargoDocente(p) &&
      (!p.disciplinas.length || p.disciplinas.some((d) => !disciplinas().includes(d)))
    )
      falhar('Selecione pelo menos uma disciplina ou área de atuação válida.');
    p.disciplina = p.disciplinas[0] ?? '';
    p.contato = p.email;
    if (anterior && anterior.nome !== p.nome) {
      const usaNome = (valor) => valor === anterior.nome;
      const temReferenciaAntiga =
        ler(CHAVES.turmas).some(
          (t) =>
            Object.values(t.professores ?? {}).some(usaNome) ||
            (t.horarios ?? []).some((h) => usaNome(h.professor)),
        ) || ler(CHAVES.aulas).some((a) => usaNome(a.professor) || usaNome(a.professorNome));
      if (temReferenciaAntiga)
        falhar(
          'Este nome está relacionado a registros acadêmicos antigos. A alteração exige uma migração desses vínculos; os demais dados podem ser atualizados.',
        );
    }
    if (!['Cadastro pendente', 'Ativo', 'Inativo'].includes(p.situacaoFuncional))
      falhar('Selecione a situação funcional.');
    if (!p.matricula) p.situacaoFuncional = 'Cadastro pendente';
    p.documentos = {};
    DOCUMENTOS.forEach(([chave, , condicional]) => {
      const estado = dados.documentos?.[chave] ?? 'Pendente';
      if (
        ![
          'Pendente',
          'Apresentado',
          'Conferido',
          ...(condicional ? ['Não se aplica'] : []),
        ].includes(estado)
      )
        falhar(
          'Situação documental inválida. Não se aplica é exclusivo dos documentos condicionais.',
        );
      p.documentos[chave] = estado;
    });
    const vinculos = designacoes().filter((d) => d.professorId === id && naoEncerrada(d));
    if (vinculos.length && !cargoDocente(p))
      falhar('Encerre ou trate as designações ativas antes de alterar o cargo docente.');
    if (vinculos.length && (p.situacaoFuncional !== 'Ativo' || situacaoDocumental(p) !== 'Regular'))
      falhar('Encerre ou trate as designações ativas antes de tornar este cadastro inelegível.');
    if (vinculos.some((d) => !p.disciplinas.includes(d.disciplinaId)))
      falhar('A disciplina está em uma designação ativa e não pode ser removida.');
    if (p.fimContrato && vinculos.some((d) => intervalo(d)[1] > p.fimContrato))
      falhar('O contrato não pode terminar antes das designações ativas.');
    for (const d of designacoes().filter((d) => d.professorId === id))
      if (distribuida(id, d) > p.cargaHoraria)
        falhar('A carga contratada não pode ser menor que a carga já distribuída.');
    const salvo = {
      ...anterior,
      ...p,
      id: anterior?.id ?? uuid(),
      origem: anterior?.origem ?? (anterior ? 'legado' : 'secretaria'),
      atualizadoEm: hoje(),
    };
    if (anterior) lista[lista.indexOf(anterior)] = salvo;
    else lista.push(salvo);
    gravar(CHAVES.professores, lista, 'Não foi possível salvar o servidor. Tente novamente.');
    return salvo;
  }
  function inativar(id) {
    const lista = professores(),
      p = lista.find((p) => p.id === id);
    if (!p) falhar('Servidor não encontrado.');
    if (designacoes().some((d) => d.professorId === id && naoEncerrada(d)))
      falhar('Encerre as designações ativas antes de inativar o servidor.');
    p.situacaoFuncional = 'Inativo';
    gravar(CHAVES.professores, lista, 'Não foi possível salvar o servidor. Tente novamente.');
  }
  function dependencias(d) {
    const p = professores().find((p) => p.id === d.professorId),
      escola = escolasDisponiveis().find((e) => e.id === d.escolaId);
    return ler(CHAVES.turmas).some((t) => {
      if (
        t.ativa === false ||
        t.situacao === 'Encerrada' ||
        (t.ano && Number(t.ano) !== Number(d.ano))
      )
        return false;
      if (t.escolaId && t.escolaId !== d.escolaId) return false;
      if (t.escola && escola && t.escola !== escola.nome) return false;
      const mesmo = (v) =>
        v === d.professorId ||
        v === p?.nome ||
        v?.professorId === d.professorId ||
        v?.designacaoId === d.id;
      return (
        Object.values(t.professores ?? {}).some(mesmo) ||
        (t.horarios ?? []).some(
          (h) => h.designacaoId === d.id || mesmo(h.professorId) || mesmo(h.professor),
        )
      );
    });
  }
  function salvarDesignacao(dados, id) {
    const lista = designacoes(),
      anterior = id ? lista.find((d) => d.id === id) : null;
    if (id && !anterior) falhar('Designação não encontrada.');
    if (anterior?.situacao === 'Encerrada')
      falhar('Designações encerradas são preservadas somente para consulta.');
    if (!dados.professorId) falhar('Selecione um professor para realizar a designação.');
    const p = professores().find((p) => p.id === dados.professorId);
    if (!elegivel(p)) falhar('O professor selecionado não está disponível para designação.');
    if (!dados.escolaId || !escolasDisponiveis().some((e) => e.id === dados.escolaId))
      falhar('Selecione uma unidade escolar.');
    if (!disciplinasProfessor(p).includes(dados.disciplinaId))
      falhar('A disciplina selecionada não corresponde à área de atuação do professor.');
    const d = {
      id: anterior?.id ?? uuid(),
      professorId: p.id,
      escolaId: dados.escolaId,
      disciplinaId: dados.disciplinaId,
      ano: Number(dados.ano),
      cargaHoraria: Number(dados.cargaHoraria),
      inicio: texto(dados.inicio),
      fim: texto(dados.fim),
      observacoes: texto(dados.observacoes),
      situacao: 'Ativa',
    };
    if (!Number.isInteger(d.ano) || d.ano < 2020 || d.ano > 2100)
      falhar('Informe um ano letivo válido.');
    if (
      !dataValida(d.inicio) ||
      !d.inicio.startsWith(`${d.ano}-`) ||
      (d.fim && (!dataValida(d.fim) || !d.fim.startsWith(`${d.ano}-`)))
    )
      falhar('Informe datas válidas dentro do ano letivo selecionado.');
    if (d.fim && d.fim < d.inicio)
      falhar('A data de encerramento não pode ser anterior à data de início.');
    if (p.fimContrato && intervalo(d)[1] > p.fimContrato)
      falhar('A designação ultrapassa o término do contrato temporário.');
    if (!Number.isFinite(d.cargaHoraria) || d.cargaHoraria <= 0)
      falhar('Informe uma carga horária semanal maior que zero.');
    if (
      lista.some(
        (outro) =>
          outro.id !== id &&
          outro.professorId === p.id &&
          outro.escolaId === d.escolaId &&
          outro.disciplinaId === d.disciplinaId &&
          outro.ano === d.ano &&
          sobrepoe(outro, d),
      )
    )
      falhar('Já existe uma designação correspondente para este professor e esta unidade escolar.');
    if (d.cargaHoraria > disponibilidade(p.id, d, id).disponivel)
      falhar('A carga horária informada ultrapassa a disponibilidade do professor.');
    if (
      anterior &&
      dependencias(anterior) &&
      ['professorId', 'escolaId', 'disciplinaId', 'ano', 'inicio', 'fim'].some(
        (c) => d[c] !== anterior[c],
      )
    )
      falhar(
        'Esta designação possui vínculos acadêmicos ativos que precisam ser tratados antes da alteração.',
      );
    if (anterior && dependencias(anterior) && d.cargaHoraria < anterior.cargaHoraria)
      falhar('Trate os vínculos acadêmicos ativos antes de reduzir a carga horária.');
    if (anterior) lista[lista.indexOf(anterior)] = { ...anterior, ...d };
    else lista.push(d);
    gravar(CHAVE_DESIGNACOES, lista, 'Não foi possível salvar a designação. Tente novamente.');
    return d;
  }
  function encerrar(id, fim) {
    const lista = designacoes(),
      d = lista.find((d) => d.id === id);
    if (!d || d.situacao === 'Encerrada') falhar('Selecione uma designação ativa.');
    if (
      !dataValida(fim) ||
      fim < d.inicio ||
      !fim.startsWith(`${d.ano}-`) ||
      fim > hoje() ||
      (d.fim && fim > d.fim)
    )
      falhar('Informe uma data de encerramento válida, dentro da vigência e sem data futura.');
    if (dependencias(d))
      falhar(
        'Esta designação possui vínculos acadêmicos ativos que precisam ser tratados antes do encerramento.',
      );
    d.fim = fim;
    d.situacao = 'Encerrada';
    gravar(CHAVE_DESIGNACOES, lista, 'Não foi possível salvar a designação. Tente novamente.');
  }
  function professoresDaEscola(escolaId, data = hoje()) {
    const pessoas = professores();
    return designacoes()
      .filter((d) => d.escolaId === escolaId && vigente(d, data))
      .map((d) => {
        const p = pessoas.find((p) => p.id === d.professorId);
        return {
          designacaoId: d.id,
          professorId: d.professorId,
          nome: p?.nome ?? 'Cadastro indisponível',
          matricula: p?.matricula ?? '',
          disciplina: d.disciplinaId,
          cargaHoraria: d.cargaHoraria,
          situacao: d.situacao,
        };
      });
  }
  return {
    professores,
    prepararExemplos,
    designacoes,
    escolas: escolasDisponiveis,
    disciplinas,
    salvarProfessor,
    inativar,
    salvarDesignacao,
    encerrar,
    disponibilidade,
    vigente,
    naoEncerrada,
    dependencias,
    professoresDaEscola,
  };
}
