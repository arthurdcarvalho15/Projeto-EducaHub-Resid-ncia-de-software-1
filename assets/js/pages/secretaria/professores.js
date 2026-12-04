import { diretorias, diretoriaPorMunicipio } from '../../services/prototipo.js';
import {
  criarServicoDocentes,
  DOCUMENTOS,
  normalizar,
  disciplinasProfessor,
  elegivel,
  situacaoDocumental,
  situacaoFuncional,
  hojeLocal,
  cargoServidor,
  cargoDocente,
} from '../../services/docentes-secretaria.js';

const main = document.querySelector('main');
const escape = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const opcoes = (lista, vazio = 'Selecione') =>
  `<option value="">${vazio}</option>` +
  lista.map((v) => `<option value="${escape(v)}">${escape(v)}</option>`).join('');
const botao = (acao, id, rotulo) =>
  `<button class="btn btn-secundario" type="button" data-acao="${acao}" data-id="${escape(id)}">${rotulo}</button>`;
const nomeExibicao = (p) => `${p.nome}${p.origem === 'demonstracao' ? ' (exemplo fictício)' : ''}`;
function escolasDoDocumento(doc) {
  return [...doc.querySelectorAll('#corpo-escolas tr')].map((l) => {
    const municipio = l.cells[1]?.textContent.trim();
    return {
      id: l.dataset.escolaId,
      nome: l.querySelector('.escola-nome')?.textContent.trim(),
      municipio,
      diretoria: diretoriaPorMunicipio[normalizar(municipio)] ?? l.dataset.regiao,
    };
  });
}
const resposta = await fetch(new URL('../../../../secretaria/escolas/', import.meta.url));
if (!resposta.ok) throw new Error('Não foi possível consultar as escolas da rede.');
const escolasBase = escolasDoDocumento(
  new DOMParser().parseFromString(await resposta.text(), 'text/html'),
);
if (!escolasBase.length) throw new Error('O catálogo de escolas está indisponível.');
const escolasDaRede = () => {
  const locais = JSON.parse(localStorage.getItem('educahub:secretaria:escolas') ?? '[]');
  if (!Array.isArray(locais) || locais.some((e) => !e || typeof e !== 'object'))
    throw new Error(
      'Os cadastros locais de escolas estão inválidos. Nenhum registro foi alterado.',
    );
  return [
    ...new Map(
      [...escolasBase, ...locais].map((escola) => [
        escola.id,
        {
          ...escola,
          diretoria:
            escola.diretoria ??
            diretoriaPorMunicipio[normalizar(escola.municipio)] ??
            escola.regiao,
        },
      ]),
    ).values(),
  ];
};
const servico = criarServicoDocentes({ escolas: escolasDaRede });
const parametros = new URLSearchParams(location.search);
const secao = parametros.get('aba') === 'designacoes' ? 'designacoes' : 'professores';
const titulo = secao === 'professores' ? 'Servidores da rede' : 'Designações escolares';
document.title = `${titulo} (Secretaria) · EducaHub`;
const ajuda = document.getElementById('ajuda-texto');
if (ajuda)
  ajuda.textContent =
    secao === 'professores'
      ? 'Consulte, cadastre e edite os servidores da rede. Informe o cargo e confira os dados funcionais e a documentação. Os dados são fictícios e ficam salvos somente neste navegador.'
      : 'Consulte e gerencie as designações de professores para as escolas. Em Nova designação, escolha professor, disciplina, escola, vigência e carga horária. Os dados são fictícios e ficam salvos somente neste navegador.';
