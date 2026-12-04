import {
  criarServicoProfessor,
  PERIODOS,
  calcularMedia,
  lerNota,
  MEDIA_MINIMA,
} from '../../services/professor.js';
import { elemento, opcoes, avisar, identificarProfessor } from './interface.js';

const servico = criarServicoProfessor({
  perfilProfessor: Boolean(document.querySelector('.app[data-perfil="professor"]')),
});
const id = (nome) => document.getElementById(nome);
const seletores = ['ano-notas', 'turma-notas', 'disciplina-notas', 'periodo-notas'].map(id);
let ctx;
let filtro = null;
let alunos = [];
let alteracoes = new Map();
let salvando = false;
const fmt = (numero) => (numero === null ? '—' : numero.toFixed(1).replace('.', ','));
const selecao = () => ({
  ano: Number(seletores[0].value),
  turmaId: seletores[1].value,
  disciplinaId: seletores[2].value,
  periodo: seletores[3].value,
});
const estadoSeletores = () => seletores.map((campo) => campo.value);
let anterior = estadoSeletores();

function ocultar(texto) {
  id('painel-notas').hidden = true;
  id('linhas-notas').replaceChildren();
  alunos = [];
  filtro = null;
  alteracoes = new Map();
  avisar(texto);
}
function atualizarResumo() {
  const medias = [];
  id('linhas-notas')
    .querySelectorAll('[data-aluno-id]')
    .forEach((linha) => {
      const aluno = alunos.find((aluno) => aluno.id === linha.dataset.alunoId);
      const campo = linha.querySelector('input');
      let nota;
      try {
        nota = lerNota(campo.value);
        campo.setAttribute('aria-invalid', 'false');
      } catch {
        nota = 'invalida';
        campo.setAttribute('aria-invalid', 'true');
      }
      const notas = [...aluno.notas];
      notas[Number(filtro.periodo) - 1] = nota;
      const media = nota === 'invalida' ? null : calcularMedia(notas);
      if (media !== null) medias.push(media);
      linha.querySelector('[data-media]').textContent = fmt(media);
      linha.querySelector('[data-situacao]').textContent =
        nota === 'invalida'
          ? 'Nota inválida'
          : media === null
            ? 'Sem notas'
            : media >= MEDIA_MINIMA
              ? 'Aprovado'
              : 'Recuperação';
      linha.querySelector('[data-lancamento]').textContent = alteracoes.has(aluno.id)
        ? 'Alteração não salva'
        : aluno.notas[Number(filtro.periodo) - 1] === null
          ? 'Não lançado'
          : 'Registrado';
    });
  id('resumo-notas').textContent =
    `${alunos.length} aluno(s) · ${alteracoes.size} alteração(ões) não salva(s) · média da turma: ${fmt(calcularMedia(medias))}.`;
}
function carregar() {
  const escolhido = selecao();
  if (!escolhido.turmaId) {
    ocultar('Selecione uma turma para realizar o lançamento de notas.');
    return;
  }
  if (!escolhido.disciplinaId) {
    ocultar('Selecione a disciplina correspondente.');
    return;
  }
  if (!PERIODOS.includes(escolhido.periodo)) {
    ocultar('Selecione o período avaliativo.');
    return;
  }
  try {
    alunos = servico.consultarNotas(escolhido);
    filtro = escolhido;
    alteracoes = new Map();
    if (!alunos.length) {
      ocultar('Não existem alunos cadastrados nesta turma.');
      return;
    }
    const turma = ctx.turmas.find((turma) => turma.id === filtro.turmaId);
    const disciplina = turma.disciplinas.find((d) => d.id === filtro.disciplinaId);
    id('legenda-notas').textContent =
      `${turma.nome} · ${disciplina.nome} · ${filtro.periodo}ª unidade · ${filtro.ano}`;
    id('linhas-notas').replaceChildren(
      ...alunos.map((aluno, indice) => {
        const linha = elemento('tr', undefined, { 'data-aluno-id': aluno.id });
        linha.append(
          elemento('th', `${String(indice + 1).padStart(2, '0')} · ${aluno.nome}`, {
            scope: 'row',
          }),
        );
        PERIODOS.forEach((periodo, i) => {
          const td = elemento('td');
          if (periodo === filtro.periodo) {
            const label = elemento('label', `Nota da ${periodo}ª unidade de ${aluno.nome}`, {
              class: 'sr-only',
              for: `nota-${indice}`,
            });
            const campo = elemento('input', undefined, {
              id: `nota-${indice}`,
              type: 'text',
              inputmode: 'decimal',
              'aria-invalid': 'false',
              'aria-describedby': 'resumo-notas',
            });
            campo.value = aluno.notas[i] === null ? '' : String(aluno.notas[i]).replace('.', ',');
            campo.addEventListener('input', () => {
              let atual;
              try {
                atual = lerNota(campo.value);
              } catch {
                atual = 'invalida';
              }
              if (atual === aluno.notas[i]) alteracoes.delete(aluno.id);
              else alteracoes.set(aluno.id, campo.value);
              atualizarResumo();
            });
            td.append(label, campo);
          } else td.textContent = fmt(aluno.notas[i]);
          linha.append(td);
        });
        linha.append(
          elemento('td', '', { 'data-media': '' }),
          elemento('td', '', { 'data-situacao': '' }),
          elemento('td', '', { 'data-lancamento': '' }),
        );
        return linha;
      }),
    );
    id('painel-notas').hidden = false;
    atualizarResumo();
    avisar('');
  } catch (erro) {
    const mensagem =
      erro instanceof SyntaxError
        ? 'Não foi possível consultar os registros locais. Nenhum dado foi alterado.'
        : erro.message;
    ocultar(mensagem);
    avisar(mensagem, true);
  }
}
function turmasDoAno() {
  opcoes(
    seletores[1],
    ctx.turmas.filter((turma) => turma.ano === Number(seletores[0].value)),
  );
  opcoes(seletores[2], []);
}
function disciplinasDaTurma() {
  const turma = ctx.turmas.find((turma) => turma.id === seletores[1].value);
  opcoes(seletores[2], turma?.disciplinas ?? []);
  if (turma?.disciplinas.length === 1) seletores[2].value = turma.disciplinas[0].id;
}
seletores.forEach((campo, indice) =>
  campo.addEventListener('change', () => {
    if (
      alteracoes.size &&
      !window.confirm('Existem alterações não salvas. Deseja continuar sem salvar?')
    ) {
      seletores.forEach((campo, i) => {
        campo.value = anterior[i];
      });
      return;
    }
    if (indice === 0) turmasDoAno();
    if (indice === 1) disciplinasDaTurma();
    anterior = estadoSeletores();
    carregar();
  }),
);
window.addEventListener('beforeunload', (event) => {
  if (!alteracoes.size) return;
  event.preventDefault();
  event.returnValue = '';
});
id('form-notas').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!filtro || salvando) return;
  const invalida = id('linhas-notas').querySelector('[aria-invalid="true"]');
  if (invalida) {
    avisar('Informe uma nota dentro do intervalo permitido.', true);
    invalida.focus();
    return;
  }
  if (!alteracoes.size) {
    avisar('Nenhuma alteração de nota para salvar.');
    return;
  }
  salvando = true;
  id('salvar-notas').disabled = true;
  try {
    servico.salvarNotas(
      filtro,
      [...alteracoes].map(([alunoId, valor]) => ({ alunoId, valor })),
    );
    carregar();
    avisar('Notas registradas com sucesso.');
  } catch (erro) {
    avisar(
      erro instanceof SyntaxError || erro.message.includes('salvar')
        ? 'Não foi possível salvar as notas. Tente novamente.'
        : erro.message,
      true,
    );
  } finally {
    salvando = false;
    id('salvar-notas').disabled = false;
  }
});
try {
  ctx = servico.contexto();
  if (identificarProfessor(ctx)) {
    opcoes(
      seletores[0],
      ctx.anos.map((ano) => ({ id: String(ano), nome: String(ano) })),
    );
    if (ctx.anos.length) seletores[0].value = String(ctx.anos.at(-1));
    turmasDoAno();
    if (ctx.demonstracao && ctx.turmas.length) {
      seletores[1].value = (
        ctx.turmas.find((turma) => turma.id === 'turma-demo-8b') ?? ctx.turmas[0]
      ).id;
      disciplinasDaTurma();
      seletores[3].value = '4';
    }
    anterior = estadoSeletores();
    if (!ctx.turmas.length) ocultar('Você não possui turmas vinculadas para lançamento de notas.');
    else carregar();
  }
} catch {
  avisar('Não foi possível consultar os registros locais. Nenhum dado foi alterado.', true);
}
