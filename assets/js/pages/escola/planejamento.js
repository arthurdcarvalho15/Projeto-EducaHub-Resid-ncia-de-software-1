import { CHAVES } from '../../services/prototipo.js';

export function salvarMateria(dados, local = localStorage) {
  const materias = JSON.parse(local.getItem(CHAVES.materias) ?? '[]');
  if (!Array.isArray(materias)) throw new Error('Os registros de matérias estão indisponíveis.');
  const novo = {
    nome: String(dados.nome ?? '').trim(),
    aulasSemana: Number(dados.aulasSemana),
    descricao: String(dados.descricao ?? '').trim(),
  };
  if (
    !novo.nome ||
    !Number.isInteger(novo.aulasSemana) ||
    novo.aulasSemana < 1 ||
    novo.aulasSemana > 40
  )
    throw new Error('Confira a matéria e a carga semanal em aulas.');
  const indice = materias.findIndex(
    (m) => m.nome.toLocaleLowerCase() === novo.nome.toLocaleLowerCase(),
  );
  if (indice < 0) materias.push(novo);
  else materias[indice] = { ...materias[indice], ...novo };
  local.setItem(CHAVES.materias, JSON.stringify(materias));
  return materias;
}
