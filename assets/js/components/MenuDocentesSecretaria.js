if (document.querySelector('.app')?.dataset.perfil === 'secretaria') {
  const inicio = new URL('../../../secretaria/', import.meta.url);
  const escolas = new URL('escolas/', inicio);
  const parametros = new URLSearchParams(location.search);
  const paginaAtual = location.pathname.replace(/index\.html$/, '');
  if (paginaAtual === inicio.pathname && parametros.get('aba') === 'professores') {
    parametros.set('aba', 'servidores');
    history.replaceState(null, '', `${location.pathname}?${parametros}${location.hash}`);
  }
  const atalhosAntigos = {
    '#professores-rede': 'servidores',
    '#servidores-rede': 'servidores',
    '#designacoes-rede': 'designacoes',
  };
  if (paginaAtual === escolas.pathname && atalhosAntigos[location.hash]) {
    const destino = new URL(inicio);
    destino.searchParams.set('aba', atalhosAntigos[location.hash]);
    location.replace(destino.href);
  }

  const lista = document.querySelector('#menu-lateral .menu-lista');
  let anterior = lista?.querySelector(`a[href$="${escolas.pathname}"]`)?.closest('li');
  for (const [aba, rotulo, icone] of [
    [
      'servidores',
      'Servidores',
      '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 3a4 4 0 0 1 0 8M22 21v-2a7 7 0 0 0-4-6"/>',
    ],
    [
      'designacoes',
      'Designações',
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18m-13 5 3 3 5-5"/>',
    ],
  ]) {
    const destino = new URL(inicio);
    destino.searchParams.set('aba', aba);
    const item = document.createElement('li');
    item.setAttribute('data-scope-7xoob3d3', '');
    const link = document.createElement('a');
    link.setAttribute('data-scope-7xoob3d3', '');
    link.href = destino.href;
    link.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icone}</svg><span data-scope-7xoob3d3>${rotulo}</span>`;
    item.append(link);
    if (anterior) anterior.after(item);
    else lista?.append(item);
    anterior = item;
    if (paginaAtual === inicio.pathname && parametros.get('aba') === aba) {
      lista?.querySelectorAll('[aria-current]').forEach((a) => a.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'page');
    }
  }

  if (
    paginaAtual === inicio.pathname &&
    ['servidores', 'designacoes'].includes(parametros.get('aba'))
  ) {
    const main = document.querySelector('main');
    main.innerHTML = '<p role="status">Carregando seção da Secretaria…</p>';
    try {
      await import('../pages/secretaria/professores.js');
    } catch {
      main.innerHTML =
        '<h1>Gestão de servidores e designações</h1><p role="alert">Não foi possível carregar esta seção. Recarregue a página para tentar novamente.</p>';
    }
  }
}
