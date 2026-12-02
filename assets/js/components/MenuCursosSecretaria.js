const perfil = document.querySelector('.app')?.dataset.perfil;
if (perfil === 'secretaria') {
  const destino = new URL('../../../secretaria/', import.meta.url);
  destino.searchParams.set('aba', 'cursos');
  const lista = document.querySelector('#menu-lateral .menu-lista');
  const item = document.createElement('li');
  item.setAttribute('data-scope-7xoob3d3', '');
  const link = document.createElement('a');
  link.setAttribute('data-scope-7xoob3d3', '');
  link.href = destino.href;
  link.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M4 3h13a3 3 0 0 1 3 3v15H7a3 3 0 0 1-3-3V3Zm0 15a3 3 0 0 1 3-3h13M8 7h8M8 11h5"/></svg><span data-scope-7xoob3d3>Cursos</span>';
  item.append(link);
  const escolas = lista?.querySelector('a[href$="/secretaria/escolas/"]')?.closest('li');
  if (escolas) escolas.after(item);
  else lista?.append(item);
  if (
    location.pathname.replace(/index\.html$/, '') === destino.pathname &&
    new URLSearchParams(location.search).get('aba') === 'cursos'
  ) {
    lista?.querySelectorAll('[aria-current]').forEach((a) => a.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'page');
    await import('../pages/secretaria/cursos.js');
  }
}