for (const caminho of [
  '../../../css/prototipo.css',
  '../../../css/pages/secretaria/docentes.css',
]) {
  const folha = document.createElement('link');
  folha.rel = 'stylesheet';
  folha.href = new URL(caminho, import.meta.url).href;
  document.head.append(folha);
}
main.innerHTML = `<header class="cabecalho-pagina" data-scope-7xoob3d3><h1 id="titulo-docentes" tabindex="-1" data-scope-7xoob3d3>${titulo}</h1><p class="suave" data-scope-7xoob3d3>${secao === 'professores' ? 'Cadastre e acompanhe os cargos, os dados funcionais e a documentação dos servidores da rede.' : 'Gerencie os vínculos dos professores com as unidades escolares, a vigência e a carga horária.'}</p></header>`;
const area = document.createElement('div');
area.className = 'secretaria-docentes';
const filtro = (id, rotulo, lista = []) =>
  `<label>${rotulo}<select id="${id}">${opcoes(lista, 'Todos')}</select></label>`;
area.innerHTML = `
  <p class="suave">Ambiente demonstrativo: use somente dados fictícios. Cadastros salvos neste navegador, sem envio à Secretaria.</p>
  <p id="docente-aviso" role="status" aria-live="polite" tabindex="-1"></p>
  <section id="professores-rede" class="card prototipo-card" aria-labelledby="titulo-professores">
    <h2 id="titulo-professores">Servidores cadastrados</h2>
    <button type="button" id="novo-professor" class="btn btn-primario">Cadastrar servidor</button>
    <div class="prototipo-form filtros">
      <label>Pesquisar por nome ou matrícula funcional<input id="busca-professor" type="search" /></label>
      ${filtro('filtro-disciplina', 'Disciplina')}${filtro('filtro-municipio', 'Município')}
      ${filtro(
        'filtro-diretoria',
        'Diretoria Regional',
        diretorias.map((d) => d[0]),
      )}
      ${filtro('filtro-funcional', 'Situação funcional', ['Cadastro pendente', 'Ativo', 'Inativo'])}
      ${filtro('filtro-cargo', 'Cargo')}
    </div><p id="contagem-professores" role="status"></p>
    <div class="docentes-tabela" role="region" aria-label="Servidores cadastrados" tabindex="0">
      <table class="tabela"><caption>Cadastros funcionais da rede</caption><thead><tr><th scope="col">Servidor / matrícula</th><th scope="col">Cargo</th><th scope="col">Disciplinas</th><th scope="col">Funcional</th><th scope="col">Documentação</th><th scope="col">Ações</th></tr></thead><tbody id="lista-professores"></tbody></table>
    </div><div id="editor-professor" hidden></div>
  </section>
  <section id="designacoes-rede" class="card prototipo-card" aria-labelledby="titulo-designacoes">
    <h2 id="titulo-designacoes">Designações escolares</h2>
    <p>Use os professores marcados como “exemplo fictício” para testar uma designação. Os registros ficam apenas neste navegador.</p>
    <button type="button" id="nova-designacao" class="btn btn-primario">Nova designação</button>
    <div class="prototipo-form filtros">
      <label>Pesquisar professor ou matrícula<input id="designacao-busca" type="search" /></label>
      ${filtro('designacao-escola', 'Escola')}${filtro('designacao-municipio', 'Município')}
      ${filtro('designacao-disciplina', 'Disciplina')}${filtro(
        'designacao-diretoria',
        'Diretoria Regional',
        diretorias.map((d) => d[0]),
      )}
      ${filtro('designacao-ano', 'Ano letivo')}${filtro('designacao-situacao', 'Situação', ['Programada', 'Ativa', 'Vigência finalizada', 'Encerrada'])}
    </div><p id="contagem-designacoes" role="status"></p>
    <div class="docentes-tabela" role="region" aria-label="Designações escolares" tabindex="0">
      <table class="tabela"><caption>Vínculos administrativos e histórico</caption><thead><tr><th scope="col">Professor / matrícula</th><th scope="col">Disciplina</th><th scope="col">Escola / município</th><th scope="col">Ano</th><th scope="col">Horas semanais</th><th scope="col">Vigência</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead><tbody id="lista-designacoes"></tbody></table>
    </div><div id="editor-designacao" hidden></div>
  </section>`;
