import {
  criarGestaoEscola,
  escolasDoHtml,
  anoTurma,
  alunosMatriculados,
  ocupacaoIndefinida,
  TURNOS,
} from '../../services/gestao-escola.js';
import { CHAVES } from '../../services/prototipo.js';
import { salvarMateria } from './planejamento.js';
import { renderizarRegistros } from './registros-aula.js';
import { renderizarGradeTurma, renderizarHorariosTurmas } from './horarios.js';

const escapar = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const opcoes = (lista, vazio = 'Selecione') =>
  `<option value="">${vazio}</option>` +
  lista.map((v) => `<option value="${escapar(v)}">${escapar(v)}</option>`).join('');
const botao = (acao, id, rotulo) =>
  `<button type="button" class="btn btn-secundario" data-acao="${acao}" data-id="${escapar(id)}">${rotulo}</button>`;
const nomeAluno = (a) => (typeof a === 'string' ? a : a.nome);
const ocupacaoTexto = (t) =>
  ocupacaoIndefinida(t)
    ? 'Ocupação não confirmada; lista antiga indisponível'
    : `${alunosMatriculados(t).length} matriculados / ${t.capacidade ?? 'não informada'} de capacidade / ${t.capacidade ? Math.max(0, t.capacidade - alunosMatriculados(t).length) : '—'} vagas`;

