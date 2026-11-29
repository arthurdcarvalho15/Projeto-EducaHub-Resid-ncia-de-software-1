export function configurarNavegacaoProfessor(documento = document, janela = window) {
  const perfil = documento.querySelector('.app[data-perfil="professor"]');
  if (!perfil) return () => {};

  function navegar(evento) {
    if (
      evento.defaultPrevented ||
      (evento.button !== undefined && evento.button !== 0) ||
      evento.ctrlKey ||
      evento.metaKey ||
      evento.shiftKey ||
      evento.altKey
    )
      return;
    const link = evento.target?.closest?.('a[href]');
    if (!link || !perfil.contains(link) || link.hasAttribute('download')) return;
    const alvo = link.getAttribute('target');
    if (alvo && alvo !== '_self') return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    const destino = new URL(href, janela.location.href);
    if (
      destino.origin !== janela.location.origin ||
      !/(?:^|\/)professor(?:\/|$)/.test(destino.pathname)
    )
      return;
    evento.preventDefault();
    janela.location.assign(destino.href);
  }

  janela.addEventListener('click', navegar, true);
  return () => janela.removeEventListener('click', navegar, true);
}

if (typeof document !== 'undefined') configurarNavegacaoProfessor();
