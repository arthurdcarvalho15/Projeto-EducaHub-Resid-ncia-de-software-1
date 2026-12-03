import { eventosProfessor, diaSemana } from './calendario-professor.js';

export const CHAVE_CALENDARIOS = 'educahub:secretaria:calendarios:v1';
export const TIPOS_EVENTO = {
  avaliacao: { texto: 'Avaliação', simbolo: 'A', tom: 'alerta' },
  feriado: { texto: 'Feriado', simbolo: 'F', tom: 'info' },
  prazo: { texto: 'Prazo', simbolo: 'P', tom: 'perigo' },
  reuniao: { texto: 'Reunião', simbolo: 'R', tom: 'neutro' },
  evento: { texto: 'Evento', simbolo: 'E', tom: 'sucesso' },
};
const normalizar = (v) =>
  v
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
const anoValido = (ano) => Number.isInteger(ano) && ano >= 1900 && ano <= 2100;
const textoValido = (v, limite, obrigatorio = true) =>
  typeof v === 'string' && v.length <= limite && (!obrigatorio || Boolean(v.trim()));
function texto(v, limite, rotulo, obrigatorio = true) {
  if (!textoValido(v, limite, obrigatorio))
    throw new Error(`Preencha ${rotulo} com até ${limite} caracteres.`);
  return v.trim();
}
const eventoValido = (e, ano) =>
  e &&
  textoValido(e.id, 100) &&
  textoValido(e.titulo, 160) &&
  typeof e.data === 'string' &&
  diaSemana(e.data) !== null &&
  Number(e.data.slice(0, 4)) === ano &&
  Object.hasOwn(TIPOS_EVENTO, e.tipo) &&
  textoValido(e.descricao, 1000, false);
const calendarioValido = (c) =>
  c &&
  textoValido(c.id, 100) &&
  textoValido(c.nome, 120) &&
  anoValido(c.ano) &&
  textoValido(c.descricao, 1000, false) &&
  Array.isArray(c.eventos) &&
  c.eventos.every((e) => eventoValido(e, c.ano)) &&
  new Set(c.eventos.map((e) => e.id)).size === c.eventos.length;

export function calendarioInicial() {
  return {
    ativoId: 'calendario-rede-2026',
    calendarios: [
      {
        id: 'calendario-rede-2026',
        nome: 'Calendário da rede',
        ano: 2026,
        descricao: 'Calendário demonstrativo da rede estadual de ensino.',
        eventos: eventosProfessor.map((e, i) => ({
          id: `evento-rede-${i + 1}`,
          titulo: e.titulo,
          tipo: e.tipo,
          data: `${e.ano}-${String(e.mes).padStart(2, '0')}-${String(e.dia).padStart(2, '0')}`,
          descricao: '',
        })),
      },
    ],
  };
}
export function eventosDoMes(calendario, mes) {
  return calendario.eventos
    .filter(
      (e) => Number(e.data.slice(5, 7)) === mes && Number(e.data.slice(0, 4)) === calendario.ano,
    )
    .sort((a, b) => a.data.localeCompare(b.data) || a.titulo.localeCompare(b.titulo, 'pt-BR'));
}

