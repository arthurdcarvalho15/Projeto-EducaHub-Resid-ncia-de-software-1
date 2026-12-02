import {
  criarServicoCursos,
  ETAPAS,
  normalizarCurso,
  CHAVE_CURSOS,
} from '../../services/cursos-secretaria.js';
import { DISCIPLINAS } from '../../services/docentes-secretaria.js';

const folha = document.createElement('link');
folha.rel = 'stylesheet';
folha.href = new URL('../../../css/pages/secretaria/cursos.css', import.meta.url).href;
document.head.append(folha);
document.title = 'Cursos (Secretaria) · EducaHub';
const main = document.querySelector('main');
main.classList.add('secretaria-cursos');
main.innerHTML = `
  <div class="cabecalho-pagina" data-scope-7xoob3d3><h1 data-scope-7xoob3d3>Cursos</h1><p class="suave" data-scope-7xoob3d3>Organize as séries, etapas e os componentes curriculares de cada curso da rede.</p></div>
  <p>Ambiente demonstrativo: os cursos ficam salvos somente neste navegador, sem envio à Secretaria.</p>
  <p id="curso-aviso" role="status" tabindex="-1"></p>
  <button type="button" class="btn btn-primario" id="novo-curso" aria-expanded="false" aria-controls="curso-editor">Novo curso</button>
  <section class="card" id="curso-editor" hidden aria-labelledby="curso-editor-titulo">
    <h2 id="curso-editor-titulo">Novo curso</h2>
    <form id="form-curso">
      <p>Preencha todos os campos e selecione ao menos uma série e um componente curricular.</p>
      <div class="curso-campos"><label for="curso-nome">Nome do curso<input id="curso-nome" name="nome" required maxlength="120" placeholder="Ex.: Ensino Fundamental — Anos Finais" /></label>
      <label for="curso-etapa">Etapa de ensino<select id="curso-etapa" name="etapa" required><option value="">Selecione a etapa</option></select></label></div>
      <fieldset><legend>Séries / etapas do curso</legend><p id="series-ajuda">Selecione a etapa de ensino para escolher as séries.</p><div id="curso-series" class="curso-opcoes" aria-describedby="series-ajuda"></div></fieldset>
      <fieldset><legend>Componentes curriculares</legend><p id="componentes-ajuda">Selecione as disciplinas do curso. Você também pode adicionar outros componentes.</p><div id="curso-componentes" class="curso-opcoes" aria-describedby="componentes-ajuda"></div>
      <div class="curso-adicionar"><label for="novo-componente">Outro componente curricular<input id="novo-componente" maxlength="80" placeholder="Ex.: Projeto de Vida" /></label><button type="button" class="btn btn-secundario" id="adicionar-componente">Adicionar componente</button></div></fieldset>
      <div class="curso-acoes"><button type="submit" class="btn btn-primario">Salvar curso</button><button type="button" class="btn btn-secundario" id="cancelar-curso">Cancelar</button></div>
    </form>
  </section>
  <section class="card" aria-labelledby="cursos-titulo"><h2 id="cursos-titulo">Lista de cursos</h2><p id="curso-contagem" role="status"></p><ul id="lista-cursos" class="lista-cursos"></ul></section>`;
