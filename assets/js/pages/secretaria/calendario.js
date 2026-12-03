import {
  criarServicoCalendarios,
  CHAVE_CALENDARIOS,
  TIPOS_EVENTO,
  eventosDoMes,
} from '../../services/calendarios-secretaria.js';

const servico = criarServicoCalendarios();
const main = document.querySelector('main');
main.classList.add('secretaria-calendarios');
const area = document.createElement('section');
area.className = 'card gestao-calendarios';
area.setAttribute('aria-labelledby', 'gestao-calendarios-titulo');
area.innerHTML = `
  <h2 id="gestao-calendarios-titulo">Gerenciar calendários</h2>
  <p>Ambiente demonstrativo: alterações salvas somente neste navegador, sem envio à Secretaria.</p>
  <p id="calendario-aviso" role="status" tabindex="-1"></p>
  <div class="calendario-controles"><label for="seletor-calendario">Calendário atual<select id="seletor-calendario"></select></label>
  <label for="seletor-mes">Mês<select id="seletor-mes"></select></label></div>
  <p id="descricao-calendario"></p>
  <div class="calendario-acoes"><button type="button" class="btn btn-primario" id="novo-calendario" aria-controls="editor-calendario" aria-expanded="false">Novo calendário</button>
  <button type="button" class="btn btn-secundario" id="editar-calendario" aria-controls="gestor-eventos" aria-expanded="false" disabled>Editar calendário</button>
  <button type="button" class="btn btn-primario" id="novo-evento" aria-controls="editor-evento" aria-expanded="false" disabled>Adicionar evento</button></div>
  <section id="editor-calendario" class="calendario-editor" aria-labelledby="editor-calendario-titulo" hidden>
    <h3 id="editor-calendario-titulo">Novo calendário</h3>
    <label for="calendario-pdf">Arquivo do calendário (PDF)<input id="calendario-pdf" type="file" accept=".pdf,application/pdf" aria-describedby="calendario-pdf-ajuda" /></label>
    <p id="calendario-pdf-ajuda">Campo demonstrativo. O arquivo selecionado não será enviado, importado ou salvo.</p>
    <div class="calendario-acoes"><button class="btn btn-secundario" id="cancelar-calendario" type="button">Fechar</button></div>
  </section>
  <section id="gestor-eventos" class="calendario-editor" aria-labelledby="gestor-eventos-titulo" hidden>
    <h3 id="gestor-eventos-titulo" tabindex="-1">Eventos do calendário atual</h3>
    <p id="gestor-eventos-contexto"></p>
    <p>Escolha um evento para alterar seu título, data, tipo ou descrição.</p>
    <div class="calendario-acoes"><button type="button" class="btn btn-primario" id="adicionar-evento-gestor" aria-controls="editor-evento" aria-expanded="false">Adicionar evento</button><button type="button" class="btn btn-secundario" id="fechar-gestor">Fechar edição</button></div>
    <ul id="eventos-do-calendario" class="eventos-do-calendario"></ul>
  </section>
  <section id="editor-evento" class="calendario-editor" aria-labelledby="editor-evento-titulo" hidden>
    <h3 id="editor-evento-titulo">Adicionar evento</h3><p id="evento-contexto"></p><form id="form-evento">
      <label>Título do evento<input name="titulo" required maxlength="160" /></label>
      <div class="calendario-campos"><label>Data<input name="data" type="date" required /></label><label>Tipo<select name="tipo" required></select></label></div>
      <label>Descrição (opcional)<textarea name="descricao" maxlength="1000" rows="3"></textarea></label>
      <div class="calendario-acoes"><button class="btn btn-primario" type="submit">Salvar evento</button><button class="btn btn-secundario" id="cancelar-evento" type="button">Cancelar</button></div>
    </form>
  </section>`;
