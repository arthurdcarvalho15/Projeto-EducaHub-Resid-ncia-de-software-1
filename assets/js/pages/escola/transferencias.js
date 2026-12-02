import { decidirTransferenciaExemplo } from '../../services/transferencias-exemplo.js';

const botaoLista = document.getElementById('mostrar-transferencias');
const secao = document.getElementById('solicitacoes-transferencias');
const corpo = document.getElementById('pedidos-transferencias');
const dialogo = document.getElementById('dialogo-analise-transferencia');
const form = document.getElementById('form-analise-transferencia');
const detalhes = document.getElementById('detalhes-analise-transferencia');
const fechar = document.getElementById('fechar-analise-transferencia');
const resultado = document.getElementById('transferencias-resultado');
const erro = document.getElementById('erro-analise-transferencia');
const pedidos = new Map(
  [...corpo.rows].map((linha) => {
    const celulas = linha.cells;
    return [
      linha.dataset.transferenciaId,
      {
        id: linha.dataset.transferenciaId,
        aluno: celulas[0].firstChild.textContent.trim(),
        turma: celulas[0].lastChild.textContent.trim(),
        responsavel: celulas[1].textContent.trim(),
        origem: celulas[2].textContent.trim(),
        data: celulas[3].textContent.trim(),
        motivo: celulas[5].textContent.trim(),
        situacao: linha.dataset.situacao,
        parecer: '',
      },
    ];
  }),
);
let selecionado;
let botaoOrigem;
let decidiu = false;
const finalizado = (pedido) => ['Aceita', 'Negada'].includes(pedido.situacao);
const atualizarResumo = () => {
  const pendentes = [...pedidos.values()].filter((p) => !finalizado(p)).length;
  document.getElementById('transferencias-resumo').textContent =
    `${pedidos.size} solicitações de exemplo · ${pendentes} aguardando decisão.`;
};
atualizarResumo();

botaoLista.addEventListener('click', () => {
  const abrir = secao.hidden;
  secao.hidden = !abrir;
  botaoLista.setAttribute('aria-expanded', String(abrir));
  botaoLista.textContent = abrir
    ? 'Ocultar solicitações de transferências'
    : 'Solicitações de transferências';
  if (abrir) {
    document.getElementById('titulo-transferencias').focus();
    secao.scrollIntoView({ block: 'start' });
  }
});
document.getElementById('ocultar-transferencias').addEventListener('click', () => {
  secao.hidden = true;
  botaoLista.setAttribute('aria-expanded', 'false');
  botaoLista.textContent = 'Solicitações de transferências';
  botaoLista.focus();
});

corpo.addEventListener('click', (event) => {
  const botao = event.target.closest('[data-analisar-transferencia]');
  if (!botao) return;
  selecionado = pedidos.get(botao.dataset.analisarTransferencia);
  if (!selecionado) return;
  botaoOrigem = botao;
  decidiu = false;
  form.reset();
  erro.textContent = '';
  detalhes.replaceChildren();
  const campos = [
    ['Aluno', selecionado.aluno],
    ['Turma', selecionado.turma],
    ['Responsável', selecionado.responsavel],
    ['Escola de origem', selecionado.origem],
    ['Escola de destino', 'E. E. Jardim das Mangabeiras'],
    ['Data do pedido', selecionado.data],
    ['Motivo', selecionado.motivo],
    ['Situação', `${selecionado.situacao} (simulação)`],
  ];
  for (const [rotulo, valor] of campos) {
    const termo = document.createElement('dt');
    const descricao = document.createElement('dd');
    termo.textContent = rotulo;
    descricao.textContent = valor;
    detalhes.append(termo, descricao);
  }
  const consulta = finalizado(selecionado);
  document.getElementById('titulo-analise-transferencia').textContent = consulta
    ? 'Análise da transferência'
    : 'Analisar transferência';
  form.elements.parecer.value = selecionado.parecer;
  form.elements.parecer.readOnly = consulta;
  form.querySelectorAll('[name="decisao"]').forEach((botao) => {
    botao.hidden = consulta;
    botao.disabled = consulta;
  });
  fechar.textContent = consulta ? 'Fechar' : 'Cancelar';
  dialogo.showModal();
  (consulta ? fechar : form.elements.parecer).focus();
});

fechar.addEventListener('click', () => dialogo.close());
dialogo.addEventListener('close', () => (decidiu ? resultado : botaoOrigem)?.focus());
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  try {
    const pedido = decidirTransferenciaExemplo(
      selecionado,
      event.submitter?.value,
      form.elements.parecer.value,
    );
    pedidos.set(pedido.id, pedido);
    selecionado = pedido;
    const linha = botaoOrigem.closest('tr');
    linha.dataset.situacao = pedido.situacao;
    const situacao = document.createElement('span');
    situacao.textContent = `${pedido.situacao} (simulação)`;
    linha.cells[4].replaceChildren(
      situacao,
      document.createTextNode(pedido.parecer || 'Decisão simulada; matrícula não alterada.'),
    );
    botaoOrigem.textContent = 'Ver análise';
    botaoOrigem.setAttribute('aria-label', `Ver análise da transferência de ${pedido.aluno}`);
    atualizarResumo();
    resultado.textContent = `Transferência de ${pedido.aluno}: ${pedido.situacao.toLocaleLowerCase('pt-BR')} nesta simulação. Nenhuma matrícula foi alterada.`;
    decidiu = true;
    dialogo.close();
  } catch (e) {
    erro.textContent = e.message;
  }
});
