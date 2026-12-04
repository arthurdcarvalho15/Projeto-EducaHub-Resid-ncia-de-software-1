import { CHAVES } from './prototipo.js';
import { professorDemo, turmasDemo, notasDemo, aulasDemo } from './dados-professor.js';
import {
  calendarioProfessor,
  dataLocal,
  diaSemana,
  validarDataAula,
} from './calendario-professor.js';

export const PERIODOS = ['1', '2', '3', '4'];
export const MEDIA_MINIMA = 6;
export const CHAVE_NOTAS = 'educahub:notas:v1';
const CHAVE_IDS = 'educahub:professor:identificadores:v1';
const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const digitos = (valor) => String(valor ?? '').replace(/\D/g, '');

export function lerNota(valor) {
  const texto = String(valor ?? '').trim();
  if (!texto) return null;
  if (!/^\d+(?:[.,]\d+)?$/.test(texto))
    throw new Error('Informe uma nota dentro do intervalo permitido.');
  const nota = Number(texto.replace(',', '.'));
  if (!Number.isFinite(nota) || nota < 0 || nota > 10)
    throw new Error('Informe uma nota dentro do intervalo permitido.');
  return nota;
}

export function calcularMedia(notas) {
  const valores = notas.filter((nota) => typeof nota === 'number' && Number.isFinite(nota));
  return valores.length
    ? Math.round((valores.reduce((soma, nota) => soma + nota, 0) / valores.length) * 10) / 10
    : null;
}

