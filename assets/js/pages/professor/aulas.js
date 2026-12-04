import { criarServicoProfessor } from '../../services/professor.js';
import { dataLocal } from '../../services/calendario-professor.js';
import { elemento, opcoes, avisar, identificarProfessor } from './interface.js';

export function iniciarAulas() {
  const servico = criarServicoProfessor({
    perfilProfessor: Boolean(document.querySelector('.app[data-perfil="professor"]')),
  });
  let ctx;
  try {
    ctx = servico.contexto();
  } catch {
    avisar('Não foi possível consultar os registros locais. Nenhum dado foi alterado.', true);
    return;
  }
  if (!identificarProfessor(ctx)) return;
  const id = (nome) => document.getElementById(nome);
  const form = id('form-aula');
  let editando = null;
  let frequencias = [];
  let previstos = [];
  let duplicada = '';
  let salvando = false;
  const modal = id('detalhe-aula');
  const seguro =
    (acao) =>
    (...args) => {
      try {
        return acao(...args);
      } catch {
        avisar('Não foi possível consultar os registros locais. Nenhum dado foi alterado.', true);
        if (form) id('salvar-aula').disabled = true;
      }
    };

  function detalhe(aula) {
    const div = id('detalhe-conteudo');
    div.replaceChildren();
    for (const [rotulo, valor] of Object.entries({
      Turma: aula.turma,
      Disciplina: aula.materia,
      Data: aula.data,
      Horário: aula.inicio ? `${aula.inicio}–${aula.fim}` : 'Não informado no registro anterior',
      Conteúdo: aula.conteudo,
      Observações: aula.observacao || 'Sem observações',
    }))
      div.append(elemento('p', `${rotulo}: ${valor ?? 'Não informado'}`));
    const lista = elemento('ul');
    for (const aluno of aula.alunos ?? [])
      lista.append(
        elemento(
          'li',
          `${aluno.nome}: ${aluno.presenca === 'presente' ? 'Presente' : aluno.presenca === 'falta' ? 'Ausente' : 'Frequência não informada'}${aluno.observacao ? ` · ${aluno.observacao}` : ''}`,
        ),
      );
    div.append(lista);
    modal.showModal();
    id('detalhe-titulo').focus();
  }
  id('fechar-detalhe').addEventListener('click', () => modal.close());
  function abrirEdicao(aulaId) {
    if (!form) {
      window.location.assign(`/professor/chamada/#aula=${encodeURIComponent(aulaId)}`);
      return;
    }
    const aula = servico.historico().find((registro) => registro.id === aulaId);
    if (!aula) {
      avisar('A aula não está disponível para edição.', true);
      return;
    }
    iniciarFormulario(aula);
  }
  const filtros = ['filtro-turma', 'filtro-disciplina', 'filtro-inicio', 'filtro-fim'].map(id);
  function renderHistorico() {
    const aulas = servico.historico();
    const turmaAnterior = filtros[0].value;
    const materiaAnterior = filtros[1].value;
    const turmas = [
      ...new Map(
        aulas.map((aula) => [aula.turmaId, { id: aula.turmaId, nome: aula.turma }]),
      ).values(),
    ];
    opcoes(filtros[0], turmas, 'Todas as turmas');
    if (turmas.some((turma) => turma.id === turmaAnterior)) filtros[0].value = turmaAnterior;
    const materias = [
      ...new Map(
        aulas
          .filter((aula) => !filtros[0].value || aula.turmaId === filtros[0].value)
          .map((aula) => [aula.disciplinaId, { id: aula.disciplinaId, nome: aula.materia }]),
      ).values(),
    ];
    opcoes(filtros[1], materias, 'Todas as disciplinas');
    if (materias.some((materia) => materia.id === materiaAnterior))
      filtros[1].value = materiaAnterior;
    const selecionadas = aulas.filter(
      (aula) =>
        (!filtros[0].value || aula.turmaId === filtros[0].value) &&
        (!filtros[1].value || aula.disciplinaId === filtros[1].value) &&
        (!filtros[2].value || aula.data >= filtros[2].value) &&
        (!filtros[3].value || aula.data <= filtros[3].value),
    );
    id('historico-aulas').replaceChildren(
      ...selecionadas.map((aula) => {
        const linha = elemento('tr');
        linha.append(
          elemento(
            'td',
            `${aula.data.split('-').reverse().join('/')} · ${aula.inicio}–${aula.fim}`,
          ),
          elemento('th', aula.turma, { scope: 'row' }),
          elemento('td', aula.materia),
          elemento(
            'td',
            aula.exemplo ? 'Exemplo fictício · aula e chamada' : 'Aula e chamada registradas',
          ),
        );
        const acoes = elemento('td');
        const ver = elemento('button', 'Visualizar', {
          type: 'button',
          class: 'btn btn-secundario',
          'aria-label': `Visualizar aula de ${aula.turma} em ${aula.data} às ${aula.inicio}`,
        });
        const editar = elemento('button', 'Editar', {
          type: 'button',
          class: 'btn btn-secundario',
          'aria-label': `Editar aula de ${aula.turma} em ${aula.data} às ${aula.inicio}`,
        });
        ver.addEventListener('click', () => detalhe(aula));
        editar.addEventListener(
          'click',
          seguro(() => abrirEdicao(aula.id)),
        );
        acoes.append(ver, editar);
        linha.append(acoes);
        return linha;
      }),
    );
    id('historico-vazio').textContent = selecionadas.length
      ? `${selecionadas.length} aula(s) registrada(s).`
      : 'Nenhuma aula registrada para os filtros selecionados.';
    const legados = servico.anteriores();
    id('registros-legados').replaceChildren(
      ...legados.map((aula) => {
        const li = elemento(
          'li',
          `${aula.data ?? 'Data não informada'} · ${aula.turma ?? 'Turma não informada'} · ${aula.materia ?? 'Disciplina não informada'} · ${aula.conteudo ?? ''} `,
        );
        const ver = elemento('button', 'Visualizar registro anterior', {
          type: 'button',
          class: 'btn btn-secundario',
        });
        ver.addEventListener('click', () => detalhe(aula));
        li.append(ver);
        return li;
      }),
    );
    if (!legados.length)
      id('registros-legados').append(
        elemento('li', 'Nenhum registro anterior no armazenamento local.'),
      );
  }
  filtros.forEach((filtro) => filtro.addEventListener('change', seguro(renderHistorico)));

  if (form) {
    const campos = form.elements;
    const lista = id('lista-chamada');
    function contar() {
      id('frequencia-contagem').textContent =
        `${frequencias.filter((aluno) => aluno.presenca === 'presente').length} presente(s), ${frequencias.filter((aluno) => aluno.presenca === 'falta').length} ausente(s), ${frequencias.filter((aluno) => !aluno.presenca).length} sem registro.`;
      lista.querySelectorAll('[data-aluno-id]').forEach((item) => {
        const aluno = frequencias.find((aluno) => aluno.id === item.dataset.alunoId);
        item.querySelector('[data-situacao]').textContent =
          aluno.presenca === 'presente'
            ? 'Presente'
            : aluno.presenca === 'falta'
              ? 'Ausente'
              : 'Não registrado';
        item
          .querySelectorAll('[data-presenca]')
          .forEach((botao) =>
            botao.setAttribute('aria-pressed', String(botao.dataset.presenca === aluno.presenca)),
          );
      });
    }
    function montarChamada(alunos) {
      frequencias = alunos.map((aluno) => ({
        id: aluno.id,
        nome: aluno.nome,
        presenca: aluno.presenca ?? null,
        observacao: aluno.observacao ?? '',
      }));
      lista.replaceChildren(
        ...frequencias.map((aluno, indice) => {
          const li = elemento('li', undefined, { 'data-aluno-id': aluno.id });
          li.append(elemento('strong', `${String(indice + 1).padStart(2, '0')} · ${aluno.nome}`));
          const grupo = elemento('div', undefined, {
            class: 'prof-presenca',
            role: 'group',
            'aria-label': `Frequência de ${aluno.nome}`,
          });
          for (const [valor, texto] of [
            ['presente', 'Presente'],
            ['falta', 'Ausente'],
          ]) {
            const botao = elemento('button', texto, {
              type: 'button',
              class: 'btn btn-secundario',
              'data-presenca': valor,
              'aria-pressed': 'false',
            });
            botao.addEventListener('click', () => {
              aluno.presenca = valor;
              contar();
            });
            grupo.append(botao);
          }
          const estado = elemento('p', '', { 'data-situacao': '', 'aria-live': 'polite' });
          const rotulo = elemento('label', 'Observação ou justificativa');
          const observacao = elemento('input', undefined, {
            type: 'text',
            'aria-label': `Observação de ${aluno.nome}`,
          });
          observacao.value = aluno.observacao;
          observacao.addEventListener('input', () => {
            aluno.observacao = observacao.value;
          });
          rotulo.append(observacao);
          li.append(grupo, estado, rotulo);
          return li;
        }),
      );
      id('frequencia-aula').disabled = !alunos.length;
      contar();
    }
    function ajustarTurma() {
      const horarios = previstos.filter((h) => h.turmaId === campos.turmaId.value);
      const disciplinas = [
        ...new Map(
          horarios.map((h) => [h.disciplinaId, { id: h.disciplinaId, nome: h.disciplina }]),
        ).values(),
      ];
      opcoes(campos.disciplinaId, disciplinas);
      if (disciplinas.length === 1) campos.disciplinaId.value = disciplinas[0].id;
      ajustarDisciplina();
    }
    function ajustarDisciplina() {
      const horarios = previstos.filter(
        (h) => h.turmaId === campos.turmaId.value && h.disciplinaId === campos.disciplinaId.value,
      );
      opcoes(
        campos.horarioId,
        horarios.map((h) => ({ id: h.id, nome: `${h.inicio}–${h.fim}` })),
      );
      montarChamada([]);
      id('salvar-aula').disabled = true;
      id('abrir-duplicada').hidden = true;
      if (ctx.demonstracao && horarios.length) {
        const registradas = servico.historico();
        campos.horarioId.value = (
          horarios.find(
            (h) =>
              !registradas.some(
                (a) =>
                  a.data === campos.data.value && a.turmaId === h.turmaId && a.horarioId === h.id,
              ),
          ) ?? horarios[0]
        ).id;
        selecionarHorario();
      }
    }
    function ajustarData() {
      const resultado = servico.horariosNaData(campos.data.value);
      previstos = resultado.horarios;
      id('data-aviso').textContent = resultado.erro;
      const turmas = [
        ...new Map(previstos.map((h) => [h.turmaId, { id: h.turmaId, nome: h.turma }])).values(),
      ];
      opcoes(campos.turmaId, turmas);
      if (ctx.demonstracao && turmas.length) {
        const registradas = servico.historico();
        const disponivel = previstos.find(
          (h) =>
            !registradas.some(
              (a) =>
                a.data === campos.data.value && a.turmaId === h.turmaId && a.horarioId === h.id,
            ),
        );
        campos.turmaId.value = disponivel?.turmaId ?? turmas[0].id;
      }
      ajustarTurma();
    }
    function selecionarHorario() {
      const horario = previstos.find(
        (h) =>
          h.id === campos.horarioId.value &&
          h.turmaId === campos.turmaId.value &&
          h.disciplinaId === campos.disciplinaId.value,
      );
      duplicada = '';
      id('abrir-duplicada').hidden = true;
      if (!horario) {
        montarChamada([]);
        id('salvar-aula').disabled = true;
        return;
      }
      const existente = servico
        .historico()
        .find(
          (aula) =>
            aula.data === campos.data.value &&
            aula.turmaId === horario.turmaId &&
            aula.disciplinaId === horario.disciplinaId &&
            aula.inicio === horario.inicio &&
            aula.fim === horario.fim,
        );
      if (existente && !editando) {
        duplicada = existente.id;
        id('abrir-duplicada').hidden = false;
        id('data-aviso').textContent =
          'Já existe uma aula registrada para esta turma, disciplina, data e horário.';
        montarChamada([]);
        id('salvar-aula').disabled = true;
        return;
      }
      ctx = servico.contexto();
      const turma = ctx.turmas.find((turma) => turma.id === horario.turmaId);
      const alunos = editando?.alunos ?? turma?.alunos ?? [];
      montarChamada(alunos);
      id('data-aviso').textContent = alunos.length
        ? ''
        : 'Não existem alunos vinculados à turma selecionada.';
      id('resumo-aula').textContent =
        `${horario.turma} · ${horario.disciplina} · ${campos.data.value} · ${horario.inicio}–${horario.fim} · ano letivo ${horario.ano}. Confira conteúdo e frequência antes de salvar.`;
      id('salvar-aula').disabled = !alunos.length;
    }
    function iniciar(aula) {
      editando = aula;
      form.reset();
      for (const campo of [campos.data, campos.turmaId, campos.disciplinaId, campos.horarioId])
        campo.disabled = false;
      campos.data.value =
        aula?.data ?? (ctx.demonstracao ? servico.sugerirDataAula() : dataLocal());
      campos.data.max = dataLocal();
      ajustarData();
      if (aula) {
        campos.turmaId.value = aula.turmaId;
        ajustarTurma();
        campos.disciplinaId.value = aula.disciplinaId;
        ajustarDisciplina();
        campos.horarioId.value = aula.horarioId;
        selecionarHorario();
        campos.conteudo.value = aula.conteudo;
        campos.observacao.value = aula.observacao;
        for (const campo of [campos.data, campos.turmaId, campos.disciplinaId, campos.horarioId])
          campo.disabled = true;
      }
      id('editor-titulo').textContent = aula ? 'Editar aula e chamada' : 'Nova aula';
      id('editor-aula').hidden = false;
      id('editor-titulo').focus();
      avisar('');
    }
    form.iniciarRegistro = iniciar;
    id('nova-aula').addEventListener(
      'click',
      seguro(() => iniciar(null)),
    );
    campos.data.addEventListener('change', seguro(ajustarData));
    campos.turmaId.addEventListener('change', seguro(ajustarTurma));
    campos.disciplinaId.addEventListener('change', seguro(ajustarDisciplina));
    campos.horarioId.addEventListener('change', seguro(selecionarHorario));
    id('todos-presentes').addEventListener('click', () => {
      frequencias.forEach((aluno) => {
        aluno.presenca = 'presente';
      });
      contar();
    });
    id('abrir-duplicada').addEventListener(
      'click',
      seguro(() => abrirEdicao(duplicada)),
    );
    id('cancelar-aula').addEventListener('click', () => {
      form.reset();
      editando = null;
      montarChamada([]);
      id('editor-aula').hidden = true;
      avisar('Registro cancelado. Nenhuma alteração foi salva.');
      id('nova-aula').focus();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (salvando) return;
      salvando = true;
      id('salvar-aula').disabled = true;
      try {
        const horario = previstos.find(
          (h) =>
            h.id === campos.horarioId.value &&
            h.turmaId === campos.turmaId.value &&
            h.disciplinaId === campos.disciplinaId.value,
        );
        if (!horario) throw new Error('Preencha todas as informações obrigatórias da aula.');
        servico.salvarAula({
          id: editando?.id,
          turmaId: campos.turmaId.value,
          disciplinaId: campos.disciplinaId.value,
          horarioId: campos.horarioId.value,
          ano: horario.ano,
          data: campos.data.value,
          conteudo: campos.conteudo.value,
          observacao: campos.observacao.value,
          alunos: frequencias,
        });
        editando = null;
        id('editor-aula').hidden = true;
        renderHistorico();
        avisar('Aula e chamada registradas com sucesso.');
        id('prof-status').focus();
      } catch (erro) {
        avisar(
          erro instanceof SyntaxError
            ? 'Não foi possível consultar os registros locais. Nenhum dado foi alterado.'
            : erro.message,
          true,
        );
        if (erro.aulaId) {
          duplicada = erro.aulaId;
          id('abrir-duplicada').hidden = false;
        }
        if (!campos.conteudo.value.trim()) campos.conteudo.focus();
        else {
          const pendente = frequencias.find((aluno) => !aluno.presenca);
          const item = [...lista.children].find((item) => item.dataset.alunoId === pendente?.id);
          if (item) item.querySelector('button').focus();
          else id('prof-status').focus();
        }
      } finally {
        salvando = false;
        id('salvar-aula').disabled = false;
      }
    });
  }
  function iniciarFormulario(aula) {
    form.iniciarRegistro(aula);
  }
  try {
    renderHistorico();
    if (!ctx.turmas.length)
      avisar('Você não possui turmas vinculadas para registro de aulas.', true);
    if (form && window.location.hash === '#nova') iniciarFormulario(null);
    const aulaId = new URLSearchParams(window.location.hash.slice(1)).get('aula');
    if (form && aulaId) abrirEdicao(aulaId);
  } catch {
    avisar('Não foi possível consultar os registros locais. Nenhum dado foi alterado.', true);
  }
}