export async function iniciarGestaoEscola({ distribuicao = false } = {}) {
  const main = document.querySelector('main');
  main.classList.add('escola-gestao');
  main.innerHTML =
    '<h1>Gestão de turmas</h1><p id="escola-status" role="status" tabindex="-1">Carregando os registros da escola…</p><div id="escola-paineis"></div>';
  const $ = (id) => main.querySelector(`#${id}`);
  function avisar(mensagem, erro = false) {
    const aviso = $('escola-status');
    aviso.textContent = mensagem;
    aviso.setAttribute('role', erro ? 'alert' : 'status');
    if (erro) aviso.focus();
  }
  const executar = (acao) => {
    try {
      acao();
    } catch (e) {
      avisar(e.message, true);
    }
  };
  let servico;
  try {
    const res = await fetch(new URL('../../../../secretaria/escolas/', import.meta.url));
    if (!res.ok) throw new Error('Não foi possível consultar o cadastro compartilhado de escolas.');
    const escolas = escolasDoHtml(new DOMParser().parseFromString(await res.text(), 'text/html'));
    servico = criarGestaoEscola({ escolas });
    servico.contexto();
  } catch (e) {
    avisar(e.message, true);
    return;
  }
  const filtro = (id, rotulo, lista = []) =>
    `<label>${rotulo}<select id="${id}">${opcoes(lista, 'Todos')}</select></label>`;
  $('escola-paineis').innerHTML = `
    <p id="unidade-escolar"></p><p class="suave">Simulação local com dados fictícios. Nenhum cadastro ou alteração é enviado à rede de ensino.</p>
    <nav class="escola-acoes" aria-label="Áreas de gestão"><a class="btn btn-secundario" href="#turmas-escola">Turmas e anos letivos</a><a class="btn btn-secundario" href="#professores-escola">Professores e disciplinas</a>${distribuicao ? '<a class="btn btn-secundario" href="#distribuicao-escolar">Professores da turma</a><button class="btn btn-secundario" type="button" id="ver-todos-horarios" aria-controls="horarios-escola" aria-expanded="false">Visualizar horários de todas as turmas</button>' : '<a class="btn btn-secundario" href="/escola/gestao-turmas/">Gestão de turmas</a>'}</nav>
    <section class="card prototipo-card" id="turmas-escola" aria-labelledby="titulo-turmas"><h2 id="titulo-turmas">Turmas da escola</h2>
      <button type="button" class="btn btn-primario" id="nova-turma">Nova turma</button>
      <div class="prototipo-form escola-filtros"><label>Pesquisar identificação<input id="turma-busca" type="search" /></label>${filtro('turma-ano', 'Ano letivo')}${filtro('turma-serie', 'Série')}${filtro('turma-turno', 'Turno', TURNOS)}${filtro('turma-situacao', 'Situação', ['Ativa', 'Planejada', 'Encerrada', 'Inativa'])}</div>
      <p id="turma-contagem" role="status"></p><p id="turmas-pendentes"></p>
      <div class="escola-tabela" role="region" tabindex="0" aria-label="Turmas da unidade"><table><caption>Turmas por escola e período</caption><thead><tr><th scope="col">Identificação</th><th scope="col">Etapa / série</th><th scope="col">Turno</th><th scope="col">Ano letivo</th><th scope="col">Ocupação / capacidade / vagas</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead><tbody id="turmas-lista"></tbody></table></div><div id="consulta-grade" class="horario-turma" hidden><div class="grade-cabecalho"><h3 id="titulo-grade-consulta" tabindex="-1"></h3><button type="button" class="btn btn-secundario" data-acao="fechar-grade">Fechar grade</button></div><p id="resumo-grade-consulta"></p><div id="conteudo-grade-consulta"></div></div><div id="turma-editor" hidden></div>
    </section>
    <section class="card prototipo-card" id="professores-escola" aria-labelledby="titulo-professores"><h2 id="titulo-professores">Professores e disciplinas</h2>
      <p>O cadastro e a designação de professores são realizados pela Secretaria de Educação. Nesta área, você pode consultar os profissionais vinculados à sua unidade escolar.</p>
      <div class="prototipo-form escola-filtros"><label>Nome ou matrícula<input type="search" id="professor-busca" /></label>${filtro('professor-disciplina', 'Disciplina')}${filtro('professor-ano', 'Ano letivo')}${filtro('professor-situacao', 'Situação', ['Vigente', 'Futura', 'Vigência finalizada', 'Encerrada'])}</div>
      <p id="professor-contagem" role="status"></p><div class="escola-tabela" role="region" tabindex="0" aria-label="Professores designados"><table><caption>Designações administrativas da unidade</caption><thead><tr><th scope="col">Professor / matrícula</th><th scope="col">Disciplina</th><th scope="col">Carga na unidade</th><th scope="col">Horas de grade / disponíveis</th><th scope="col">Ano / vigência</th><th scope="col">Situação</th><th scope="col">Consulta</th></tr></thead><tbody id="professores-lista"></tbody></table></div>
      <p class="suave">Horas de grade são calculadas pela duração dos horários identificados, sem converter quantidade de aulas em jornada contratual. Designações futuras e encerradas não autorizam novas atribuições.</p><div id="professor-detalhes" hidden></div>
    </section>
    ${
      distribuicao
        ? `<section class="card prototipo-card" id="distribuicao-escolar" aria-labelledby="titulo-distribuicao"><h2 id="titulo-distribuicao">Distribuição acadêmica</h2>
      <label>Selecione a turma da escola e do ano filtrado<select id="seletor-turma"></select></label><div id="painel-turma" hidden>
      <p id="resumo-turma"></p><h3>Professores por disciplina</h3><ul id="atribuicoes"></ul>
      <form id="atribuir-professor" class="prototipo-form"><label>Designação vigente<select name="designacao" required></select></label><button class="btn btn-secundario" type="submit">Atribuir professor à turma</button></form>
      <h3 id="titulo-horario" tabindex="-1">Horário da turma</h3><button type="button" class="btn btn-primario" id="criar-horario" aria-controls="editor-horario" aria-expanded="false">Criar horário da turma</button><div id="editor-horario" hidden><p>Adicione uma aula por vez. Primeiro atribua o professor responsável pela disciplina à turma.</p><form id="form-horario" class="prototipo-form"><label>Dia<select name="dia" required>${opcoes(['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'])}</select></label><label>Início<input name="inicio" type="time" required /></label><label>Fim<input name="fim" type="time" required /></label><label>Disciplina atribuída<select name="materia" required></select></label><button type="submit" class="btn btn-secundario">Adicionar aula à grade</button></form></div><div id="grade-turma"></div>
      <h3>Alunos da turma</h3><p>Lista de matrículas efetivas da turma. Solicitações de pré-matrícula não são incorporadas automaticamente.</p><form id="form-aluno" class="prototipo-form-inline"><label>Nome fictício do aluno<input name="nome" required /></label><button type="submit" class="btn btn-secundario">Adicionar aluno à turma</button></form><ul id="alunos-turma"></ul><div class="prototipo-form"><label>Realocar selecionados para outra turma do mesmo ano<select id="turma-destino"></select></label><button class="btn btn-secundario" type="button" id="realocar-alunos">Realocar selecionados</button><button class="btn btn-secundario" type="button" id="remover-alunos">Remover selecionados da turma</button></div>
      <h3>Aulas e observações registradas</h3><p>Consulta do histórico existente; nenhum registro de aula é editado nesta área.</p><ul id="registros-escola"></ul>
      </div></section>
      <section class="card prototipo-card" id="horarios-escola" aria-labelledby="titulo-horarios-escola" hidden><h2 id="titulo-horarios-escola" tabindex="-1">Horários de todas as turmas</h2><p>Todas as turmas da unidade, organizadas por ano, independentemente dos filtros da lista acima.</p><div id="grades-escola"></div></section>
      <section class="card prototipo-card"><h2>Informações das matérias</h2><form class="prototipo-form" id="form-materia"><label>Matéria<input name="nome" required /></label><label>Carga semanal em aulas<input name="aulasSemana" type="number" min="1" max="40" required /></label><label>Descrição / objetivos<textarea name="descricao"></textarea></label><button class="btn btn-secundario" type="submit">Salvar informações da matéria</button></form><ul id="materias-lista"></ul></section>`
        : ''
    }`;
  const preencher = (id, valores) => {
    const select = $(id),
      valor = select.value;
    select.innerHTML = opcoes([...new Set(valores.filter(Boolean))].sort(), 'Todos');
    if ([...select.options].some((o) => o.value === valor)) select.value = valor;
  };
  let escolaRenderizada = servico.contexto().escola.id;
  let turmaGradeId = '';
  function renderConsultaGrade() {
    const t = servico.turmas().find((turma) => turma.id === turmaGradeId);
    $('consulta-grade').hidden = !t;
    if (!t) return;
    $('titulo-grade-consulta').textContent = `Horário de ${t.nome}`;
    $('resumo-grade-consulta').textContent =
      `${anoTurma(t) ?? 'Sem ano definido'} · ${t.turno || 'Turno não informado'} · ${t.sala || 'Sala não definida'}`;
    $('conteudo-grade-consulta').innerHTML = renderizarGradeTurma(t);
  }
  function renderizar() {
    const ctx = servico.contexto();
    if (ctx.escola.id !== escolaRenderizada) {
      window.location.reload();
      return;
    }
    $('unidade-escolar').textContent =
      `Unidade ativa: ${ctx.escola.nome}${ctx.demonstracao ? ' · sessão demonstrativa' : ''}`;
    document.querySelectorAll('span').forEach((el) => {
      if (el.textContent.trim() === 'E. E. Jardim das Mangabeiras')
        el.textContent = ctx.escola.nome;
      else if (el.textContent.trim() === 'Diretora · E. E. Jardim das Mangabeiras')
        el.textContent = `Diretora · ${ctx.escola.nome}`;
    });
    const turmas = servico.turmas(),
      anos = servico.anos();
    preencher('turma-ano', [
      ...anos.map((a) => String(a.ano)),
      ...turmas.map((t) => (anoTurma(t) ? String(anoTurma(t)) : 'Sem ano definido')),
    ]);
    preencher(
      'turma-serie',
      turmas.map((t) => t.serie),
    );
    const visiveis = turmas.filter(
      (t) =>
        (!$('turma-ano').value ||
          (anoTurma(t) ? String(anoTurma(t)) : 'Sem ano definido') === $('turma-ano').value) &&
        (!$('turma-serie').value || t.serie === $('turma-serie').value) &&
        (!$('turma-turno').value || t.turno === $('turma-turno').value) &&
        (!$('turma-situacao').value || (t.situacao || 'Ativa') === $('turma-situacao').value) &&
        t.nome
          .toLocaleLowerCase('pt-BR')
          .includes($('turma-busca').value.trim().toLocaleLowerCase('pt-BR')),
    );
    $('turmas-lista').innerHTML = visiveis
      .map(
        (t) =>
          `<tr><th scope="row">${escapar(t.nome)}</th><td>${escapar(t.etapa || 'Etapa não informada')}<br>${escapar(t.serie || 'Série não informada')}</td><td>${escapar(t.turno)}</td><td>${anoTurma(t) ?? 'Sem ano definido'}</td><td>${escapar(ocupacaoTexto(t))}</td><td>${escapar(t.situacao || 'Ativa')}</td><td><div class="turma-acoes" role="group" aria-label="Ações de ${escapar(t.nome)}">${distribuicao ? `<div class="turma-acoes-principais">${botao('ver-horario', t.id, 'Visualizar horário')}${servico.emAberto(t) ? botao('criar-horario', t.id, 'Criar horário') : ''}</div>${botao('professores-turma', t.id, 'Professores e disciplinas')}` : ''}<details class="turma-mais-acoes"><summary>Mais ações</summary><div class="turma-acoes-secundarias">${botao('ver-turma', t.id, 'Detalhes da turma')}${servico.emAberto(t) || !anoTurma(t) ? botao('editar-turma', t.id, 'Editar turma') : ''}${servico.emAberto(t) ? botao('encerrar-turma', t.id, 'Encerrar turma') + botao('inativar-turma', t.id, 'Inativar turma') : ''}</div></details></div></td></tr>`,
      )
      .join('');
    $('turma-contagem').textContent = visiveis.length
      ? `${visiveis.length} turma(s), ${visiveis.reduce((n, t) => n + alunosMatriculados(t).length, 0)} aluno(s) matriculado(s) no filtro atual.`
      : 'Nenhuma turma cadastrada para o ano letivo selecionado.';
    renderConsultaGrade();
    const pendentes = servico.pendencias();
    $('turmas-pendentes').textContent = pendentes
      ? `${pendentes} registro(s) antigo(s) sem unidade identificada foram preservados e não estão disponíveis nesta escola. Regularização de origem depende da equipe responsável pelos dados.`
      : '';
    const todos = servico.professores({ situacao: '' });
    preencher('professor-ano', [
      ...anos.map((a) => String(a.ano)),
      ...todos.map((p) => String(p.ano)),
    ]);
    preencher(
      'professor-disciplina',
      todos.map((p) => p.disciplina),
    );
    const docentes = servico.professores({
      ano: $('professor-ano').value,
      situacao: $('professor-situacao').value,
      busca: $('professor-busca').value,
      disciplina: $('professor-disciplina').value,
    });
    $('professores-lista').innerHTML = docentes
      .map((d) => {
        const grade = servico.cargaAcademica(d);
        return `<tr><th scope="row">${escapar(d.nome)}<br>${escapar(d.matricula)}</th><td>${escapar(d.disciplina)}</td><td>${escapar(d.cargaHoraria)} h/semana</td><td>${grade === null ? 'Indisponível' : `${grade.toFixed(2)} h de grade / ${(d.cargaHoraria - grade).toFixed(2)} h disponíveis`}</td><td>${d.ano}<br>${escapar(d.inicio)} a ${escapar(d.fim)}</td><td>${escapar(d.situacao)}</td><td>${botao('ver-professor', d.designacaoId, 'Detalhes profissionais')}</td></tr>`;
      })
      .join('');
    $('professor-contagem').textContent = docentes.length
      ? `${new Set(docentes.map((p) => p.professorId)).size} professor(es), ${docentes.length} designação(ões).`
      : !todos.length
        ? 'Nenhum professor foi designado para esta unidade escolar no período selecionado.'
        : $('professor-ano').value && !todos.some((p) => String(p.ano) === $('professor-ano').value)
          ? 'Nenhum professor foi encontrado para o ano letivo selecionado.'
          : 'Nenhum professor foi designado para esta unidade escolar no período selecionado.';
    if (distribuicao) {
      const atual = $('seletor-turma').value;
      $('seletor-turma').innerHTML =
        '<option value="">Selecione</option>' +
        visiveis
          .map(
            (t) =>
              `<option value="${escapar(t.id)}">${escapar(t.nome)} · ${anoTurma(t) ?? 'sem ano'} · ${escapar(t.turno)}</option>`,
          )
          .join('');
      if (visiveis.some((t) => t.id === atual)) $('seletor-turma').value = atual;
      renderDistribuicao();
      $('grades-escola').innerHTML = renderizarHorariosTurmas(turmas);
      renderMaterias();
    }
  }
  function abrirTurma(id, consulta = false) {
    const t = id ? servico.obter(id) : {},
      periodos = servico.anos(),
      ofertas = servico.ofertas(),
      painel = $('turma-editor');
    painel.hidden = false;
    painel.innerHTML = `<h3 tabindex="-1">${consulta ? 'Detalhes da turma' : id ? 'Editar turma' : 'Nova turma'}</h3><p>Unidade: ${escapar(servico.contexto().escola.nome)}. Campos com * são obrigatórios. A escola não altera o calendário global.</p><form id="form-turma"><fieldset ${consulta ? 'disabled' : ''}><legend>Informações da turma</legend><div class="prototipo-form">
      <label>Ano letivo *<select name="ano" required><option value="">Selecione</option>${periodos
        .filter((a) => consulta || (a.situacao !== 'Encerrado' && a.habilitado))
        .map((a) => `<option value="${a.ano}">${a.ano} · ${escapar(a.situacao)}</option>`)
        .join('')}</select></label>
      <label>Etapa / modalidade *<select name="etapa" required>${opcoes(Object.keys(ofertas))}</select></label><label>Série / ano escolar *<select name="serie" required></select></label><label>Identificação *<input name="nome" required placeholder="Ex.: 6º ano C" /></label><label>Turno *<select name="turno" required>${opcoes(
        TURNOS.filter((turno) => {
          const turnos = servico.contexto().escola.turnos;
          return (
            !turnos?.length ||
            turnos
              .map((t) => ({ Matutino: 'Manhã', Vespertino: 'Tarde', Noturno: 'Noite' })[t] ?? t)
              .includes(turno)
          );
        }),
      )}</select></label><label>Capacidade máxima *<input name="capacidade" type="number" min="1" step="1" required /></label><label>Sala<input name="sala" /></label><label>Observações<textarea name="observacoes" maxlength="2000"></textarea></label><label>Situação *<select name="situacao" required>${opcoes(consulta ? ['Ativa', 'Planejada', 'Encerrada', 'Inativa'] : ['Ativa', 'Planejada'])}</select></label>
    </div></fieldset>${consulta ? '' : '<button class="btn btn-primario" type="submit">Salvar turma</button>'} <button class="btn btn-secundario" type="button" data-fechar="turma-editor">${consulta ? 'Fechar' : 'Cancelar'}</button></form>`;
    const form = $('form-turma'),
      el = (n) => form.elements.namedItem(n);
    const series = () => {
      el('serie').innerHTML = opcoes(ofertas[el('etapa').value] ?? []);
    };
    el('etapa').value = t.etapa ?? '';
    series();
    ['serie', 'nome', 'turno', 'capacidade', 'sala', 'observacoes', 'situacao'].forEach(
      (n) => (el(n).value = t[n] ?? (n === 'situacao' ? 'Ativa' : '')),
    );
    el('ano').value =
      anoTurma(t) ??
      (id ? '' : (periodos.find((a) => a.ativo && a.situacao !== 'Encerrado')?.ano ?? ''));
    if (consulta)
      for (const nome of ['ano', 'etapa', 'serie', 'turno', 'situacao']) {
        const valor = nome === 'ano' ? anoTurma(t) : t[nome];
        if (valor && ![...el(nome).options].some((o) => o.value === String(valor))) {
          el(nome).add(new Option(String(valor), String(valor)));
          el(nome).value = String(valor);
        }
      }
    el('etapa').addEventListener('change', series);
    const escolaDoFormulario = servico.contexto().escola.id;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        const salvo = servico.salvarTurma(
          { ...Object.fromEntries(new FormData(form)), escolaId: escolaDoFormulario },
          id,
        );
        painel.hidden = true;
        $('turma-ano').value = String(salvo.ano);
        renderizar();
        avisar(id ? 'Turma atualizada com sucesso.' : 'Turma cadastrada com sucesso.');
        $('nova-turma').focus();
      });
    });
    painel.querySelector('h3').focus();
  }
  function renderDistribuicao() {
    const id = $('seletor-turma').value;
    $('painel-turma').hidden = !id;
    if (!id) return;
    const t = servico.obter(id),
      aberta = servico.emAberto(t);
    $('criar-horario').disabled = !aberta;
    $('criar-horario').textContent = t.horarios?.length
      ? 'Adicionar horário à turma'
      : 'Criar horário da turma';
    $('resumo-turma').textContent =
      `${t.nome} · ${anoTurma(t) ?? 'ano não definido'} · ${alunosMatriculados(t).length} matriculados · ${t.sala || 'Sala não definida'}${aberta ? '' : ' · Somente consulta'}`;
    for (const formId of ['atribuir-professor', 'form-horario', 'form-aluno'])
      $(formId)
        .querySelectorAll('input,select,button')
        .forEach((el) => (el.disabled = !aberta));
    $('atribuicoes').innerHTML =
      Object.entries(t.professores ?? {})
        .map(
          ([disciplina, p]) =>
            `<li>${escapar(disciplina)}: ${escapar(typeof p === 'object' ? p.nome : p)} ${aberta ? `<button class="btn btn-secundario" type="button" data-acao="remover-professor" data-disciplina="${escapar(disciplina)}">Remover atribuição</button>` : ''}</li>`,
        )
        .join('') || '<li>Nenhum professor atribuído.</li>';
    const designacoes = servico
      .professores({ ano: anoTurma(t), situacao: 'Vigente' })
      .filter((d) => d.elegivel);
    $('atribuir-professor').elements.designacao.innerHTML =
      '<option value="">Selecione uma designação vigente</option>' +
      designacoes
        .map(
          (d) =>
            `<option value="${escapar(d.designacaoId)}">${escapar(d.nome)} · ${escapar(d.disciplina)} · ${d.cargaHoraria} h na unidade</option>`,
        )
        .join('');
    $('form-horario').elements.materia.innerHTML = opcoes(Object.keys(t.professores ?? {}));
    $('grade-turma').innerHTML = renderizarGradeTurma(t, { permitirRemocao: aberta });
    const matriculados = alunosMatriculados(t);
    $('alunos-turma').innerHTML =
      (t.alunosLista ?? [])
        .map((a, i) =>
          matriculados.includes(a)
            ? `<li><label><input type="checkbox" name="aluno-selecionado" value="${i}" ${aberta ? '' : 'disabled'} /> ${escapar(nomeAluno(a))}</label></li>`
            : '',
        )
        .join('') ||
      (ocupacaoIndefinida(t)
        ? '<li>Lista de matrículas antigas indisponível. Ocupação não confirmada.</li>'
        : '<li>Nenhum aluno matriculado.</li>');
    $('turma-destino').innerHTML =
      '<option value="">Selecione</option>' +
      servico
        .turmas()
        .filter((d) => d.id !== t.id && anoTurma(d) === anoTurma(t) && servico.emAberto(d))
        .map(
          (d) =>
            `<option value="${escapar(d.id)}">${escapar(d.nome)} · ${escapar(d.turno)}</option>`,
        )
        .join('');
    $('realocar-alunos').disabled = $('remover-alunos').disabled = !aberta;
    renderizarRegistros(servico, t, $('registros-escola'));
  }
  function renderMaterias() {
    const materias = JSON.parse(localStorage.getItem(CHAVES.materias) ?? '[]');
    $('materias-lista').innerHTML = materias
      .map(
        (m) =>
          `<li>${escapar(m.nome)} · ${escapar(m.aulasSemana)} aula(s) por semana · ${escapar(m.descricao)}</li>`,
      )
      .join('');
  }
  const selecionados = () =>
    [...main.querySelectorAll('[name="aluno-selecionado"]:checked')].map((el) => Number(el.value));
  $('nova-turma').addEventListener('click', () => executar(() => abrirTurma()));
  main
    .querySelectorAll('.escola-filtros input,.escola-filtros select')
    .forEach((el) =>
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => executar(renderizar)),
    );
  main.addEventListener('click', (event) => {
    const fechar = event.target.closest('[data-fechar]');
    if (fechar) {
      $(fechar.dataset.fechar).hidden = true;
      $('nova-turma').focus();
      return;
    }
    const btn = event.target.closest('[data-acao]');
    if (!btn) return;
    const { acao, id } = btn.dataset;
    executar(() => {
      if (acao === 'ver-horario') {
        turmaGradeId = id;
        renderConsultaGrade();
        $('titulo-grade-consulta').focus();
        $('consulta-grade').scrollIntoView({ block: 'start' });
      }
      if (acao === 'fechar-grade') {
        $('consulta-grade').hidden = true;
        const origem = [...main.querySelectorAll('[data-acao="ver-horario"]')].find(
          (b) => b.dataset.id === turmaGradeId,
        );
        turmaGradeId = '';
        (origem ?? $('nova-turma')).focus();
      }
      if (['criar-horario', 'professores-turma'].includes(acao)) {
        $('seletor-turma').value = id;
        renderDistribuicao();
        $('editor-horario').hidden = acao !== 'criar-horario';
        $('criar-horario').setAttribute('aria-expanded', String(acao === 'criar-horario'));
        const alvo = acao === 'professores-turma' ? $('seletor-turma') : $('titulo-horario');
        alvo.focus();
        alvo.scrollIntoView({ block: 'center' });
        if (acao === 'criar-horario') $('form-horario').elements.dia.focus();
      }
      if (acao === 'ver-turma') abrirTurma(id, true);
      if (acao === 'editar-turma') abrirTurma(id);
      if (
        ['encerrar-turma', 'inativar-turma'].includes(acao) &&
        window.confirm('Confirmar a alteração de situação? O histórico será preservado.')
      ) {
        servico.encerrarTurma(id, acao === 'encerrar-turma' ? 'Encerrada' : 'Inativa');
        renderizar();
        avisar('Situação da turma atualizada. Histórico preservado.');
      }
      if (acao === 'ver-professor') {
        const p = servico.professores({ situacao: '' }).find((p) => p.designacaoId === id);
        if (!p)
          throw new Error('Não foi possível localizar os registros de professores designados.');
        $('professor-detalhes').hidden = false;
        $('professor-detalhes').innerHTML =
          `<h3 tabindex="-1">Detalhes profissionais</h3><p>${escapar(p.nome)} · Matrícula ${escapar(p.matricula)} · ${escapar(p.disciplina)} · ${p.cargaHoraria} horas semanais nesta unidade · ${escapar(p.situacao)} · ${p.ano}</p><button class="btn btn-secundario" type="button" data-fechar="professor-detalhes">Fechar</button>`;
        $('professor-detalhes h3')?.focus();
      }
      if (acao === 'remover-professor') {
        servico.removerProfessor($('seletor-turma').value, btn.dataset.disciplina);
        renderizar();
        avisar('Atribuição removida. Registros anteriores preservados.');
      }
      if (acao === 'remover-horario') {
        servico.removerHorario($('seletor-turma').value, id);
        renderizar();
        avisar('Horário removido da grade. Histórico preservado.');
      }
    });
  });
  if (distribuicao) {
    $('seletor-turma').addEventListener('change', () =>
      executar(() => {
        $('editor-horario').hidden = true;
        $('criar-horario').setAttribute('aria-expanded', 'false');
        renderDistribuicao();
      }),
    );
    $('criar-horario').addEventListener('click', () => {
      const abrir = $('editor-horario').hidden;
      $('editor-horario').hidden = !abrir;
      $('criar-horario').setAttribute('aria-expanded', String(abrir));
      if (abrir) $('form-horario').elements.dia.focus();
    });
    $('ver-todos-horarios').addEventListener('click', () => {
      const abrir = $('horarios-escola').hidden;
      $('horarios-escola').hidden = !abrir;
      $('ver-todos-horarios').setAttribute('aria-expanded', String(abrir));
      if (abrir) {
        $('titulo-horarios-escola').focus();
        $('horarios-escola').scrollIntoView({ block: 'start' });
      }
    });
    $('atribuir-professor').addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        const id = event.currentTarget.elements.designacao.value,
          d = servico.professores({ situacao: 'Vigente' }).find((d) => d.designacaoId === id);
        if (!d) throw new Error('Selecione uma designação vigente para esta escola.');
        servico.atribuirProfessor($('seletor-turma').value, d.disciplina, id);
        renderizar();
        avisar('Professor atribuído à turma.');
      });
    });
    $('form-horario').addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        servico.salvarHorario(
          $('seletor-turma').value,
          Object.fromEntries(new FormData(event.currentTarget)),
        );
        renderizar();
        avisar('Aula adicionada à grade.');
      });
    });
    $('form-aluno').addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        servico.adicionarAluno($('seletor-turma').value, event.currentTarget.elements.nome.value);
        event.currentTarget.reset();
        renderizar();
        avisar('Aluno adicionado à lista da turma.');
      });
    });
    $('realocar-alunos').addEventListener('click', () =>
      executar(() => {
        if (!selecionados().length) throw new Error('Selecione pelo menos um aluno.');
        servico.realocar($('seletor-turma').value, $('turma-destino').value, selecionados());
        renderizar();
        avisar('Alunos realocados no mesmo ano letivo.');
      }),
    );
    $('remover-alunos').addEventListener('click', () =>
      executar(() => {
        if (!selecionados().length) throw new Error('Selecione pelo menos um aluno.');
        if (
          window.confirm(
            'Remover os selecionados da lista desta turma? O histórico acadêmico será preservado.',
          )
        ) {
          servico.removerAlunos($('seletor-turma').value, selecionados());
          renderizar();
          avisar('Alunos removidos da lista da turma.');
        }
      }),
    );
    $('form-materia').addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        salvarMateria(Object.fromEntries(new FormData(event.currentTarget)));
        renderMaterias();
        avisar('Informações da matéria salvas.');
      });
    });
  }
  $('professor-situacao').value = 'Vigente';
  executar(() => {
    renderizar();
    const ativo = servico.anos().find((a) => a.ativo);
    if (ativo) {
      $('turma-ano').value = String(ativo.ano);
      $('professor-ano').value = String(ativo.ano);
      renderizar();
    }
    avisar('Registros da unidade escolar carregados.');
    const ancora = document.getElementById(window.location.hash.slice(1));
    if (ancora && main.contains(ancora) && !ancora.hidden)
      ancora.scrollIntoView({ block: 'start' });
  });
  window.addEventListener('storage', (event) => {
    if (event.key?.startsWith('educahub:')) executar(renderizar);
  });
  window.addEventListener('educahub:dados-atualizados', () => executar(renderizar));
  return servico;
}