export function criarServicoProfessor({
  local = localStorage,
  sessao = { getItem: (chave) => sessionStorage.getItem(chave) },
  agora = () => new Date(),
  perfilProfessor = false,
} = {}) {
  function ler(chave, padrao, lista = false) {
    const bruto = local.getItem(chave);
    if (bruto === null) return structuredClone(padrao);
    const valor = JSON.parse(bruto);
    if (lista && !Array.isArray(valor))
      throw new Error('Os registros locais estão indisponíveis. Nenhum dado foi alterado.');
    return valor;
  }
  function escrever(chave, valor, mensagem) {
    try {
      local.setItem(chave, JSON.stringify(valor));
    } catch {
      throw new Error(mensagem);
    }
    try {
      if (typeof window !== 'undefined')
        window.dispatchEvent(new CustomEvent('educahub:dados-atualizados', { detail: { chave } }));
    } catch {}
  }
  function contexto() {
    let usuario;
    try {
      usuario = JSON.parse(sessao.getItem('educahub:sessao') ?? 'null');
    } catch {
      usuario = null;
    }
    const professores = ler(CHAVES.professores, [], true);
    const pessoas = [...professores, professorDemo].filter((p) => p && typeof p.nome === 'string');
    const identificado = usuario?.professorId
      ? pessoas.find((p) => p.id !== undefined && String(p.id) === String(usuario.professorId))
      : usuario?.cpf
        ? pessoas.find((p) => p.cpf && digitos(p.cpf) === digitos(usuario.cpf))
        : null;
    const professor = identificado ?? (perfilProfessor ? professorDemo : null);
    if (!professor) return { professor: null, turmas: [], anos: [], demonstracao: false };
    const ids = ler(CHAVE_IDS, {});
    if (!ids || typeof ids !== 'object' || Array.isArray(ids))
      throw new Error('Os identificadores locais estão indisponíveis.');
    let mudou = false;
    const identificar = (chave, original) => {
      if (original !== undefined && original !== null && String(original)) return String(original);
      if (!ids[chave]) {
        ids[chave] = crypto.randomUUID();
        mudou = true;
      }
      return ids[chave];
    };
    const ativo = {
      id: identificar(`professor:${professor.cpf ?? professor.nome}`, professor.id),
      nome: professor.nome,
    };
    let demonstracao = local.getItem(CHAVES.turmas) === null;
    const fontes = demonstracao ? structuredClone(turmasDemo) : ler(CHAVES.turmas, [], true);
    const anoAtivo = ler(CHAVES.ano, { ativo: 2026 })?.ativo ?? 2026;
    const converterTurmas = (fontes) =>
      fontes.flatMap((turma) => {
        if (!turma || typeof turma.nome !== 'string') return [];
        const ano = Number(turma.ano ?? turma.anoLetivo ?? anoAtivo);
        const turmaId = identificar(`turma:${ano}:${turma.nome}`, turma.id);
        const disciplinas = Object.entries(turma.professores ?? {}).flatMap(([nome, atribuido]) => {
          const vinculado =
            typeof atribuido === 'object' && atribuido !== null
              ? String(atribuido.professorId ?? atribuido.id) === ativo.id ||
                (!atribuido.professorId && !atribuido.id && atribuido.nome === ativo.nome)
              : atribuido === ativo.nome || String(atribuido) === ativo.id;
          return vinculado
            ? [
                {
                  id: identificar(
                    `disciplina:${nome}`,
                    nome === 'Matemática' ? 'disc-matematica' : undefined,
                  ),
                  nome,
                },
              ]
            : [];
        });
        if (!disciplinas.length) return [];
        const repetidos = new Map();
        const alunos = (
          Array.isArray(turma.alunosLista)
            ? turma.alunosLista
            : Array.isArray(turma.alunos)
              ? turma.alunos
              : []
        ).flatMap((aluno) => {
          const nome = typeof aluno === 'string' ? aluno : aluno?.nome;
          if (typeof nome !== 'string' || !nome.trim()) return [];
          const repetido = repetidos.get(nome) ?? 0;
          repetidos.set(nome, repetido + 1);
          return [
            {
              id: identificar(
                `aluno:${turmaId}:${nome}:${repetido}`,
                typeof aluno === 'object' ? aluno.id : undefined,
              ),
              nome,
            },
          ];
        });
        const horarios = (Array.isArray(turma.horarios) ? turma.horarios : []).flatMap(
          (horario) => {
            const disciplina = disciplinas.find(
              (d) => d.nome === horario.materia || d.id === horario.disciplinaId,
            );
            const autorizado = horario.professorId
              ? String(horario.professorId) === ativo.id
              : horario.professor === ativo.nome;
            if (
              !disciplina ||
              !autorizado ||
              !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(horario.inicio) ||
              !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(horario.fim) ||
              horario.inicio >= horario.fim
            )
              return [];
            return [
              {
                ...horario,
                id: identificar(
                  `horario:${turmaId}:${disciplina.id}:${horario.data ?? horario.dia}:${horario.inicio}:${horario.fim}`,
                  horario.id,
                ),
                disciplinaId: disciplina.id,
              },
            ];
          },
        );
        return [{ id: turmaId, nome: turma.nome, ano, disciplinas, alunos, horarios }];
      });
    let turmas = converterTurmas(fontes);
    if (perfilProfessor && ativo.id === professorDemo.id && !turmas.length) {
      demonstracao = true;
      turmas = converterTurmas(structuredClone(turmasDemo));
    }
    if (mudou)
      escrever(CHAVE_IDS, ids, 'Não foi possível preparar os identificadores neste navegador.');
    return {
      professor: ativo,
      turmas,
      anos: [...new Set(turmas.map((t) => t.ano))].sort(),
      demonstracao,
    };
  }
  function vinculo(filtro) {
    const ctx = contexto();
    if (!ctx.professor) throw new Error('Acesse como professor para continuar.');
    const turma = ctx.turmas.find((t) => t.id === filtro.turmaId && t.ano === Number(filtro.ano));
    const disciplina = turma?.disciplinas.find((d) => d.id === filtro.disciplinaId);
    if (!turma || !disciplina)
      throw new Error('A turma ou disciplina não está vinculada ao professor ativo.');
    return { ctx, turma, disciplina };
  }
  function horariosNaData(data) {
    const erro = validarDataAula(data, dataLocal(agora()));
    if (erro) return { erro, horarios: [] };
    const ctx = contexto();
    const horarios = ctx.turmas.flatMap((turma) =>
      turma.horarios
        .filter((h) => (h.data ? h.data === data : h.dia === dias[diaSemana(data)]))
        .filter(() => turma.ano === Number(data.slice(0, 4)))
        .map((h) => ({
          ...h,
          turmaId: turma.id,
          turma: turma.nome,
          ano: turma.ano,
          disciplina: turma.disciplinas.find((d) => d.id === h.disciplinaId).nome,
        })),
    );
    return {
      erro: horarios.length ? '' : 'Não existem aulas previstas para você na data selecionada.',
      horarios,
    };
  }
  function aulas() {
    return ler(CHAVES.aulas, [], true);
  }
  function exemplosAulas(ctx) {
    if (!ctx.demonstracao || ctx.professor?.id !== professorDemo.id) return [];
    return aulasDemo.flatMap((exemplo) => {
      const turma = ctx.turmas.find((t) => t.id === exemplo.turmaId);
      const horario = turma?.horarios.find((h) => h.id === exemplo.horarioId);
      if (!horario || exemplo.data > dataLocal(agora())) return [];
      return [
        {
          ...exemplo,
          exemplo: true,
          professorId: ctx.professor.id,
          disciplinaId: horario.disciplinaId,
          ano: turma.ano,
          turma: turma.nome,
          materia: horario.materia,
          inicio: horario.inicio,
          fim: horario.fim,
          alunos: turma.alunos.map((aluno, i) => ({
            ...aluno,
            presenca: i === 1 ? 'falta' : 'presente',
            observacao: i === 1 ? 'Ausência fictícia para demonstração.' : '',
          })),
        },
      ];
    });
  }
  function historico() {
    const ctx = contexto();
    const salvas = aulas();
    return [...salvas, ...exemplosAulas(ctx).filter((a) => !salvas.some((s) => s.id === a.id))]
      .filter((aula) => ctx.professor && aula.professorId === ctx.professor.id)
      .sort((a, b) => `${b.data}${b.inicio}`.localeCompare(`${a.data}${a.inicio}`));
  }
  function sugerirDataAula() {
    const hoje = dataLocal(agora());
    const limite = hoje < calendarioProfessor.fim ? hoje : calendarioProfessor.fim;
    const data = new Date(`${limite}T12:00:00Z`);
    const registradas = historico();
    while (data.toISOString().slice(0, 10) >= calendarioProfessor.inicio) {
      const valor = data.toISOString().slice(0, 10);
      if (
        horariosNaData(valor).horarios.some(
          (h) =>
            !registradas.some(
              (a) => a.data === valor && a.turmaId === h.turmaId && a.horarioId === h.id,
            ),
        )
      )
        return valor;
      data.setUTCDate(data.getUTCDate() - 1);
    }
    return hoje;
  }
  function anteriores() {
    return aulas().filter((aula) => !aula.professorId);
  }
  function salvarAula(entrada) {
    const { ctx, turma, disciplina } = vinculo(entrada);
    const previstos = horariosNaData(entrada.data);
    if (previstos.erro) throw new Error(previstos.erro);
    const horario = previstos.horarios.find(
      (h) =>
        h.id === entrada.horarioId && h.turmaId === turma.id && h.disciplinaId === disciplina.id,
    );
    if (!horario)
      throw new Error('O horário selecionado não está previsto para esta turma e disciplina.');
    if (!String(entrada.conteudo ?? '').trim())
      throw new Error('Preencha todas as informações obrigatórias da aula.');
    const registros = aulas();
    const disponiveis = [
      ...registros,
      ...exemplosAulas(ctx).filter((a) => !registros.some((r) => r.id === a.id)),
    ];
    const original = entrada.id
      ? disponiveis.find((aula) => aula.id === entrada.id && aula.professorId === ctx.professor.id)
      : null;
    if (entrada.id && !original) throw new Error('A aula não está disponível para edição.');
    if (
      original &&
      [
        original.turmaId !== turma.id,
        original.disciplinaId !== disciplina.id,
        original.data !== entrada.data,
        original.horarioId !== horario.id,
      ].some(Boolean)
    )
      throw new Error('A edição deve preservar a turma, disciplina, data e horário da aula.');
    const duplicada = disponiveis.find(
      (aula) =>
        aula.id !== original?.id &&
        aula.turmaId === turma.id &&
        aula.disciplinaId === disciplina.id &&
        aula.data === entrada.data &&
        aula.inicio === horario.inicio &&
        aula.fim === horario.fim,
    );
    if (duplicada) {
      const erro = new Error(
        'Já existe uma aula registrada para esta turma, disciplina, data e horário.',
      );
      erro.aulaId = duplicada.id;
      throw erro;
    }
    const alunos = original?.alunos ?? turma.alunos;
    if (!alunos.length) throw new Error('Não existem alunos vinculados à turma selecionada.');
    const frequencias = entrada.alunos ?? [];
    if (
      frequencias.length !== alunos.length ||
      new Set(frequencias.map((a) => a.id)).size !== alunos.length ||
      alunos.some(
        (aluno) =>
          !frequencias.some((f) => f.id === aluno.id && ['presente', 'falta'].includes(f.presenca)),
      )
    )
      throw new Error('Registre a situação de frequência de todos os alunos antes de salvar.');
    const registro = {
      id: original?.id ?? crypto.randomUUID(),
      professorId: ctx.professor.id,
      turmaId: turma.id,
      disciplinaId: disciplina.id,
      horarioId: horario.id,
      ano: turma.ano,
      turma: turma.nome,
      materia: disciplina.nome,
      data: entrada.data,
      inicio: horario.inicio,
      fim: horario.fim,
      conteudo: entrada.conteudo.trim(),
      observacao: String(entrada.observacao ?? '').trim(),
      alunos: alunos.map((aluno) => {
        const f = frequencias.find((f) => f.id === aluno.id);
        return {
          id: aluno.id,
          nome: aluno.nome,
          presenca: f.presenca,
          observacao: String(f.observacao ?? '').trim(),
        };
      }),
      atualizadoEm: agora().toISOString(),
    };
    const indice = registros.findIndex((aula) => aula.id === registro.id);
    if (indice >= 0) registros[indice] = { ...original, ...registro };
    else registros.push({ ...original, ...registro });
    escrever(CHAVES.aulas, registros, 'Não foi possível salvar o registro. Tente novamente.');
    return registro;
  }
  function notasSalvas() {
    return ler(CHAVE_NOTAS, [], true);
  }
  function consultarNotas(filtro) {
    const { ctx, turma, disciplina } = vinculo(filtro);
    if (!PERIODOS.includes(String(filtro.periodo)))
      throw new Error('Selecione o período avaliativo.');
    const salvas = notasSalvas();
    return turma.alunos.map((aluno) => ({
      ...aluno,
      notas: PERIODOS.map((periodo) => {
        const registro = salvas.find(
          (n) =>
            n.alunoId === aluno.id &&
            n.turmaId === turma.id &&
            n.professorId === ctx.professor.id &&
            n.disciplinaId === disciplina.id &&
            n.ano === turma.ano &&
            n.periodo === periodo,
        );
        if (registro) return registro.valor;
        return ctx.demonstracao &&
          ctx.professor.id === professorDemo.id &&
          disciplina.nome === 'Matemática'
          ? (notasDemo.find(
              (n) => n.alunoId === aluno.id && n.turmaId === turma.id && n.periodo === periodo,
            )?.valor ?? null)
          : null;
      }),
    }));
  }
  function salvarNotas(filtro, alteracoes) {
    const { ctx, turma, disciplina } = vinculo(filtro);
    if (!PERIODOS.includes(String(filtro.periodo)))
      throw new Error('Selecione o período avaliativo.');
    if (!turma.alunos.length) throw new Error('Não existem alunos cadastrados nesta turma.');
    const valores = alteracoes.map((a) => {
      if (!turma.alunos.some((aluno) => aluno.id === a.alunoId))
        throw new Error('O aluno não pertence à turma selecionada.');
      return { alunoId: a.alunoId, valor: lerNota(a.valor) };
    });
    if (new Set(valores.map((a) => a.alunoId)).size !== valores.length)
      throw new Error('O aluno foi informado mais de uma vez.');
    const registros = notasSalvas();
    for (const valor of valores) {
      const indice = registros.findIndex(
        (n) =>
          n.alunoId === valor.alunoId &&
          n.turmaId === turma.id &&
          n.professorId === ctx.professor.id &&
          n.disciplinaId === disciplina.id &&
          n.ano === turma.ano &&
          n.periodo === String(filtro.periodo),
      );
      const registro = {
        id: indice >= 0 ? registros[indice].id : crypto.randomUUID(),
        alunoId: valor.alunoId,
        turmaId: turma.id,
        professorId: ctx.professor.id,
        disciplinaId: disciplina.id,
        ano: turma.ano,
        periodo: String(filtro.periodo),
        avaliacaoId: `unidade-${filtro.periodo}`,
        valor: valor.valor,
        atualizadoEm: agora().toISOString(),
      };
      if (indice >= 0) registros[indice] = { ...registros[indice], ...registro };
      else if (
        valor.valor !== null ||
        consultarNotas(filtro).find((aluno) => aluno.id === valor.alunoId).notas[
          Number(filtro.periodo) - 1
        ] !== null
      )
        registros.push(registro);
    }
    escrever(CHAVE_NOTAS, registros, 'Não foi possível salvar as notas. Tente novamente.');
  }
  return {
    contexto,
    horariosNaData,
    sugerirDataAula,
    historico,
    anteriores,
    salvarAula,
    consultarNotas,
    salvarNotas,
  };
}
