export function renderizarRegistros(servico, turma, lista) {
  lista.replaceChildren(
    ...servico
      .registrosVisiveis(turma)
      .filter((a) => a.conteudo)
      .map((a) => {
        const item = document.createElement('li');
        const titulo = document.createElement('strong');
        titulo.textContent = `${a.data} · ${a.turma ?? turma.nome} · ${a.materia ?? ''}`;
        const conteudo = document.createElement('p');
        conteudo.textContent = a.conteudo;
        item.append(titulo, conteudo);
        for (const aluno of a.alunos ?? [])
          if (aluno.observacao) {
            const obs = document.createElement('p');
            obs.textContent = `${aluno.nome}: ${aluno.observacao}`;
            item.append(obs);
          }
        return item;
      }),
  );
  if (!lista.children.length) {
    const item = document.createElement('li');
    item.textContent = 'Nenhuma aula registrada para esta turma.';
    lista.append(item);
  }
}