const $ = (id) => main.querySelector(`#${id}`);
const servico = criarServicoCursos();
let editando = null;
let componentes = [];
function avisar(mensagem, erro = false) {
  const aviso = $('curso-aviso');
  aviso.setAttribute('role', erro ? 'alert' : 'status');
  aviso.textContent = mensagem;
  if (erro) aviso.focus();
}
function executar(acao) {
  try {
    acao();
  } catch (e) {
    avisar(e.message, true);
  }
}
function opcao(grupo, valor, marcado) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = grupo;
  input.value = valor;
  input.checked = marcado;
  label.append(input, document.createTextNode(valor));
  return label;
}
Object.keys(ETAPAS).forEach((etapa) => $('curso-etapa').add(new Option(etapa, etapa)));
function renderizarSeries(selecionadas = []) {
  const series = ETAPAS[$('curso-etapa').value] ?? [];
  $('curso-series').replaceChildren(
    ...series.map((serie) => opcao('series', serie, selecionadas.includes(serie))),
  );
  $('series-ajuda').textContent = series.length
    ? 'Marque as séries abrangidas por este curso.'
    : 'Selecione a etapa de ensino para escolher as séries.';
}
function renderizarComponentes(selecionados = []) {
  $('curso-componentes').replaceChildren(
    ...componentes.map((c) => opcao('componentes', c, selecionados.includes(c))),
  );
}
function selecionados(nome) {
  return [...$('form-curso').querySelectorAll(`input[name="${nome}"]:checked`)].map((c) => c.value);
}
function abrir(curso = null) {
  editando = curso?.id ?? null;
  $('form-curso').reset();
  $('curso-editor-titulo').textContent = curso ? 'Editar curso' : 'Novo curso';
  $('curso-nome').value = curso?.nome ?? '';
  $('curso-etapa').value = curso?.etapa ?? '';
  renderizarSeries(curso?.series ?? []);
  componentes = [...new Set([...DISCIPLINAS, ...(curso?.componentes ?? [])])].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );
  renderizarComponentes(curso?.componentes ?? []);
  $('curso-editor').hidden = false;
  $('novo-curso').setAttribute('aria-expanded', 'true');
  $('curso-nome').focus();
}
function fechar() {
  $('curso-editor').hidden = true;
  $('novo-curso').setAttribute('aria-expanded', 'false');
  editando = null;
  $('form-curso').reset();
  $('novo-curso').focus();
}
function listar() {
  const cursos = servico.listar().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const itens = cursos.map((curso, indice) => {
    const item = document.createElement('li');
    const titulo = document.createElement('h3');
    titulo.textContent = curso.nome;
    const etapa = document.createElement('p');
    etapa.textContent = `Etapa: ${curso.etapa}`;
    const series = document.createElement('p');
    series.textContent = `Séries: ${curso.series.join(', ')}`;
    const rotulo = document.createElement('p');
    rotulo.textContent = 'Componentes curriculares:';
    const lista = document.createElement('ul');
    curso.componentes.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = c;
      lista.append(li);
    });
    const painel = document.createElement('div');
    painel.id = `componentes-curso-${indice}`;
    painel.className = 'curso-componentes-painel';
    painel.hidden = true;
    painel.setAttribute('role', 'region');
    painel.setAttribute('aria-label', `Componentes curriculares de ${curso.nome}`);
    painel.append(rotulo, lista);
    const mostrar = document.createElement('button');
    mostrar.type = 'button';
    mostrar.className = 'btn btn-secundario';
    mostrar.textContent = 'Mostrar componentes curriculares';
    mostrar.setAttribute('aria-label', `Mostrar componentes curriculares de ${curso.nome}`);
    mostrar.setAttribute('aria-expanded', 'false');
    mostrar.setAttribute('aria-controls', painel.id);
    mostrar.addEventListener('click', () => {
      painel.hidden = !painel.hidden;
      mostrar.setAttribute('aria-expanded', String(!painel.hidden));
      mostrar.setAttribute(
        'aria-label',
        `${painel.hidden ? 'Mostrar' : 'Ocultar'} componentes curriculares de ${curso.nome}`,
      );
      mostrar.textContent = painel.hidden
        ? 'Mostrar componentes curriculares'
        : 'Ocultar componentes curriculares';
    });
    const editar = document.createElement('button');
    editar.type = 'button';
    editar.className = 'btn btn-secundario';
    editar.textContent = 'Editar curso';
    editar.setAttribute('aria-label', `Editar curso ${curso.nome}`);
    editar.addEventListener('click', () =>
      executar(() => {
        const atual = servico.listar().find((c) => c.id === curso.id);
        if (!atual) throw new Error('Curso não encontrado. Atualize a lista.');
        abrir(atual);
      }),
    );
    const acoes = document.createElement('div');
    acoes.className = 'curso-acoes';
    acoes.append(mostrar, editar);
    item.append(titulo, etapa, series);
    if (curso.origem === 'demonstracao') {
      const aviso = document.createElement('p');
      aviso.className = 'suave';
      aviso.textContent = 'Curso demonstrativo · matriz curricular de exemplo';
      item.append(aviso);
    }
    item.append(acoes, painel);
    return item;
  });
  $('lista-cursos').replaceChildren(...itens);
  $('curso-contagem').textContent = cursos.length
    ? `${cursos.length} curso${cursos.length === 1 ? '' : 's'} cadastrado${cursos.length === 1 ? '' : 's'}.`
    : 'Nenhum curso cadastrado. Selecione Novo curso para começar.';
}
$('novo-curso').addEventListener('click', () => abrir());
$('cancelar-curso').addEventListener('click', fechar);
$('curso-etapa').addEventListener('change', () => renderizarSeries());
$('adicionar-componente').addEventListener('click', () =>
  executar(() => {
    const input = $('novo-componente');
    const valor = input.value.trim().replace(/\s+/g, ' ');
    if (!valor || valor.length > 80)
      throw new Error('Informe o nome do componente curricular com até 80 caracteres.');
    if (componentes.some((c) => normalizarCurso(c) === normalizarCurso(valor)))
      throw new Error('Este componente já está na lista. Selecione a opção existente.');
    const marcados = selecionados('componentes');
    componentes.push(valor);
    renderizarComponentes([...marcados, valor]);
    input.value = '';
    input.focus();
    avisar(`Componente ${valor} adicionado à seleção. Salve o curso para confirmar.`);
  }),
);
$('form-curso').addEventListener('submit', (event) => {
  event.preventDefault();
  executar(() => {
    if ($('novo-componente').value.trim())
      throw new Error('Clique em Adicionar componente ou limpe o campo antes de salvar o curso.');
    const curso = servico.salvar(
      {
        nome: $('curso-nome').value,
        etapa: $('curso-etapa').value,
        series: selecionados('series'),
        componentes: selecionados('componentes'),
      },
      editando,
    );
    fechar();
    listar();
    avisar(`Curso ${curso.nome} salvo neste navegador. Nenhum dado foi enviado à Secretaria.`);
  });
});
window.addEventListener('storage', (event) => {
  if (event.key === CHAVE_CURSOS || event.key === null) executar(listar);
});
executar(() => {
  servico.incluirDemonstrativos();
  listar();
});
