import {
  escolasTransferencia,
  filhosTransferencia,
  criarSimulacaoTransferencia,
} from '../../services/transferencias-exemplo.js';

const main = document.getElementById('conteudo');
const dialogo = document.getElementById('dialogo-transferencia');
const form = document.getElementById('form-transferencia');
const contexto = document.getElementById('transferencia-contexto');
const erro = document.getElementById('transferencia-erro');
let filhoAtual;
let botaoOrigem;
let focoRetorno;

for (const filho of filhosTransferencia) {
  const painel = document.getElementById(filho.painel);
  if (!painel) continue;
  const secao = document.createElement('section');
  secao.id = `transferencia-${filho.id}`;
  secao.className = 'card transferencia-card';
  secao.hidden = painel.hidden;
  secao.setAttribute('aria-labelledby', `transferencia-titulo-${filho.id}`);
  secao.innerHTML = `<div class="transferencia-cabecalho"><div><h2 id="transferencia-titulo-${filho.id}">Transferência escolar</h2><p>${filho.nome} · ${filho.turma}</p></div><button type="button" class="btn btn-secundario" aria-haspopup="dialog" aria-controls="dialogo-transferencia">Solicitar transferência</button></div><p class="suave">Escolha uma escola de destino para simular uma solicitação. Não há envio real nem alteração da matrícula.</p><p class="transferencia-retorno" role="status" tabindex="-1" hidden></p>`;
  main.append(secao);
  new MutationObserver(() => {
    secao.hidden = painel.hidden;
  }).observe(painel, { attributes: true, attributeFilter: ['hidden'] });
  secao.querySelector('button').addEventListener('click', (event) => {
    filhoAtual = filho;
    botaoOrigem = event.currentTarget;
    focoRetorno = null;
    form.reset();
    erro.textContent = '';
    contexto.textContent = `${filho.nome} · ${filho.turma} · Escola atual: ${escolasTransferencia.find((e) => e.id === filho.escolaId).nome}`;
    form.elements.destino.replaceChildren(
      new Option('Selecione uma escola', ''),
      ...escolasTransferencia
        .filter((e) => e.id !== filho.escolaId)
        .map((e) => new Option(`${e.nome} · ${e.municipio}`, e.id)),
    );
    dialogo.showModal();
    form.elements.destino.focus();
  });
}

dialogo
  .querySelector('[data-cancelar-transferencia]')
  .addEventListener('click', () => dialogo.close());
dialogo.addEventListener('close', () => (focoRetorno ?? botaoOrigem)?.focus());
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  try {
    const solicitacao = criarSimulacaoTransferencia(
      filhoAtual?.id,
      form.elements.destino.value,
      form.elements.motivo.value,
    );
    const retorno = main.querySelector(`#transferencia-${filhoAtual.id} .transferencia-retorno`);
    retorno.hidden = false;
    retorno.textContent = `${solicitacao.situacao} para ${solicitacao.aluno}, ${solicitacao.turma}. Destino: ${solicitacao.destino}. Nenhuma solicitação foi enviada à escola; a matrícula atual permanece inalterada.`;
    focoRetorno = retorno;
    dialogo.close();
  } catch (e) {
    erro.textContent = e.message;
  }
});