main.append(area);
const atalhos = document.createElement('nav');
atalhos.className = 'secretaria-docentes docentes-atalhos';
atalhos.setAttribute('aria-label', 'Cadastro de servidores');
atalhos.innerHTML = '<a class="btn btn-secundario" href="?aba=servidores">Ir para Servidores</a>';
if (secao === 'designacoes') main.append(atalhos);
const $ = (id) => area.querySelector(`#${id}`);
$('professores-rede').hidden = secao !== 'professores';
$('designacoes-rede').hidden = secao !== 'designacoes';
function avisar(mensagem, erro = false) {
  const aviso = $('docente-aviso');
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
function preencherFiltro(id, valores) {
  const select = $(id),
    atual = select.value;
  select.innerHTML = opcoes([...new Set(valores.filter(Boolean))].sort(), 'Todos');
  if ([...select.options].some((o) => o.value === atual)) select.value = atual;
}
function estadoDesignacao(d) {
  if (d.situacao === 'Encerrada') return 'Encerrada';
  if (d.inicio > hojeLocal()) return 'Programada';
  return servico.vigente(d) ? 'Ativa' : 'Vigência finalizada';
}
function renderizar() {
  const professores = servico.professores(),
    designacoes = servico.designacoes(),
    escolas = servico.escolas();
  preencherFiltro('filtro-disciplina', servico.disciplinas());
  preencherFiltro(
    'filtro-municipio',
    professores.map((p) => p.municipio),
  );
  preencherFiltro(
    'designacao-escola',
    escolas.map((e) => e.nome),
  );
  preencherFiltro(
    'designacao-municipio',
    escolas.map((e) => e.municipio),
  );
  preencherFiltro('designacao-disciplina', servico.disciplinas());
  preencherFiltro(
    'designacao-ano',
    designacoes.map((d) => String(d.ano)),
  );
  preencherFiltro('filtro-cargo', professores.map(cargoServidor));
  const lista = professores.filter(
    (p) =>
      normalizar(`${p.nome} ${p.matricula}`).includes(normalizar($('busca-professor').value)) &&
      (!$('filtro-disciplina').value ||
        disciplinasProfessor(p).includes($('filtro-disciplina').value)) &&
      (!$('filtro-municipio').value || p.municipio === $('filtro-municipio').value) &&
      (!$('filtro-diretoria').value || p.diretoria === $('filtro-diretoria').value) &&
      (!$('filtro-funcional').value || situacaoFuncional(p) === $('filtro-funcional').value) &&
      (!$('filtro-cargo').value || cargoServidor(p) === $('filtro-cargo').value),
  );
  $('lista-professores').innerHTML = lista
    .map(
      (p) =>
        `<tr><th scope="row">${escape(nomeExibicao(p))}<br>${escape(p.matricula || 'Matrícula pendente')}</th><td>${escape(cargoServidor(p))}</td><td>${escape(disciplinasProfessor(p).join(', ') || 'Não se aplica')}</td><td>${escape(situacaoFuncional(p))}</td><td>${situacaoDocumental(p)}</td><td class="docentes-acoes">${botao('ver-professor', p.id, 'Visualizar')}${botao('editar-professor', p.id, 'Editar')}${situacaoFuncional(p) !== 'Inativo' ? botao('inativar', p.id, 'Inativar') : ''}</td></tr>`,
    )
    .join('');
  $('contagem-professores').textContent = lista.length
    ? `${lista.length} servidor(es) encontrado(s).`
    : 'Nenhum servidor encontrado. Cadastre um servidor para começar.';
  const vinculos = designacoes.filter((d) => {
    const p = professores.find((p) => p.id === d.professorId),
      e = escolas.find((e) => e.id === d.escolaId);
    return (
      normalizar(`${p?.nome} ${p?.matricula}`).includes(normalizar($('designacao-busca').value)) &&
      (!$('designacao-escola').value || e?.nome === $('designacao-escola').value) &&
      (!$('designacao-municipio').value || e?.municipio === $('designacao-municipio').value) &&
      (!$('designacao-diretoria').value || e?.diretoria === $('designacao-diretoria').value) &&
      (!$('designacao-disciplina').value || d.disciplinaId === $('designacao-disciplina').value) &&
      (!$('designacao-ano').value || String(d.ano) === $('designacao-ano').value) &&
      (!$('designacao-situacao').value || estadoDesignacao(d) === $('designacao-situacao').value)
    );
  });
  $('lista-designacoes').innerHTML = vinculos
    .map((d) => {
      const p = professores.find((p) => p.id === d.professorId),
        e = escolas.find((e) => e.id === d.escolaId);
      return `<tr><th scope="row">${escape(p ? nomeExibicao(p) : 'Cadastro indisponível')}<br>${escape(p?.matricula)}</th><td>${escape(d.disciplinaId)}</td><td>${escape(e?.nome ?? 'Escola indisponível')}<br>${escape(e?.municipio)}</td><td>${escape(d.ano)}</td><td>${escape(d.cargaHoraria)} h</td><td>${escape(d.inicio)} a ${escape(d.fim || `${d.ano}-12-31`)}</td><td>${estadoDesignacao(d)}</td><td class="docentes-acoes">${botao('ver-designacao', d.id, 'Visualizar')}${d.situacao !== 'Encerrada' ? botao('editar-designacao', d.id, 'Editar') + botao('encerrar', d.id, 'Encerrar') : ''}</td></tr>`;
    })
    .join('');
  $('contagem-designacoes').textContent = vinculos.length
    ? `${vinculos.length} designação(ões) encontrada(s).`
    : 'Nenhuma designação encontrada.';
}
const pessoais = [
  ['nome', 'Nome completo'],
  ['cpf', 'CPF'],
  ['rg', 'RG ou identidade'],
  ['nascimento', 'Data de nascimento', 'date'],
  ['telefone', 'Telefone', 'tel'],
  ['email', 'E-mail', 'email'],
  ['cep', 'CEP'],
  ['municipio', 'Município'],
  ['endereco', 'Endereço'],
];
const profissionais = [
  ['cargo', 'Cargo'],
  ['matricula', 'Matrícula funcional', 'text', false],
  ['formacao', 'Formação acadêmica'],
  ['instituicao', 'Instituição de formação'],
  ['cargaHoraria', 'Carga horária semanal contratada (horas)', 'number'],
  ['ingresso', 'Data de ingresso', 'date'],
];
const cargos = [
  'Professor',
  'Coordenador pedagógico',
  'Diretor escolar',
  'Vice-diretor escolar',
  'Secretário escolar',
  'Auxiliar de secretaria',
  'Auxiliar administrativo',
  'Bibliotecário',
  'Técnico de informática',
  'Cuidador escolar',
  'Intérprete de Libras',
  'Merendeiro',
  'Porteiro',
  'Vigilante',
  'Auxiliar de serviços gerais',
];
function campo([nome, rotulo, tipo = 'text', obrigatorio = true]) {
  if (nome === 'cargo')
    return `<label>Cargo *<select name="cargo" required>${opcoes(cargos, 'Selecione o cargo')}</select></label>`;
  return `<label>${rotulo}${obrigatorio ? ' *' : ''}<input name="${nome}" type="${tipo}" ${obrigatorio ? 'required' : ''} ${tipo === 'number' ? 'min="0.1" step="0.1"' : ''} ${nome === 'nascimento' ? `max="${hojeLocal()}"` : ''} ${nome === 'cpf' ? 'inputmode="numeric" maxlength="14"' : ''} ${nome === 'cep' ? 'inputmode="numeric" maxlength="9"' : ''} ${nome === 'telefone' ? 'maxlength="15"' : ''} /></label>`;
}
function abrirProfessor(id, consulta = false) {
  const p = id ? servico.professores().find((p) => p.id === id) : {};
  const painel = $('editor-professor');
  painel.hidden = false;
  painel.innerHTML = `<h3 tabindex="-1">${consulta ? 'Dados do servidor' : id ? 'Editar servidor' : 'Cadastrar servidor'}</h3>
    <p>Use dados fictícios. Campos com * são obrigatórios. Sem matrícula funcional, o cadastro será salvo como pendente.</p>
    ${id && !p.documentos ? '<p>Cadastro anterior preservado. Ao atualizar, preencha os novos campos e registre a conferência demonstrativa.</p>' : ''}
    <form id="form-docente"><fieldset ${consulta ? 'disabled' : ''}><legend>Dados pessoais</legend><div class="prototipo-form">${pessoais.map(campo).join('')}</div></fieldset>
    <fieldset ${consulta ? 'disabled' : ''}><legend>Dados profissionais</legend><div class="prototipo-form">${profissionais.map(campo).join('')}
      <label>Tipo de vínculo *<select name="vinculo" required>${opcoes(['Efetivo', 'Temporário'])}</select></label>
      <label id="rotulo-fim-contrato" hidden>Término do contrato temporário *<input name="fimContrato" type="date" /></label>
      <label>Diretoria Regional<select name="diretoria">${opcoes(
        diretorias.map((d) => d[0]),
        'Não informada',
      )}</select></label>
      <label>Situação funcional *<select name="situacaoFuncional" required>${opcoes(['Cadastro pendente', 'Ativo', 'Inativo'])}</select></label>
    </div><fieldset id="disciplinas-servidor" class="docentes-disciplinas"><legend>Disciplinas ou áreas de atuação docente *</legend>${servico
      .disciplinas()
      .map(
        (d, i) =>
          `<label><input type="checkbox" name="disciplinas" value="${escape(d)}" id="docente-disc-${i}" /> ${escape(d)}</label>`,
      )
      .join('')}</fieldset></fieldset>
    <fieldset ${consulta ? 'disabled' : ''}><legend>Conferência documental simulada</legend>
      <p>Referência demonstrativa de convocação e contratação, especialmente de temporários. Não representa uma lista universal de exigências legais. Nenhum arquivo, imagem ou dado bancário é solicitado ou armazenado.</p>
      <p>Somente documentos conferidos (ou condicionais que não se aplicam) tornam a documentação regular. Cadastros com pendências podem ser salvos para conferência posterior.</p>
      <div class="prototipo-form">${DOCUMENTOS.map(([chave, nome, condicional]) => `<label>${escape(nome)}${condicional ? ' (condicional)' : ''}<select name="documento-${chave}">${['Pendente', 'Apresentado', 'Conferido', ...(condicional ? ['Não se aplica'] : [])].map((v) => `<option>${v}</option>`).join('')}</select></label>`).join('')}</div>
      <p>Referências: <a href="https://seduc.se.gov.br/seduc-publica-segunda-convocacao-para-contratacao-de-professor-temporario/" target="_blank" rel="noopener">Convocação de professores temporários</a>; <a href="https://seduc.se.gov.br/seduc-prorroga-prazo-para-entrega-de-documentos-dos-convocados-para-professores-merendeiros-e-executores-de-servicos-basicos/" target="_blank" rel="noopener">Entrega de documentos</a>.</p>
    </fieldset>${consulta ? '' : '<button class="btn btn-primario" type="submit">Salvar cadastro</button>'} <button class="btn btn-secundario" type="button" data-fechar="professor">${consulta ? 'Fechar' : 'Cancelar'}</button></form>`;
  const form = $('form-docente');
  if (id && !cargos.includes(cargoServidor(p)))
    form.elements.cargo.add(new Option(cargoServidor(p), cargoServidor(p)));
  [
    ...pessoais,
    ...profissionais,
    ['vinculo'],
    ['fimContrato'],
    ['diretoria'],
    ['situacaoFuncional'],
  ].forEach(([nome]) => {
    form.elements.namedItem(nome).value =
      p[nome] ??
      (nome === 'cargo'
        ? id
          ? cargoServidor(p)
          : ''
        : nome === 'situacaoFuncional'
          ? situacaoFuncional(p)
          : '');
  });
  const cargo = form.elements.cargo;
  const ajustarCargo = () => {
    const docente = cargoDocente({ cargo: cargo.value });
    $('disciplinas-servidor').hidden = !docente;
    $('disciplinas-servidor').disabled = consulta || !docente;
  };
  cargo.addEventListener('change', ajustarCargo);
  ajustarCargo();
  form
    .querySelectorAll('[name="disciplinas"]')
    .forEach((c) => (c.checked = disciplinasProfessor(p).includes(c.value)));
  DOCUMENTOS.forEach(
    ([chave]) =>
      (form.elements.namedItem(`documento-${chave}`).value = p.documentos?.[chave] ?? 'Pendente'),
  );
  const contrato = () => {
    const temporario = form.elements.vinculo.value === 'Temporário';
    $('rotulo-fim-contrato').hidden = !temporario;
    form.elements.fimContrato.required = temporario;
  };
  form.elements.vinculo.addEventListener('change', contrato);
  contrato();
  form.addEventListener('input', (e) => {
    const el = e.target,
      n = el.value.replace(/\D/g, '');
    if (el.name === 'cpf')
      el.value = n
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    if (el.name === 'cep') el.value = n.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
    if (el.name === 'telefone')
      el.value = n
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d)(\d{4})$/, '$1-$2');
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    executar(() => {
      const dados = Object.fromEntries(new FormData(form));
      dados.disciplinas = [...form.querySelectorAll('[name="disciplinas"]:checked')].map(
        (c) => c.value,
      );
      dados.documentos = Object.fromEntries(
        DOCUMENTOS.map(([chave]) => [chave, form.elements.namedItem(`documento-${chave}`).value]),
      );
      const salvo = servico.salvarProfessor(dados, id);
      painel.hidden = true;
      renderizar();
      avisar(
        situacaoDocumental(salvo) === 'Pendente'
          ? 'Cadastro salvo. Existem pendências documentais.'
          : !salvo.matricula
            ? 'Cadastro salvo. Matrícula funcional pendente.'
            : id
              ? 'Cadastro atualizado com sucesso.'
              : 'Servidor cadastrado com sucesso.',
      );
      $('novo-professor').focus();
    });
  });
  painel.querySelector('h3').focus();
}
function abrirDesignacao(id, professorId = '', consulta = false) {
  const d = id ? servico.designacoes().find((d) => d.id === id) : {};
  const painel = $('editor-designacao'),
    pessoas = servico.professores(),
    escolas = servico.escolas();
  painel.hidden = false;
  painel.innerHTML = `<h3 tabindex="-1">${consulta ? 'Detalhes da designação' : id ? 'Editar designação' : 'Nova designação'}</h3>
    <p>Controle administrativo demonstrativo em horas semanais. A designação não distribui turmas, aulas ou horários.</p>
    <form id="form-designacao"><fieldset ${consulta ? 'disabled' : ''}><legend>Professor e unidade escolar</legend><div class="prototipo-form">
      <label>Professor *<select name="professorId" required><option value="">Selecione</option>${pessoas
        .filter((p) => elegivel(p) || p.id === d.professorId)
        .map(
          (p) =>
            `<option value="${escape(p.id)}">${escape(nomeExibicao(p))} · ${escape(p.matricula)}</option>`,
        )
        .join('')}</select></label>
      <label>Disciplina *<select name="disciplinaId" required></select></label>
      <label>Diretoria Regional<select name="diretoria">${opcoes(
        diretorias.map((d) => d[0]),
        'Todas',
      )}</select></label>
      <label>Município *<select name="municipio" required>${opcoes([...new Set(escolas.map((e) => e.municipio))].sort())}</select></label>
      <label>Unidade escolar *<select name="escolaId" required></select></label>
      <label>Ano letivo *<input name="ano" type="number" min="2020" max="2100" value="${d.ano ?? new Date().getFullYear()}" required /></label>
      <label>Carga horária semanal destinada à escola *<input name="cargaHoraria" type="number" min="0.1" step="0.1" required /></label>
      <label>Data de início *<input name="inicio" type="date" required /></label>
      <label>Data de encerramento (opcional)<input name="fim" type="date" /></label>
      <label>Observações<textarea name="observacoes" maxlength="2000"></textarea></label>
    </div></fieldset><p id="disponibilidade-docente" role="status"></p>
    ${consulta ? '' : '<button class="btn btn-primario" type="submit">Revisar e confirmar designação</button>'} <button class="btn btn-secundario" type="button" data-fechar="designacao">${consulta ? 'Fechar' : 'Cancelar'}</button></form>`;
  const form = $('form-designacao'),
    el = (n) => form.elements.namedItem(n);
  const carregarDisciplinas = () => {
    const p = pessoas.find((p) => p.id === el('professorId').value);
    el('disciplinaId').innerHTML = opcoes(p ? disciplinasProfessor(p) : []);
    if (p && disciplinasProfessor(p).length === 1)
      el('disciplinaId').value = disciplinasProfessor(p)[0];
  };
  const carregarEscolas = () => {
    const atual = el('escolaId').value;
    const validas = escolas.filter(
      (e) =>
        (!el('diretoria').value || e.diretoria === el('diretoria').value) &&
        e.municipio === el('municipio').value,
    );
    el('escolaId').innerHTML =
      '<option value="">Selecione</option>' +
      validas.map((e) => `<option value="${escape(e.id)}">${escape(e.nome)}</option>`).join('');
    if (validas.some((e) => e.id === atual)) el('escolaId').value = atual;
  };
  function atualizarCarga() {
    const p = pessoas.find((p) => p.id === el('professorId').value);
    if (!p) {
      $('disponibilidade-docente').textContent =
        'Selecione um professor ativo e com documentação regular.';
      return;
    }
    const periodo = {
      ano: Number(el('ano').value),
      inicio: el('inicio').value || `${el('ano').value}-01-01`,
      fim: el('fim').value,
    };
    const carga = servico.disponibilidade(p.id, periodo, id);
    $('disponibilidade-docente').textContent =
      `${p.formacao || 'Formação não informada'} · Vínculo: ${p.vinculo || 'não informado'}. Contratada: ${carga.contratada} h/semana. Distribuída (pico no período${id ? ', excluindo esta designação' : ''}): ${carga.comprometida} h/semana. Disponível: ${carga.disponivel} h/semana.`;
  }
  el('professorId').value = d.professorId ?? professorId;
  carregarDisciplinas();
  const escola = escolas.find((e) => e.id === d.escolaId);
  if (escola) {
    el('diretoria').value = escola.diretoria;
    el('municipio').value = escola.municipio;
  }
  carregarEscolas();
  ['disciplinaId', 'escolaId', 'cargaHoraria', 'inicio', 'fim', 'observacoes'].forEach((n) => {
    if (d[n] !== undefined) el(n).value = d[n];
  });
  if (!id) el('inicio').value = hojeLocal();
  atualizarCarga();
  form.addEventListener('change', (e) =>
    executar(() => {
      if (e.target.name === 'professorId') carregarDisciplinas();
      if (['municipio', 'diretoria'].includes(e.target.name)) carregarEscolas();
      atualizarCarga();
    }),
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    executar(() => {
      const dados = Object.fromEntries(new FormData(form)),
        p = pessoas.find((p) => p.id === dados.professorId),
        escola = escolas.find((e) => e.id === dados.escolaId);
      if (
        !window.confirm(
          `Confirmar designação de ${p?.nome} para ${escola?.nome}, ${dados.disciplinaId}, ${dados.cargaHoraria} h/semana, de ${dados.inicio} a ${dados.fim || `${dados.ano}-12-31`}?`,
        )
      )
        return;
      servico.salvarDesignacao(dados, id);
      painel.hidden = true;
      renderizar();
      avisar('Professor designado à unidade escolar com sucesso.');
      $('nova-designacao').focus();
    });
  });
  painel.querySelector('h3').focus();
}
function abrirEncerramento(id) {
  const d = servico.designacoes().find((d) => d.id === id),
    painel = $('editor-designacao');
  painel.hidden = false;
  painel.innerHTML = `<h3 tabindex="-1">Encerrar designação</h3><p>O histórico será preservado. Vínculos acadêmicos ativos precisam ser tratados antes do encerramento.</p><form id="encerrar-designacao"><label>Data de encerramento<input name="fim" type="date" min="${escape(d.inicio)}" max="${escape(d.fim && d.fim < hojeLocal() ? d.fim : hojeLocal())}" required /></label><button class="btn btn-primario" type="submit">Confirmar encerramento</button> <button type="button" class="btn btn-secundario" data-fechar="designacao">Cancelar</button></form>`;
  $('encerrar-designacao').addEventListener('submit', (e) => {
    e.preventDefault();
    executar(() => {
      if (!window.confirm('Encerrar esta designação e preservar seu histórico?')) return;
      servico.encerrar(id, e.currentTarget.elements.fim.value);
      painel.hidden = true;
      renderizar();
      avisar('Designação encerrada. Histórico preservado.');
      $('nova-designacao').focus();
    });
  });
  painel.querySelector('h3').focus();
}
$('novo-professor').addEventListener('click', () => executar(() => abrirProfessor()));
$('nova-designacao').addEventListener('click', () => executar(() => abrirDesignacao()));
area
  .querySelectorAll('.filtros input,.filtros select')
  .forEach((c) =>
    c.addEventListener(c.tagName === 'INPUT' ? 'input' : 'change', () => executar(renderizar)),
  );