export function criarServicoCalendarios({
  local = localStorage,
  uuid = () => crypto.randomUUID(),
} = {}) {
  function estado() {
    try {
      const bruto = local.getItem(CHAVE_CALENDARIOS);
      const valor = bruto === null ? calendarioInicial() : JSON.parse(bruto);
      if (
        !valor ||
        !Array.isArray(valor.calendarios) ||
        !valor.calendarios.length ||
        !valor.calendarios.every(calendarioValido) ||
        new Set(valor.calendarios.map((c) => c.id)).size !== valor.calendarios.length ||
        !valor.calendarios.some((c) => c.id === valor.ativoId)
      )
        throw new Error();
      return valor;
    } catch {
      throw new Error('Não foi possível ler os calendários locais. Nenhum dado foi alterado.');
    }
  }
  function gravar(valor) {
    try {
      local.setItem(CHAVE_CALENDARIOS, JSON.stringify(valor));
    } catch {
      throw new Error(
        'Não foi possível salvar neste navegador. As informações do formulário foram mantidas.',
      );
    }
    if (typeof window !== 'undefined')
      window.dispatchEvent(
        new CustomEvent('educahub:dados-atualizados', { detail: { chave: CHAVE_CALENDARIOS } }),
      );
  }
  function encontrar(valor, id) {
    const calendario = valor.calendarios.find((c) => c.id === id);
    if (!calendario)
      throw new Error('Calendário não encontrado. Selecione um calendário existente.');
    return calendario;
  }
  function identificar(registros) {
    const id = uuid();
    if (!textoValido(id, 100) || registros.some((r) => r.id === id))
      throw new Error('Não foi possível gerar um identificador. Tente novamente.');
    return id;
  }
  function selecionar(id) {
    const valor = estado();
    encontrar(valor, id);
    valor.ativoId = id;
    gravar(valor);
  }
  function salvarCalendario(dados, id = null) {
    const valor = estado();
    const anterior = id === null ? null : encontrar(valor, id);
    const nome = texto(dados.nome, 120, 'o nome do calendário');
    const ano = typeof dados.ano === 'number' ? dados.ano : Number(dados.ano);
    if (!anoValido(ano)) throw new Error('Informe um ano inteiro entre 1900 e 2100.');
    const descricao = texto(dados.descricao ?? '', 1000, 'a descrição', false);
    if (anterior?.eventos.some((e) => Number(e.data.slice(0, 4)) !== ano))
      throw new Error(
        'Este calendário tem eventos em outro ano. Mantenha o ano ou crie um novo calendário.',
      );
    if (
      valor.calendarios.some(
        (c) => c.id !== id && c.ano === ano && normalizar(c.nome) === normalizar(nome),
      )
    )
      throw new Error('Já existe um calendário com esse nome neste ano.');
    const calendario = {
      ...anterior,
      id: anterior?.id ?? identificar(valor.calendarios),
      nome,
      ano,
      descricao,
      eventos: anterior?.eventos ?? [],
    };
    if (anterior) valor.calendarios[valor.calendarios.findIndex((c) => c.id === id)] = calendario;
    else valor.calendarios.push(calendario);
    valor.ativoId = calendario.id;
    gravar(valor);
    return calendario;
  }
  function salvarEvento(calendarioId, dados, id = null) {
    const valor = estado();
    const calendario = encontrar(valor, calendarioId);
    const anterior = id === null ? null : calendario.eventos.find((e) => e.id === id);
    if (id !== null && !anterior)
      throw new Error('Evento não encontrado neste calendário. Atualize a lista.');
    const titulo = texto(dados.titulo, 160, 'o título do evento');
    if (
      typeof dados.data !== 'string' ||
      diaSemana(dados.data) === null ||
      Number(dados.data.slice(0, 4)) !== calendario.ano
    )
      throw new Error(`Informe uma data válida no ano ${calendario.ano}.`);
    if (!Object.hasOwn(TIPOS_EVENTO, dados.tipo))
      throw new Error('Selecione um tipo de evento válido.');
    const descricao = texto(dados.descricao ?? '', 1000, 'a descrição', false);
    if (
      calendario.eventos.some(
        (e) =>
          e.id !== id &&
          e.data === dados.data &&
          e.tipo === dados.tipo &&
          normalizar(e.titulo) === normalizar(titulo),
      )
    )
      throw new Error('Este evento já está cadastrado nesta data.');
    const evento = {
      ...anterior,
      id: anterior?.id ?? identificar(calendario.eventos),
      titulo,
      data: dados.data,
      tipo: dados.tipo,
      descricao,
    };
    if (anterior) calendario.eventos[calendario.eventos.findIndex((e) => e.id === id)] = evento;
    else calendario.eventos.push(evento);
    gravar(valor);
    return evento;
  }
  return { estado, selecionar, salvarCalendario, salvarEvento };
}
