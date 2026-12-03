import { ETAPAS } from './gestao-escola.js';
import { cursosDemonstrativos } from './cursos-exemplo.js';

export const CHAVE_CURSOS = 'educahub:secretaria:cursos:v1';
export { ETAPAS };
export const normalizarCurso = (valor) =>
  String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
const texto = (valor, limite, campo) => {
  if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > limite)
    throw new Error(`Preencha ${campo} com até ${limite} caracteres.`);
  return valor.trim().replace(/\s+/g, ' ');
};

export function criarServicoCursos({
  local = localStorage,
  uuid = () => crypto.randomUUID(),
} = {}) {
  function listar() {
    let registros;
    try {
      registros = JSON.parse(local.getItem(CHAVE_CURSOS) ?? '[]');
      if (
        !Array.isArray(registros) ||
        registros.some(
          (c) =>
            !c ||
            typeof c.id !== 'string' ||
            !c.id ||
            typeof c.nome !== 'string' ||
            !Object.hasOwn(ETAPAS, c.etapa) ||
            !Array.isArray(c.series) ||
            !c.series.length ||
            c.series.some((s) => !ETAPAS[c.etapa].includes(s)) ||
            !Array.isArray(c.componentes) ||
            !c.componentes.length ||
            c.componentes.some((v) => typeof v !== 'string' || !v.trim()),
        ) ||
        new Set(registros.map((c) => c.id)).size !== registros.length
      )
        throw new Error();
    } catch {
      throw new Error('Não foi possível ler os cursos locais. Nenhum cadastro foi alterado.');
    }
    return registros;
  }
  function gravar(registros) {
    try {
      local.setItem(CHAVE_CURSOS, JSON.stringify(registros));
    } catch {
      throw new Error(
        'Não foi possível salvar os cursos neste navegador. Os dados existentes foram preservados.',
      );
    }
    if (typeof window !== 'undefined')
      window.dispatchEvent(
        new CustomEvent('educahub:dados-atualizados', { detail: { chave: CHAVE_CURSOS } }),
      );
  }
  function incluirDemonstrativos() {
    const registros = listar();
    const novos = cursosDemonstrativos.filter(
      (exemplo) =>
        !registros.some(
          (curso) =>
            curso.id === exemplo.id ||
            (normalizarCurso(curso.nome) === normalizarCurso(exemplo.nome) &&
              curso.etapa === exemplo.etapa &&
              curso.series.some((serie) => exemplo.series.includes(serie))),
        ),
    );
    if (novos.length) gravar([...registros, ...structuredClone(novos)]);
  }
  function salvar(dados, id = null) {
    const registros = listar();
    const anterior = id === null ? null : registros.find((c) => c.id === id);
    if (id !== null && !anterior)
      throw new Error('Curso não encontrado. Reabra a lista de cursos.');
    const nome = texto(dados.nome, 120, 'o nome do curso');
    const etapa = dados.etapa;
    if (!Object.hasOwn(ETAPAS, etapa)) throw new Error('Selecione uma etapa de ensino válida.');
    if (
      !Array.isArray(dados.series) ||
      !dados.series.length ||
      dados.series.some((s) => !ETAPAS[etapa].includes(s))
    )
      throw new Error('Selecione ao menos uma série compatível com a etapa.');
    const series = [...new Set(dados.series)];
    if (
      !Array.isArray(dados.componentes) ||
      !dados.componentes.length ||
      dados.componentes.length > 100
    )
      throw new Error('Informe de 1 a 100 componentes curriculares.');
    const componentes = dados.componentes.map((c) => texto(c, 80, 'o componente curricular'));
    if (new Set(componentes.map(normalizarCurso)).size !== componentes.length)
      throw new Error(
        'Há componentes curriculares repetidos. Mantenha cada componente uma única vez.',
      );
    if (
      registros.some(
        (c) =>
          c.id !== id &&
          normalizarCurso(c.nome) === normalizarCurso(nome) &&
          c.etapa === etapa &&
          c.series.some((s) => series.includes(s)),
      )
    )
      throw new Error(
        'Já existe um curso com esse nome para uma das séries selecionadas nesta etapa.',
      );
    const curso = { ...anterior, id: anterior?.id ?? uuid(), nome, etapa, series, componentes };
    if (registros.some((c) => c.id === curso.id && c.id !== id))
      throw new Error('Não foi possível gerar a identificação do curso. Tente novamente.');
    if (anterior) registros[registros.findIndex((c) => c.id === id)] = curso;
    else registros.push(curso);
    gravar(registros);
    return curso;
  }
  return { listar, salvar, incluirDemonstrativos };
}