area.addEventListener('click', (event) => {
  const fechar = event.target.closest('[data-fechar]');
  if (fechar) {
    $(`editor-${fechar.dataset.fechar}`).hidden = true;
    $(fechar.dataset.fechar === 'professor' ? 'novo-professor' : 'nova-designacao').focus();
    return;
  }
  const btn = event.target.closest('[data-acao]');
  if (!btn) return;
  const { acao, id } = btn.dataset;
  executar(() => {
    if (acao === 'ver-professor') abrirProfessor(id, true);
    if (acao === 'editar-professor') abrirProfessor(id);
    if (acao === 'ver-designacao') abrirDesignacao(id, '', true);
    if (acao === 'editar-designacao') abrirDesignacao(id);
    if (acao === 'encerrar') abrirEncerramento(id);
    if (
      acao === 'inativar' &&
      window.confirm('Inativar este servidor? O cadastro e o histórico serão preservados.')
    ) {
      servico.inativar(id);
      renderizar();
      avisar('Servidor inativado. Histórico preservado.');
    }
  });
});
window.addEventListener('storage', (e) => {
  if (e.key?.startsWith('educahub:')) executar(renderizar);
});
window.addEventListener('educahub:dados-atualizados', () => executar(renderizar));
executar(() => {
  if (secao === 'designacoes') servico.prepararExemplos();
  renderizar();
});
if (secao === 'designacoes' && parametros.get('professor'))
  executar(() => abrirDesignacao(undefined, parametros.get('professor')));
else document.getElementById('titulo-docentes').focus();
