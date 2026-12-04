import {
  criarGestaoEscola,
  escolasDoHtml,
  anoTurma,
  alunosMatriculados,
  ocupacaoIndefinida,
  TURNOS,
} from '../../services/gestao-escola.js';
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
    : `${alunosMatriculados(t).length} matriculados / ${t.capacidade ? Math.max(0, t.capacidade - alunosMatriculados(t).length) : '—'} vagas`;

export async function iniciarGestaoEscola({ distribuicao = false } = {}) {
  const main = document.querySelector('main');
  main.classList.add('escola-gestao');
  main.innerHTML =
    '<h1>Gestão de turmas</h1><p id="escola-status" role="status" tabindex="-1"></p><div id="escola-paineis"></div>';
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
    <p id="unidade-escolar"></p>
    <nav class="escola-acoes" aria-label="Áreas de gestão"><button class="btn btn-secundario" type="button" data-secao="turmas-escola">Turmas e anos letivos</button>${distribuicao ? '<button class="btn btn-secundario" type="button" data-secao="distribuicao-escolar">Distribuição acadêmica</button><button class="btn btn-secundario" type="button" data-secao="alunos-escola">Lista de alunos</button><button class="btn btn-secundario" type="button" data-secao="horarios-escola">Visualizar horários de todas as turmas</button>' : '<a class="btn btn-secundario" href="/escola/gestao-turmas/">Gestão de turmas</a>'}<button type="button" class="btn btn-primario" id="nova-turma">Nova turma</button></nav>
    <section class="card prototipo-card escola-secao" id="turmas-escola" aria-labelledby="titulo-turmas"><h2 id="titulo-turmas">Turmas da escola</h2>
      <div class="prototipo-form escola-filtros"><label>Pesquisar identificação<input id="turma-busca" type="search" /></label>${filtro('turma-ano', 'Ano letivo')}${filtro('turma-serie', 'Série')}${filtro('turma-turno', 'Turno', TURNOS)}${filtro('turma-situacao', 'Situação', ['Ativa', 'Planejada', 'Encerrada', 'Inativa'])}</div>
      <p id="turma-contagem" role="status"></p><p id="turmas-pendentes"></p>
      <div class="escola-tabela" role="region" tabindex="0" aria-label="Turmas da unidade"><table><caption>Turmas por escola e período</caption><thead><tr><th scope="col">Identificação</th><th scope="col">Etapa / série</th><th scope="col">Turno</th><th scope="col">Ano letivo</th><th scope="col">Matriculados / vagas</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead><tbody id="turmas-lista"></tbody></table></div><div id="consulta-grade" class="horario-turma" hidden><div class="grade-cabecalho"><h3 id="titulo-grade-consulta" tabindex="-1"></h3><button type="button" class="btn btn-secundario" data-acao="fechar-grade">Fechar grade</button></div><p id="resumo-grade-consulta"></p><div id="conteudo-grade-consulta"></div></div><div id="turma-editor" role="dialog" aria-modal="true" aria-label="Informações da turma" hidden></div>
    </section>
    ${
      distribuicao
        ? `<section class="card prototipo-card escola-secao" id="distribuicao-escolar" aria-labelledby="titulo-distribuicao"><h2 id="titulo-distribuicao">Distribuição acadêmica</h2>
      <label>Selecione a turma da escola e do ano filtrado<select id="seletor-turma"></select></label><div id="painel-turma" hidden>
      <p id="resumo-turma"></p><h3>Professores por disciplina</h3><p class="suave">Escolha uma disciplina e o professor que ficará responsável por ela. A troca atualiza também as aulas já lançadas; a remoção mantém a aula, mas deixa o professor em aberto.</p><ul id="atribuicoes"></ul>
      <form id="atribuir-professor" class="prototipo-form"><label>Disciplina<select name="materia" required></select></label><label>Professor<select name="designacao" required></select></label><button class="btn btn-secundario" type="submit">Salvar alocação</button></form>
      <h3 id="titulo-horario" tabindex="-1">Horário da turma</h3><button type="button" class="btn btn-primario" id="criar-horario" aria-controls="editor-horario" aria-expanded="false">Criar horário da turma</button><div id="editor-horario" hidden><p>Adicione ou edite uma aula. Selecione também o professor responsável pela disciplina.</p><form id="form-horario" class="prototipo-form"><label>Dia<select name="dia" required>${opcoes(['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'])}</select></label><label>Início<input name="inicio" type="time" required /></label><label>Fim<input name="fim" type="time" required /></label><label>Disciplina atribuída<select name="materia" required></select></label><label>Professor da disciplina<select name="designacao" required></select></label><button type="submit" class="btn btn-secundario">Salvar horário</button><button type="button" class="btn btn-secundario" data-acao="fechar-editor-horario">Cancelar</button></form></div><div id="grade-turma"></div>
      <h3>Alunos da turma</h3><p>Lista de matrículas efetivas da turma. Solicitações de pré-matrícula não são incorporadas automaticamente.</p><form id="form-aluno" class="prototipo-form-inline"><label>Nome fictício do aluno<input name="nome" required /></label><button type="submit" class="btn btn-secundario">Adicionar aluno à turma</button></form><ul id="alunos-turma"></ul><div class="prototipo-form"><label>Realocar selecionados para outra turma da mesma série e ano<select id="turma-destino"></select></label><button class="btn btn-secundario" type="button" id="realocar-alunos">Realocar selecionados</button><button class="btn btn-secundario" type="button" id="remover-alunos">Remover selecionados da turma</button></div>
      <h3>Aulas e observações registradas</h3><p>Consulta do histórico existente; nenhum registro de aula é editado nesta área.</p><ul id="registros-escola"></ul>
      </div></section>
      <section class="card prototipo-card escola-secao" id="alunos-escola" aria-labelledby="titulo-alunos-escola"><h2 id="titulo-alunos-escola">Lista de alunos por turma</h2><p>Selecione uma turma para consultar os alunos matriculados nesta unidade escolar.</p><label>Selecione a turma da escola e do ano filtrado<select id="seletor-alunos-turma"></select></label><div id="painel-alunos" hidden><p id="resumo-alunos-turma"></p><div class="prototipo-form-inline lista-alunos-controles"><label>Alocar selecionados para outra turma da mesma série e ano<select id="turma-destino-alunos"></select></label><button class="btn btn-secundario" type="button" id="realocar-alunos-lista">Alocar selecionados</button></div><div class="escola-tabela lista-alunos-turma" role="region" tabindex="0" aria-label="Alunos matriculados da turma"><table><caption>Alunos matriculados</caption><thead><tr><th scope="col">Selecionar</th><th scope="col">Nº</th><th scope="col">Aluno</th><th scope="col">Situação</th></tr></thead><tbody id="lista-alunos-turma"></tbody></table></div></div></section>
      <section class="card prototipo-card escola-secao" id="horarios-escola" aria-labelledby="titulo-horarios-escola"><h2 id="titulo-horarios-escola" tabindex="-1">Horários de todas as turmas</h2><p>Todas as turmas da unidade, organizadas por ano, independentemente dos filtros da lista acima.</p><div id="grades-escola"></div></section>
      `
        : ''
    }
    <dialog id="confirmar-exclusao-horario" class="escola-confirmacao" aria-labelledby="titulo-exclusao-horario" aria-describedby="pergunta-exclusao-horario resumo-exclusao-horario aviso-exclusao-horario">
      <h2 id="titulo-exclusao-horario">Excluir horário de aula?</h2>
      <p id="pergunta-exclusao-horario">Deseja realmente excluir este horário específico?</p>
      <p id="resumo-exclusao-horario"></p>
      <p id="aviso-exclusao-horario">Apenas esta aula será removida da grade. O histórico será preservado.</p>
      <form method="dialog" class="escola-confirmacao-acoes">
        <button type="submit" class="btn btn-secundario" value="cancelar" autofocus>Cancelar</button>
        <button type="submit" class="btn btn-primario" value="confirmar">Sim, excluir horário</button>
      </form>
    </dialog>
    <dialog id="verificacao-encerramento" class="escola-confirmacao escola-encerramento" aria-labelledby="titulo-verificacao-encerramento" aria-describedby="resumo-verificacao-encerramento">
      <h2 id="titulo-verificacao-encerramento" tabindex="-1">Verificação para encerrar turma</h2>
      <p id="resumo-verificacao-encerramento" role="status"></p>
      <div id="conteudo-verificacao-encerramento"></div>
      <p id="erro-verificacao-encerramento" role="alert" tabindex="-1"></p>
      <p>O encerramento preserva os alunos, os professores, a grade e os registros como histórico. A turma ficará disponível somente para consulta.</p>
      <form method="dialog" class="escola-confirmacao-acoes">
        <button type="submit" class="btn btn-secundario" value="cancelar" autofocus>Voltar sem encerrar</button>
        <button type="submit" class="btn btn-primario" id="confirmar-encerramento" value="confirmar">Confirmar encerramento</button>
      </form>
    </dialog>`;
  const dialogoEncerramento = $('verificacao-encerramento');
  let turmaEncerrandoId = '';
  function preencherVerificacaoEncerramento() {
    const resultado = servico.verificarEncerramento(turmaEncerrandoId);
    const turma = servico.obter(turmaEncerrandoId);
    $('titulo-verificacao-encerramento').textContent = `Encerramento de ${resultado.turma}`;
    $('resumo-verificacao-encerramento').textContent = resultado.podeEncerrar
      ? 'Verificação concluída: a turma pode ser encerrada.'
      : 'Encerramento bloqueado: resolva as pendências abaixo.';
    $('confirmar-encerramento').disabled = !resultado.podeEncerrar;
    $('conteudo-verificacao-encerramento').innerHTML = `
      ${turma.exemploEncerramento ? '<p class="suave">Exemplo fictício: plano de 2 aulas por disciplina, apenas para demonstrar a verificação.</p>' : ''}
      ${resultado.pendencias.length ? `<h3>Pendências</h3><ul>${resultado.pendencias.map((p) => `<li>${escapar(p)}</li>`).join('')}</ul>` : '<p>Todos os alunos possuem resultado final e todas as aulas previstas foram ministradas.</p>'}
      <h3>Situação final dos alunos</h3>
      <details><summary>${resultado.alunos.filter((a) => a.concluido).length} de ${resultado.alunos.length} aluno(s) com aprovação ou reprovação final — ver resultados</summary><ul>${resultado.alunos.map((a) => `<li>${escapar(a.nome)}: ${escapar(a.situacao)}${a.concluido ? '' : ' — Pendente'}</li>`).join('')}</ul></details>
      <h3>Aulas ministradas por disciplina</h3>
      <div class="escola-tabela" role="region" tabindex="0" aria-label="Verificação das aulas necessárias"><table><caption>Plano de aulas e registros dos professores</caption><thead><tr><th scope="col">Disciplina</th><th scope="col">Professor</th><th scope="col">Necessárias</th><th scope="col">Ministradas</th><th scope="col">Verificação</th></tr></thead><tbody>${resultado.aulas.map((a) => `<tr><th scope="row">${escapar(a.disciplina)}</th><td>${escapar(a.professor)}</td><td>${a.necessarias ?? 'Não informado'}</td><td>${a.ministradas}</td><td>${a.concluido ? 'Concluída' : 'Pendente'}</td></tr>`).join('')}</tbody></table></div>`;
  }
  dialogoEncerramento.addEventListener('close', () => {
    turmaEncerrandoId = '';
  });
  dialogoEncerramento.querySelector('form').addEventListener('submit', (event) => {
    if (event.submitter?.value !== 'confirmar') return;
    event.preventDefault();
    if (!turmaEncerrandoId) return;
    try {
      servico.encerrarTurma(turmaEncerrandoId);
      dialogoEncerramento.close();
      renderizar();
      avisar(
        'Turma encerrada após verificação dos resultados finais e das aulas. Histórico preservado.',
      );
      $('escola-status').focus();
    } catch (erro) {
      preencherVerificacaoEncerramento();
      $('erro-verificacao-encerramento').textContent = erro.message;
      $('erro-verificacao-encerramento').focus();
    }
  });
  const confirmacaoHorario = $('confirmar-exclusao-horario');
  let exclusaoPendente = null;
  confirmacaoHorario.addEventListener('close', () => {
    exclusaoPendente = null;
  });
  confirmacaoHorario.querySelector('form').addEventListener('submit', (event) => {
    if (event.submitter?.value !== 'confirmar') return;
    event.preventDefault();
    if (!exclusaoPendente) return;
    executar(() => {
      const { turmaId, horarioId, naConsulta, listaAberta } = exclusaoPendente;
      servico.removerHorario(turmaId, horarioId);
      confirmacaoHorario.close();
      exclusaoPendente = null;
      renderizar();
      if (naConsulta) {
        $('lista-edicao-horario').hidden = !listaAberta;
        if (listaAberta) {
          $('editar-grade-modal').hidden = true;
          $('lista-edicao-horario')
            .querySelector('.grade-cabecalho')
            .append($('consulta-grade').querySelector('[data-acao="fechar-grade"]'));
        }
        ($('lista-edicao-horario').querySelector('[data-acao="remover-horario"]') && listaAberta
          ? $('lista-edicao-horario').querySelector('[data-acao="remover-horario"]')
          : $('titulo-grade-consulta')
        ).focus();
      } else {
        $('titulo-horario').focus();
      }
      avisar('Horário removido da grade. Histórico preservado.');
    });
  });
  const mostrarSecao = (id, focar = true) => {
    main.querySelectorAll('.escola-secao').forEach((secao) => {
      secao.hidden = secao.id !== id;
    });
    if (focar) main.querySelector(`[data-secao="${id}"]`)?.focus();
  };
  mostrarSecao('turmas-escola', false);
  const preencher = (id, valores) => {
    const select = $(id),
      valor = select.value;
    select.innerHTML = opcoes([...new Set(valores.filter(Boolean))].sort(), 'Todos');
    if ([...select.options].some((o) => o.value === valor)) select.value = valor;
  };
  let escolaRenderizada = servico.contexto().escola.id;
  let turmaGradeId = '';
  let horarioEditandoId = '';
  function renderConsultaGrade() {
    const t = servico.turmas().find((turma) => turma.id === turmaGradeId);
    const cabecalhoGrade = $('consulta-grade').querySelector(':scope > .grade-cabecalho'),
      fecharGrade = $('consulta-grade').querySelector('[data-acao="fechar-grade"]');
    if (cabecalhoGrade && fecharGrade && fecharGrade.parentElement !== cabecalhoGrade)
      cabecalhoGrade.append(fecharGrade);
    $('consulta-grade').hidden = !t;
    if (!t) return;
    if (!$('editar-grade-modal')) {
      $('consulta-grade')
        .querySelector('.grade-cabecalho')
        .insertAdjacentHTML(
          'afterbegin',
          '<button type="button" class="btn btn-primario" id="editar-grade-modal" data-acao="editar-grade-modal">Editar horário</button>',
        );
    }
    $('titulo-grade-consulta').textContent = `Horário de ${t.nome}`;
    $('resumo-grade-consulta').textContent =
      `${anoTurma(t) ?? 'Sem ano definido'} · ${t.turno || 'Turno não informado'} · ${t.sala || 'Sala não definida'}`;
    const gradeEditavel = servico.emAberto(t),
      possuiAulas = Boolean(t.horarios?.length),
      acaoGrade = $('editar-grade-modal');
    acaoGrade.hidden = !gradeEditavel;
    acaoGrade.textContent = possuiAulas ? 'Editar horário' : 'Adicionar aula';
    acaoGrade.dataset.acao = possuiAulas ? 'editar-grade-modal' : 'criar-horario-modal';
    $('conteudo-grade-consulta').innerHTML =
      `${renderizarGradeTurma(t, { permitirAdicao: gradeEditavel })}<div id="lista-edicao-horario" class="lista-edicao-horario" hidden><div class="grade-cabecalho"><h4>Selecione uma aula para editar ou remover</h4><button type="button" class="btn btn-primario" data-acao="criar-horario-modal">Adicionar aula</button></div>${(
        t.horarios ?? []
      )
        .map(
          (aula) =>
            `<div class="item-edicao-horario"><span>${escapar(aula.dia)} · ${escapar(aula.inicio)}–${escapar(aula.fim)} · ${escapar(aula.materia)} · ${escapar(aula.professor || 'Professor não informado')}</span><span><button type="button" class="btn btn-secundario" data-acao="editar-horario" data-id="${escapar(aula.id)}">Editar aula</button><button type="button" class="btn btn-secundario" data-acao="remover-horario" data-id="${escapar(aula.id)}">Remover aula</button></span></div>`,
        )
        .join('')}</div>`;
  }
  function preencherProfessoresHorario() {
    const turma = servico.obter($('seletor-turma').value),
      materia = $('form-horario').elements.materia.value,
      select = $('form-horario').elements.designacao;
    if (!turma || !materia) {
      select.innerHTML = '<option value="">Selecione a disciplina primeiro</option>';
      return;
    }
    const designacoes = servico
      .professores({ ano: anoTurma(turma), situacao: 'Vigente', disciplina: materia })
      .filter((d) => d.elegivel)
      .filter((d) => {
        const alocados = Object.entries(turma.professores ?? {})
          .filter(([disciplina]) => disciplina !== materia)
          .map(([, professor]) =>
            typeof professor === 'object'
              ? professor.designacaoId || professor.professorId || professor.id
              : professor,
          );
        return !alocados.includes(d.designacaoId) && !alocados.includes(d.professorId);
      });
    select.innerHTML =
      '<option value="">Selecione o professor</option>' +
      designacoes
        .map(
          (d) =>
            `<option value="${escapar(d.designacaoId)}">${escapar(d.nome)} · ${escapar(d.matricula)}</option>`,
        )
        .join('');
    const atual = select.dataset.valor || turma.designacoes?.[materia] || '';
    if ([...select.options].some((opcao) => opcao.value === String(atual)))
      select.value = String(atual);
    select.querySelectorAll('option').forEach((option) => {
      option.textContent = option.textContent.replace(/\s+Â·\s*$/, '');
    });
    delete select.dataset.valor;
  }
  function preencherProfessoresAtribuicao() {
    const turma = servico.obter($('seletor-turma').value),
      materia = $('atribuir-professor').elements.materia.value,
      select = $('atribuir-professor').elements.designacao;
    if (!turma || !materia) {
      select.innerHTML = '<option value="">Selecione a disciplina primeiro</option>';
      return;
    }
    const designacoes = servico
      .professores({ ano: anoTurma(turma), situacao: 'Vigente', disciplina: materia })
      .filter((d) => d.elegivel);
    select.innerHTML =
      '<option value="">Selecione o professor</option>' +
      designacoes
        .map(
          (d) =>
            `<option value="${escapar(d.designacaoId)}">${escapar(d.nome)} · ${escapar(d.matricula)}</option>`,
        )
        .join('');
    select.querySelectorAll('option').forEach((option) => {
      option.textContent = option.textContent.replace(/\s+Â·\s*$/, '');
    });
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
          `<tr><th scope="row">${escapar(t.nome)}</th><td>${escapar(t.etapa || 'Etapa não informada')}<br>${escapar(t.serie || 'Série não informada')}</td><td>${escapar(t.turno)}</td><td>${anoTurma(t) ?? 'Sem ano definido'}</td><td class="ocupacao-turma">${escapar(ocupacaoTexto(t))}</td><td>${escapar(t.situacao || 'Ativa')}</td><td><div class="turma-acoes" role="group" aria-label="Ações de ${escapar(t.nome)}">${distribuicao ? botao('ver-horario', t.id, 'Visualizar horário') : ''}${servico.emAberto(t) ? `<div class="turma-acoes-secundarias">${botao('encerrar-turma', t.id, 'Encerrar turma')}</div>` : ''}${botao('ver-turma', t.id, 'Detalhes da turma')}${servico.emAberto(t) ? botao('inativar-turma', t.id, 'Inativar turma') : ''}</div></td></tr>`,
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
      const atualAlunos = $('seletor-alunos-turma').value;
      $('seletor-alunos-turma').innerHTML =
        '<option value="">Selecione</option>' +
        visiveis
          .map(
            (t) =>
              `<option value="${escapar(t.id)}">${escapar(t.nome)} · ${anoTurma(t) ?? 'sem ano'} · ${escapar(t.turno)}</option>`,
          )
          .join('');
      if (visiveis.some((t) => t.id === atualAlunos)) $('seletor-alunos-turma').value = atualAlunos;
      renderListaAlunos();
      $('grades-escola').innerHTML = renderizarHorariosTurmas(turmas);
    }
  }
  function abrirTurma(id, consulta = false) {
    const t = id ? servico.obter(id) : {},
      periodos = servico.anos(),
      ofertas = servico.ofertas(),
      painel = $('turma-editor');
    painel.hidden = false;
    painel.innerHTML = `<div class="escola-modal-conteudo${consulta ? ' escola-modal-consulta' : ''}"><h3 tabindex="-1">${consulta ? 'Detalhes da turma' : id ? 'Editar turma' : 'Nova turma'}</h3><p>Unidade: ${escapar(servico.contexto().escola.nome)}. Campos com * são obrigatórios. A escola não altera o calendário global.</p><form id="form-turma"><fieldset ${consulta ? 'disabled' : ''}><legend>Informações da turma</legend><div class="prototipo-form">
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
    </div></fieldset>${consulta ? '' : '<button class="btn btn-primario" type="submit">Salvar turma</button>'} ${consulta ? '' : '<button class="btn btn-secundario" type="button" data-fechar="turma-editor">Cancelar</button>'}</form>${consulta ? `<div class="turma-modal-acoes"><button class="btn btn-secundario" type="button" data-fechar="turma-editor">Fechar</button>${servico.emAberto(t) || !anoTurma(t) ? botao('editar-turma', id, 'Editar turma') : ''}</div>` : ''}</div>`;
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
    if (consulta)
      form.querySelectorAll('input, select, textarea').forEach((controle) => {
        const valor =
          controle instanceof HTMLSelectElement
            ? controle.selectedOptions[0]?.textContent
            : controle.value;
        const texto = document.createElement('span');
        texto.className = 'campo-somente-leitura';
        texto.textContent = valor || 'Não informado';
        controle.replaceWith(texto);
      });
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
    const designacoes = servico
      .professores({ ano: anoTurma(t), situacao: 'Vigente' })
      .filter((d) => d.elegivel);
    const disciplinas = [
      ...new Set([
        ...Object.keys(t.professores ?? {}),
        ...(t.horarios ?? []).map((aula) => aula.materia),
        ...designacoes.map((d) => d.disciplina),
      ]),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'pt-BR'));
    $('atribuicoes').innerHTML =
      disciplinas
        .map((disciplina) => {
          const professorAtual = t.professores?.[disciplina];
          const nomeProfessor =
            typeof professorAtual === 'object' ? professorAtual.nome : professorAtual;
          return `<li><span><strong>${escapar(disciplina)}</strong>: ${escapar(nomeProfessor || 'Nenhum professor alocado')}</span>${aberta ? (nomeProfessor ? `<button class="btn btn-secundario" type="button" data-acao="remover-professor" data-disciplina="${escapar(disciplina)}">Remover</button>` : `<button class="btn btn-secundario" type="button" data-acao="adicionar-professor" data-disciplina="${escapar(disciplina)}">Adicionar professor</button>`) : ''}</li>`;
        })
        .join('') || '<li>Nenhuma disciplina disponível para alocação.</li>';
    $('atribuir-professor').elements.materia.innerHTML = opcoes(
      disciplinas,
      'Selecione a disciplina',
    );
    $('atribuir-professor').elements.designacao.innerHTML =
      '<option value="">Selecione a disciplina primeiro</option>';
    $('form-horario').elements.materia.innerHTML = opcoes(disciplinas);
    preencherProfessoresHorario();
    $('grade-turma').innerHTML = renderizarGradeTurma(t, {
      permitirRemocao: aberta,
      permitirEdicao: aberta,
    });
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
        .filter(
          (d) =>
            d.id !== t.id &&
            anoTurma(d) === anoTurma(t) &&
            d.serie === t.serie &&
            servico.emAberto(d),
        )
        .map(
          (d) =>
            `<option value="${escapar(d.id)}">${escapar(d.nome)} · ${escapar(d.turno)}</option>`,
        )
        .join('');
    $('realocar-alunos').disabled = $('remover-alunos').disabled = !aberta;
    renderizarRegistros(servico, t, $('registros-escola'));
  }
  function renderListaAlunos() {
    const id = $('seletor-alunos-turma').value;
    $('painel-alunos').hidden = !id;
    if (!id) return;
    const t = servico.obter(id),
      alunos = alunosMatriculados(t),
      aberta = servico.emAberto(t);
    $('resumo-alunos-turma').textContent =
      `${t.nome} · ${anoTurma(t) ?? 'ano não definido'} · ${alunos.length} aluno(s) matriculado(s) · capacidade ${t.capacidade ?? 'não informada'}`;
    $('turma-destino-alunos').innerHTML =
      '<option value="">Selecione a turma de destino</option>' +
      servico
        .turmas()
        .filter(
          (destino) =>
            destino.id !== t.id &&
            anoTurma(destino) === anoTurma(t) &&
            destino.serie === t.serie &&
            servico.emAberto(destino),
        )
        .map(
          (destino) =>
            `<option value="${escapar(destino.id)}">${escapar(destino.nome)} · ${escapar(destino.turno)} · ${Math.max(0, Number(destino.capacidade) - alunosMatriculados(destino).length)} vagas</option>`,
        )
        .join('');
    $('turma-destino-alunos').disabled = $('realocar-alunos-lista').disabled = !aberta;
    $('lista-alunos-turma').innerHTML = alunos.length
      ? alunos
          .map(
            (aluno, i) =>
              `<tr><td><input type="checkbox" name="aluno-lista-selecionado" value="${i}" ${aberta ? '' : 'disabled'} aria-label="Selecionar ${escapar(nomeAluno(aluno))}" /></td><th scope="row">${i + 1}</th><td>${escapar(nomeAluno(aluno))}</td><td>${escapar(typeof aluno === 'object' ? aluno.situacao || 'Matriculado' : 'Matriculado')}</td></tr>`,
          )
          .join('')
      : '<tr><td colspan="4">Nenhum aluno matriculado nesta turma.</td></tr>';
  }
  const selecionados = () =>
    [...main.querySelectorAll('[name="aluno-selecionado"]:checked')].map((el) => Number(el.value));
  $('nova-turma').addEventListener('click', () =>
    executar(() => {
      mostrarSecao('turmas-escola', false);
      abrirTurma();
    }),
  );
  main
    .querySelectorAll('.escola-filtros input,.escola-filtros select')
    .forEach((el) =>
      el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', () => executar(renderizar)),
    );
  main.addEventListener('click', (event) => {
    const secao = event.target.closest('[data-secao]');
    if (secao) {
      mostrarSecao(secao.dataset.secao);
      return;
    }
    const fechar = event.target.closest('[data-fechar]');
    if (fechar) {
      $(fechar.dataset.fechar).hidden = true;
      $('nova-turma').focus();
      return;
    }
    if (event.target.closest('[data-acao="fechar-editor-horario"]')) {
      const gradeAberta = Boolean(turmaGradeId);
      $('editor-horario').hidden = true;
      $('criar-horario').setAttribute('aria-expanded', 'false');
      if (gradeAberta) {
        renderConsultaGrade();
        $('consulta-grade').hidden = false;
        $('titulo-grade-consulta').focus();
      } else {
        $('consulta-grade').hidden = true;
        $('nova-turma').focus();
      }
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
        $('consulta-grade').hidden = false;
      }
      if (acao === 'fechar-grade') {
        $('consulta-grade').hidden = true;
        const origem = [...main.querySelectorAll('[data-acao="ver-horario"]')].find(
          (b) => b.dataset.id === turmaGradeId,
        );
        turmaGradeId = '';
        (origem ?? $('nova-turma')).focus();
      }
      if (acao === 'editar-grade-modal') {
        const turma = servico.obter(turmaGradeId),
          gradeAtual = $('conteudo-grade-consulta').querySelector('.grade-semanal');
        if (turma && gradeAtual) {
          gradeAtual.insertAdjacentHTML(
            'beforebegin',
            renderizarGradeTurma(turma, { permitirAdicao: true }),
          );
          gradeAtual.remove();
        }
        $('lista-edicao-horario').hidden = false;
        $('lista-edicao-horario')
          .querySelector('.grade-cabecalho')
          .append($('consulta-grade').querySelector('[data-acao="fechar-grade"]'));
        btn.hidden = true;
        $('lista-edicao-horario').querySelector('button')?.focus();
      }
      if (['criar-horario-modal', 'adicionar-horario'].includes(acao)) {
        const turmaId = turmaGradeId;
        mostrarSecao('distribuicao-escolar', false);
        if (turmaId) $('turmas-escola').hidden = false;
        $('seletor-turma').value = turmaId;
        horarioEditandoId = '';
        renderDistribuicao();
        $('form-horario').reset();
        preencherProfessoresHorario();
        if (btn.dataset.dia) {
          $('form-horario').elements.dia.value = btn.dataset.dia;
          $('form-horario').elements.inicio.value = btn.dataset.inicio;
          $('form-horario').elements.fim.value = btn.dataset.fim;
        }
        $('form-horario').querySelector('button[type="submit"]').textContent = 'Salvar horário';
        $('editor-horario').hidden = false;
        $('criar-horario').setAttribute('aria-expanded', 'true');
        $('form-horario').elements.dia.focus();
      }
      if (['criar-horario', 'professores-turma'].includes(acao)) {
        mostrarSecao('distribuicao-escolar', false);
        $('seletor-turma').value = id;
        horarioEditandoId = '';
        renderDistribuicao();
        $('editor-horario').hidden = acao !== 'criar-horario';
        $('criar-horario').setAttribute('aria-expanded', String(acao === 'criar-horario'));
        const alvo = acao === 'professores-turma' ? $('seletor-turma') : $('titulo-horario');
        alvo.focus();
        alvo.scrollIntoView({ block: 'center' });
        if (acao === 'criar-horario') $('form-horario').elements.dia.focus();
      }
      if (acao === 'editar-horario') {
        const turmaId = turmaGradeId || $('seletor-turma').value;
        mostrarSecao('distribuicao-escolar', false);
        if (turmaGradeId) $('turmas-escola').hidden = false;
        $('seletor-turma').value = turmaId;
        const turma = servico.obter($('seletor-turma').value),
          horario = turma?.horarios?.find((item) => item.id === id);
        if (!horario) throw new Error('Não foi possível localizar o horário selecionado.');
        horarioEditandoId = id;
        renderDistribuicao();
        const form = $('form-horario');
        form.elements.dia.value = horario.dia;
        form.elements.inicio.value = horario.inicio;
        form.elements.fim.value = horario.fim;
        form.elements.materia.value = horario.materia;
        form.elements.designacao.dataset.valor =
          horario.designacaoId || turma.designacoes?.[horario.materia] || '';
        preencherProfessoresHorario();
        $('editor-horario').hidden = false;
        $('criar-horario').setAttribute('aria-expanded', 'true');
        form.querySelector('button[type="submit"]').textContent = 'Atualizar horário';
        form.elements.dia.focus();
      }
      if (acao === 'ver-turma') abrirTurma(id, true);
      if (acao === 'editar-turma') abrirTurma(id);
      if (acao === 'adicionar-professor') {
        $('atribuir-professor').elements.materia.value = btn.dataset.disciplina;
        preencherProfessoresAtribuicao();
        $('atribuir-professor').elements.designacao.focus();
      }
      if (acao === 'encerrar-turma') {
        turmaEncerrandoId = id;
        $('erro-verificacao-encerramento').textContent = '';
        preencherVerificacaoEncerramento();
        dialogoEncerramento.showModal();
        $('titulo-verificacao-encerramento').focus({ preventScroll: true });
        dialogoEncerramento.scrollTop = 0;
      }
      if (
        acao === 'inativar-turma' &&
        window.confirm('Confirmar a alteração de situação? O histórico será preservado.')
      ) {
        $('turma-editor').hidden = true;
        servico.encerrarTurma(id, 'Inativa');
        renderizar();
        avisar('Situação da turma atualizada. Histórico preservado.');
      }
      if (acao === 'remover-professor') {
        servico.desvincularProfessor($('seletor-turma').value, btn.dataset.disciplina);
        renderizar();
        avisar(
          'Professor removido da disciplina. As aulas permanecem na grade para receber nova alocação.',
        );
      }
      if (acao === 'remover-horario') {
        const naConsulta = Boolean(btn.closest('#consulta-grade')),
          turmaId = naConsulta ? turmaGradeId : $('seletor-turma').value,
          turma = servico.obter(turmaId),
          horario = turma?.horarios?.find((item) => item.id === id);
        if (!horario) throw new Error('Não foi possível localizar o horário selecionado.');
        exclusaoPendente = {
          turmaId,
          horarioId: id,
          naConsulta,
          listaAberta: naConsulta && !$('lista-edicao-horario').hidden,
        };
        $('resumo-exclusao-horario').textContent =
          `${turma.nome} · ${horario.materia} · ${horario.dia} · ${horario.inicio}–${horario.fim}`;
        confirmacaoHorario.showModal();
      }
    });
  });
  if (distribuicao) {
    $('seletor-turma').addEventListener('change', () =>
      executar(() => {
        $('editor-horario').hidden = true;
        $('criar-horario').setAttribute('aria-expanded', 'false');
        horarioEditandoId = '';
        $('form-horario').reset();
        renderDistribuicao();
      }),
    );
    $('seletor-alunos-turma').addEventListener('change', () => executar(renderListaAlunos));
    $('realocar-alunos-lista').addEventListener('click', () =>
      executar(() => {
        const origemId = $('seletor-alunos-turma').value,
          origem = servico.obter(origemId),
          alunos = alunosMatriculados(origem),
          selecionados = [...main.querySelectorAll('[name="aluno-lista-selecionado"]:checked')].map(
            (el) => Number(el.value),
          ),
          destinoId = $('turma-destino-alunos').value;
        if (!selecionados.length) throw new Error('Selecione pelo menos um aluno.');
        if (!destinoId) throw new Error('Selecione a turma de destino.');
        servico.realocar(
          origemId,
          destinoId,
          selecionados.map((indice) => (origem.alunosLista ?? []).indexOf(alunos[indice])),
        );
        renderizar();
        avisar('Aluno(s) realocado(s) para a turma selecionada.');
      }),
    );
    $('criar-horario').addEventListener('click', () => {
      horarioEditandoId = '';
      $('form-horario').reset();
      preencherProfessoresHorario();
      $('form-horario').querySelector('button[type="submit"]').textContent = 'Salvar horário';
      const abrir = $('editor-horario').hidden;
      $('editor-horario').hidden = !abrir;
      $('criar-horario').setAttribute('aria-expanded', String(abrir));
      if (abrir) $('form-horario').elements.dia.focus();
    });
    $('form-horario').elements.materia.addEventListener('change', preencherProfessoresHorario);
    $('atribuir-professor').elements.materia.addEventListener(
      'change',
      preencherProfessoresAtribuicao,
    );
    $('atribuir-professor').addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        const materia = event.currentTarget.elements.materia.value,
          id = event.currentTarget.elements.designacao.value;
        if (!materia || !id) throw new Error('Selecione a disciplina e o professor.');
        servico.substituirProfessor($('seletor-turma').value, materia, id);
        renderizar();
        avisar('Professor alocado à disciplina.');
      });
    });
    $('form-horario').addEventListener('submit', (event) => {
      event.preventDefault();
      executar(() => {
        const foiEdicao = Boolean(horarioEditandoId),
          gradeAberta = Boolean(turmaGradeId);
        servico.salvarHorario(
          $('seletor-turma').value,
          Object.fromEntries(new FormData(event.currentTarget)),
          horarioEditandoId,
        );
        horarioEditandoId = '';
        event.currentTarget.reset();
        $('editor-horario').hidden = true;
        $('criar-horario').setAttribute('aria-expanded', 'false');
        renderizar();
        if (gradeAberta) {
          renderConsultaGrade();
          $('consulta-grade').hidden = false;
          $('titulo-grade-consulta').focus();
        }
        avisar(foiEdicao ? 'Horário atualizado.' : 'Aula adicionada à grade.');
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
  }
  executar(() => {
    servico.prepararExemplosEncerramento();
    renderizar();
    const ativo = servico.anos().find((a) => a.ativo);
    if (ativo) {
      $('turma-ano').value = String(ativo.ano);
      renderizar();
    }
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
