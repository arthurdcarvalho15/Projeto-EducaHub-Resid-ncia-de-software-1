export function elemento(tag, texto, atributos = {}) {
  const el = document.createElement(tag);
  if (texto !== undefined) el.textContent = String(texto);
  for (const [chave, valor] of Object.entries(atributos)) el.setAttribute(chave, String(valor));
  return el;
}
export function opcoes(select, itens, rotulo = 'Selecione') {
  select.replaceChildren(
    elemento('option', rotulo, { value: '' }),
    ...itens.map((item) => elemento('option', item.nome, { value: item.id })),
  );
  select.value = '';
  select.disabled = !itens.length;
}
export function avisar(texto, erro = false) {
  const status = document.getElementById('prof-status');
  status.textContent = texto;
  status.classList.toggle('prof-erro', erro);
  status.setAttribute('aria-live', erro ? 'assertive' : 'polite');
}
export function identificarProfessor(ctx) {
  document.getElementById('professor-ativo').textContent = ctx.professor
    ? `${ctx.professor.nome} · Professor`
    : 'Nenhum professor identificado na sessão simulada.';
  document.getElementById('acessar-professor').hidden = Boolean(ctx.professor);
  document.getElementById('prof-funcionalidades').hidden = !ctx.professor;
  let aviso = document.getElementById('prof-demonstracao');
  if (!aviso) {
    aviso = elemento('p', undefined, { id: 'prof-demonstracao', class: 'card' });
    document.getElementById('prof-status').before(aviso);
  }
  aviso.hidden = !ctx.demonstracao;
  aviso.textContent =
    'Demonstração com turmas, alunos, notas e aulas fictícios. As alterações são salvas apenas neste navegador.';
  if (!ctx.professor) {
    const nome = document.querySelector('.topo-usuario .negrito');
    if (nome) nome.textContent = 'Professor não identificado';
    const descricao = document.querySelector('.topo-usuario .suave');
    if (descricao) descricao.textContent = 'Sessão não identificada';
    document
      .querySelector('.topo-usuario')
      ?.setAttribute('aria-label', 'Configurações do perfil professor');
    avisar('Acesse como professor para continuar.', true);
    return false;
  }
  const nome = document.querySelector('.topo-usuario .negrito');
  if (nome) nome.textContent = ctx.professor.nome;
  const descricao = document.querySelector('.topo-usuario .suave');
  const disciplinas = [
    ...new Set(
      ctx.turmas.flatMap((turma) => turma.disciplinas.map((disciplina) => disciplina.nome)),
    ),
  ];
  if (descricao)
    descricao.textContent = disciplinas.length
      ? `Professor de ${disciplinas.join(', ')}`
      : 'Professor';
  document
    .querySelector('.topo-usuario')
    ?.setAttribute('aria-label', `${ctx.professor.nome}: abrir configurações`);
  return true;
}