main.querySelector('.cabecalho-pagina').after(area);
const $ = (id) => document.getElementById(id);
const campo = (form, nome) => $(form).elements.namedItem(nome);
const nomesMeses = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' });
const nomeMes = (mes) => nomesMeses.format(new Date(Date.UTC(2026, mes - 1, 1)));
let mesVisivel = 11;
let ativo = null;
let editorEvento = null;
let retornoFoco = null;
function avisar(mensagem, erro = false) {
  $('calendario-aviso').setAttribute('role', erro ? 'alert' : 'status');
  $('calendario-aviso').textContent = mensagem;
  if (erro) $('calendario-aviso').focus();
}
function executar(acao) {
  try {
    acao();
  } catch (e) {
    avisar(e.message, true);
  }
}
function elemento(tag, classe, conteudo) {
  const el = document.createElement(tag);
  el.setAttribute('data-scope-3mi3etq6', '');
  if (classe) el.className = classe;
  if (conteudo !== undefined) el.textContent = conteudo;
  return el;
}
function fecharEditores(focar = true) {
  $('editor-calendario').hidden = true;
  $('gestor-eventos').hidden = true;
  $('editor-evento').hidden = true;
  document
    .querySelectorAll(
      '.secretaria-calendarios [aria-controls="editor-evento"], .secretaria-calendarios [aria-controls="editor-calendario"], .secretaria-calendarios [aria-controls="gestor-eventos"]',
    )
    .forEach((el) => el.setAttribute('aria-expanded', 'false'));
  editorEvento = null;
  if (focar) {
    const destino =
      retornoFoco?.isConnected && !retornoFoco.closest('[hidden]')
        ? retornoFoco
        : $('editar-calendario');
    destino.focus();
  }
}
function calendarioAtual(id = ativo?.id) {
  const calendario = servico.estado().calendarios.find((c) => c.id === id);
  if (!calendario) throw new Error('Calendário não encontrado. Atualize a seleção.');
  return calendario;
}
function abrirEntradaPdf() {
  fecharEditores(false);
  retornoFoco = $('novo-calendario');
  $('editor-calendario').hidden = false;
  retornoFoco.setAttribute('aria-expanded', 'true');
  $('calendario-pdf').focus();
}
function abrirGestorEventos() {
  const calendario = calendarioAtual();
  fecharEditores(false);
  retornoFoco = $('editar-calendario');
  $('gestor-eventos-contexto').textContent = `${calendario.nome} · ${calendario.ano}`;
  const eventos = [...calendario.eventos].sort(
    (a, b) => a.data.localeCompare(b.data) || a.titulo.localeCompare(b.titulo, 'pt-BR'),
  );
  $('eventos-do-calendario').replaceChildren(
    ...eventos.map((evento) => {
      const item = elemento('li');
      const titulo = elemento('p', 'negrito', evento.titulo);
      const data = evento.data.split('-').reverse().join('/');
      const detalhe = elemento('p', '', `${data} · ${TIPOS_EVENTO[evento.tipo].texto}`);
      const editar = elemento('button', 'btn btn-secundario', 'Editar evento');
      editar.type = 'button';
      editar.setAttribute('aria-label', `Editar evento ${evento.titulo}`);
      editar.setAttribute('aria-controls', 'editor-evento');
      editar.setAttribute('aria-expanded', 'false');
      editar.addEventListener('click', () => executar(() => abrirEvento(evento.id, editar)));
      item.append(titulo, detalhe, editar);
      return item;
    }),
  );
  if (!eventos.length)
    $('eventos-do-calendario').append(
      elemento(
        'li',
        '',
        'Nenhum evento cadastrado neste calendário. Use Adicionar evento para começar.',
      ),
    );
  $('gestor-eventos').hidden = false;
  retornoFoco.setAttribute('aria-expanded', 'true');
  $('gestor-eventos-titulo').focus();
}
function abrirEvento(eventoId = null, origem = $('novo-evento')) {
  const calendario = calendarioAtual();
  const evento = eventoId === null ? null : calendario.eventos.find((e) => e.id === eventoId);
  if (eventoId !== null && !evento) throw new Error('Evento não encontrado. Atualize a lista.');
  fecharEditores(false);
  retornoFoco = origem;
  editorEvento = { calendarioId: calendario.id, eventoId };
  $('form-evento').reset();
  campo('form-evento', 'titulo').value = evento?.titulo ?? '';
  const data = campo('form-evento', 'data');
  data.min = `${calendario.ano}-01-01`;
  data.max = `${calendario.ano}-12-31`;
  data.value = evento?.data ?? `${calendario.ano}-${String(mesVisivel).padStart(2, '0')}-01`;
  campo('form-evento', 'tipo').value = evento?.tipo ?? 'evento';
  campo('form-evento', 'descricao').value = evento?.descricao ?? '';
  $('evento-contexto').textContent = `${calendario.nome} · ${calendario.ano}`;
  $('editor-evento-titulo').textContent = evento ? 'Editar evento' : 'Adicionar evento';
  $('editor-evento').hidden = false;
  origem.setAttribute('aria-expanded', 'true');
  campo('form-evento', 'titulo').focus();
}
function renderizar() {
  const estado = servico.estado();
  ativo = estado.calendarios.find((c) => c.id === estado.ativoId);
  $('seletor-calendario').replaceChildren(
    ...estado.calendarios.map((c) => new Option(`${c.nome} · ${c.ano}`, c.id)),
  );
  $('seletor-calendario').value = ativo.id;
  $('descricao-calendario').textContent = ativo.descricao;
  $('editar-calendario').disabled = false;
  $('novo-evento').disabled = false;
  $('seletor-mes').value = String(mesVisivel);
  $('mes-anterior').disabled = mesVisivel === 1;
  $('proximo-mes').disabled = mesVisivel === 12;
  const mes = nomeMes(mesVisivel);
  const titulo = `${mes.charAt(0).toUpperCase()}${mes.slice(1)} ${ativo.ano}`;
  $('titulo-mes').textContent = titulo;
  document.querySelector('.calendario caption').textContent = `${ativo.nome}: ${titulo}`;
  main.querySelector('.cabecalho-pagina p').textContent = `${ativo.nome} · ${titulo}`;
  const eventos = eventosDoMes(ativo, mesVisivel);
  const primeiro = new Date(Date.UTC(ativo.ano, mesVisivel - 1, 1)).getUTCDay();
  const dias = new Date(Date.UTC(ativo.ano, mesVisivel, 0)).getUTCDate();
  const celulas = [...Array(primeiro).fill(null), ...Array.from({ length: dias }, (_, i) => i + 1)];
  while (celulas.length % 7) celulas.push(null);
  $('grade-calendario').replaceChildren();
  for (let i = 0; i < celulas.length; i += 7) {
    const linha = elemento('tr');
    celulas.slice(i, i + 7).forEach((dia) => {
      const td = elemento('td', dia === null ? 'vazio' : '');
      if (dia !== null) {
        const doDia = eventos.filter((e) => Number(e.data.slice(8)) === dia);
        if (doDia.length) td.classList.add('tem-evento');
        td.append(elemento('span', 'dia numero', dia));
        doDia.forEach((e) => {
          const marca = elemento('span', `marca marca-${e.tipo}`, TIPOS_EVENTO[e.tipo].simbolo);
          marca.title = e.titulo;
          marca.setAttribute('aria-label', e.titulo);
          td.append(marca);
        });
      }
      linha.append(td);
    });
    $('grade-calendario').append(linha);
  }
  $('lista-eventos').replaceChildren();
  eventos.forEach((e) => {
    const item = elemento('li');
    const data = elemento('span', 'data-bloco');
    data.setAttribute('aria-hidden', 'true');
    data.append(
      elemento('strong', '', e.data.slice(8)),
      elemento('span', '', mes.slice(0, 3).toUpperCase()),
    );
    const conteudo = elemento('div', 'evento-conteudo');
    const tipo = TIPOS_EVENTO[e.tipo];
    const etiqueta = elemento('span', `tipo-evento tipo-evento-${tipo.tom}`);
    const simbolo = elemento('span', 'tipo-simbolo', tipo.simbolo);
    simbolo.setAttribute('aria-hidden', 'true');
    etiqueta.append(simbolo, document.createTextNode(tipo.texto));
    conteudo.append(
      elemento('p', 'negrito sem-margem', e.titulo),
      elemento('span', 'sr-only', `${Number(e.data.slice(8))} de ${mes} de ${ativo.ano}.`),
      etiqueta,
    );
    if (e.descricao) conteudo.append(elemento('p', 'evento-descricao', e.descricao));
    const editar = elemento('button', 'btn btn-secundario editar-evento', 'Editar evento');
    editar.type = 'button';
    editar.setAttribute('aria-label', `Editar evento ${e.titulo}`);
    editar.setAttribute('aria-controls', 'editor-evento');
    editar.setAttribute('aria-expanded', 'false');
    editar.addEventListener('click', () => executar(() => abrirEvento(e.id, editar)));
    conteudo.append(editar);
    item.append(data, conteudo);
    $('lista-eventos').append(item);
  });
  if (!eventos.length)
    $('lista-eventos').append(
      elemento(
        'li',
        '',
        'Nenhum evento cadastrado para este mês. Use Adicionar evento para começar.',
      ),
    );
}
for (let mes = 1; mes <= 12; mes++) $('seletor-mes').add(new Option(nomeMes(mes), mes));
Object.entries(TIPOS_EVENTO).forEach(([id, tipo]) =>
  campo('form-evento', 'tipo').add(new Option(tipo.texto, id)),
);
$('novo-calendario').addEventListener('click', abrirEntradaPdf);
$('editar-calendario').addEventListener('click', () => executar(abrirGestorEventos));
$('adicionar-evento-gestor').addEventListener('click', () =>
  executar(() => abrirEvento(null, $('adicionar-evento-gestor'))),
);
$('fechar-gestor').addEventListener('click', () => fecharEditores());
$('novo-evento').addEventListener('click', () => executar(() => abrirEvento()));
$('cancelar-calendario').addEventListener('click', () => fecharEditores());
$('cancelar-evento').addEventListener('click', () => fecharEditores());
$('seletor-calendario').addEventListener('change', () =>
  executar(() => {
    try {
      servico.selecionar($('seletor-calendario').value);
    } catch (e) {
      $('seletor-calendario').value = ativo.id;
      throw e;
    }
    fecharEditores(false);
    mesVisivel = 1;
    renderizar();
    avisar('Calendário selecionado.');
  }),
);
$('seletor-mes').addEventListener('change', () =>
  executar(() => {
    mesVisivel = Number($('seletor-mes').value);
    renderizar();
  }),
);
$('mes-anterior').addEventListener('click', () =>
  executar(() => {
    if (mesVisivel > 1) mesVisivel--;
    renderizar();
  }),
);
$('proximo-mes').addEventListener('click', () =>
  executar(() => {
    if (mesVisivel < 12) mesVisivel++;
    renderizar();
  }),
);
$('form-evento').addEventListener('submit', (event) => {
  event.preventDefault();
  executar(() => {
    if (!editorEvento) throw new Error('Abra o formulário de evento novamente.');
    const voltarAoGestor = Boolean(retornoFoco?.closest('#gestor-eventos'));
    const salvo = servico.salvarEvento(
      editorEvento.calendarioId,
      {
        titulo: campo('form-evento', 'titulo').value,
        data: campo('form-evento', 'data').value,
        tipo: campo('form-evento', 'tipo').value,
        descricao: campo('form-evento', 'descricao').value,
      },
      editorEvento.eventoId,
    );
    fecharEditores(false);
    mesVisivel = Number(salvo.data.slice(5, 7));
    renderizar();
    if (voltarAoGestor) abrirGestorEventos();
    else $('novo-evento').focus();
    avisar('Evento salvo neste navegador.');
  });
});
area.addEventListener('keydown', (e) => {
  if (
    e.key === 'Escape' &&
    (!$('editor-calendario').hidden || !$('editor-evento').hidden || !$('gestor-eventos').hidden)
  ) {
    e.preventDefault();
    fecharEditores();
  }
});
window.addEventListener('storage', (event) => {
  if (event.key === CHAVE_CALENDARIOS || event.key === null)
    executar(() => {
      fecharEditores(false);
      renderizar();
      avisar('Calendários atualizados em outra aba. Reabra o editor para continuar.');
    });
});
$('titulo-mes').setAttribute('aria-live', 'polite');
$('titulo-mes').setAttribute('aria-atomic', 'true');
executar(() => {
  const estado = servico.estado();
  const selecionado = estado.calendarios.find((c) => c.id === estado.ativoId);
  if (selecionado.id !== 'calendario-rede-2026') {
    const primeiroEvento = [...selecionado.eventos].sort((a, b) => a.data.localeCompare(b.data))[0];
    mesVisivel = primeiroEvento ? Number(primeiroEvento.data.slice(5, 7)) : 1;
  }
  renderizar();
});
