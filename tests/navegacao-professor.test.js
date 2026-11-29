import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { configurarNavegacaoProfessor } from '../assets/js/pages/professor/navegacao.js';

function preparar(perfil = 'professor', base = 'http://localhost:4321/professor/') {
  let listener;
  const destinos = [];
  const app = { contains: (link) => link.interno !== false };
  const documento = { querySelector: () => (perfil === 'professor' ? app : null) };
  const localizacao = new URL(base);
  const janela = {
    location: {
      href: localizacao.href,
      origin: localizacao.origin,
      assign: (url) => destinos.push(url),
    },
    addEventListener: (tipo, callback, captura) => {
      assert.equal(tipo, 'click');
      assert.equal(captura, true);
      listener = callback;
    },
    removeEventListener: () => {
      listener = null;
    },
  };
  const limpar = configurarNavegacaoProfessor(documento, janela);
  function clicar(href, opcoes = {}) {
    const link = {
      interno: opcoes.interno,
      getAttribute: (nome) =>
        nome === 'href' ? href : nome === 'target' ? (opcoes.target ?? null) : null,
      hasAttribute: (nome) => nome === 'download' && Boolean(opcoes.download),
    };
    let impedido = false;
    const evento = {
      target: { closest: () => link },
      button: 0,
      ...opcoes,
      preventDefault: () => {
        impedido = true;
      },
    };
    listener?.(evento);
    return impedido;
  }
  return { clicar, destinos, limpar };
}

test('menu do professor abre chamada, notas, diário e comunicados sem depender da ação padrão do link', async () => {
  const ui = preparar();
  const destinos = ['chamada', 'notas', 'diario', 'comunicados'];
  for (const pagina of destinos) assert.equal(ui.clicar(`/professor/${pagina}/`), true);
  assert.deepEqual(
    ui.destinos,
    destinos.map((pagina) => `http://localhost:4321/professor/${pagina}/`),
  );
  const html = await fs.readFile(new URL('../professor/index.html', import.meta.url), 'utf8');
  for (const pagina of destinos) assert.ok(html.includes(`href="/professor/${pagina}/"`));
});

test('navegação preserva nova aba, cliques modificados, downloads e links externos', () => {
  const ui = preparar();
  for (const opcoes of [
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
    { target: '_blank' },
    { download: true },
    { defaultPrevented: true },
    { interno: false },
  ])
    assert.equal(ui.clicar('/professor/notas/', opcoes), false);
  assert.equal(ui.clicar('#conteudo'), false);
  assert.equal(ui.clicar('https://example.com/professor/notas/'), false);
  assert.equal(ui.clicar('/aluno/notas/'), false);
  assert.equal(ui.clicar('/entrar/'), false);
  assert.deepEqual(ui.destinos, []);
});

test('ajuste é exclusivo do professor e respeita hospedagem em subpasta', () => {
  const outro = preparar('aluno');
  assert.equal(outro.clicar('/professor/notas/'), false);
  assert.deepEqual(outro.destinos, []);
  const ui = preparar('professor', 'http://localhost:4321/educahub/professor/');
  assert.equal(ui.clicar('/educahub/professor/notas/'), true);
  assert.deepEqual(ui.destinos, ['http://localhost:4321/educahub/professor/notas/']);
  ui.limpar();
  assert.equal(ui.clicar('/educahub/professor/diario/'), false);
});

test('todas as páginas do professor carregam o ajuste de navegação', async () => {
  const rotas = [
    'index.html',
    'chamada/index.html',
    'notas/index.html',
    'diario/index.html',
    'comunicados/index.html',
    'calendario/index.html',
    'configuracoes/index.html',
  ];
  for (const rota of rotas) {
    const html = await fs.readFile(new URL(`../professor/${rota}`, import.meta.url), 'utf8');
    assert.ok(html.includes('src="/assets/js/pages/professor/navegacao.js"'), rota);
  }
});
