import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escolasTransferencia,
  filhosTransferencia,
  criarSimulacaoTransferencia,
  decidirTransferenciaExemplo,
} from '../assets/js/services/transferencias-exemplo.js';

test('solicitações mantêm aluno e turma do filho selecionado sem alterar os dados originais', () => {
  const antes = structuredClone({ filhosTransferencia, escolasTransferencia });
  const ana = criarSimulacaoTransferencia('ana-clara', 'sergipe', ' Mudança de endereço fictícia ');
  const pedro = criarSimulacaoTransferencia('pedro', 'joao-alves');
  assert.equal(ana.aluno, 'Ana Clara Souza');
  assert.equal(ana.turma, '8º ano B');
  assert.equal(pedro.aluno, 'Pedro Souza');
  assert.equal(pedro.turma, '5º ano A');
  assert.equal(ana.destino, 'Colégio Estadual Sergipe');
  assert.equal(pedro.destino, 'Colégio Estadual João Alves');
  assert.equal(ana.motivo, 'Mudança de endereço fictícia');
  assert.equal(pedro.motivo, '');
  assert.equal(ana.situacao, 'Simulação registrada');
  assert.deepEqual({ filhosTransferencia, escolasTransferencia }, antes);
});

test('análise aceita ou nega apenas o pedido escolhido sem modificar a solicitação original', () => {
  const pedido = { id: 'p1', aluno: 'Aluno fictício', situacao: 'Pendente' };
  const outro = { id: 'p2', situacao: 'Em análise' };
  const aceita = decidirTransferenciaExemplo(pedido, 'Aceita', ' Conferência simulada ');
  const negada = decidirTransferenciaExemplo(outro, 'Negada');
  assert.equal(aceita.id, 'p1');
  assert.equal(aceita.situacao, 'Aceita');
  assert.equal(aceita.parecer, 'Conferência simulada');
  assert.equal(negada.situacao, 'Negada');
  assert.equal(negada.parecer, '');
  assert.equal(pedido.situacao, 'Pendente');
  assert.equal(outro.situacao, 'Em análise');
});

test('análises finalizadas e decisões desconhecidas são recusadas', () => {
  for (const situacao of ['Aceita', 'Negada', 'Desconhecida']) {
    assert.throws(() => decidirTransferenciaExemplo({ situacao }, 'Aceita'), /já foi analisada/);
  }
  assert.throws(() => decidirTransferenciaExemplo(null, 'Aceita'), /já foi analisada/);
  assert.throws(
    () => decidirTransferenciaExemplo({ situacao: 'Pendente' }, 'Outra'),
    /aceitar ou negar/,
  );
});

test('parecer de análise respeita limite e pedidos aguardando documentos podem ser analisados', () => {
  const pedido = { situacao: 'Aguardando documentos' };
  assert.equal(decidirTransferenciaExemplo(pedido, 'Negada', 'x'.repeat(500)).parecer.length, 500);
  assert.throws(
    () => decidirTransferenciaExemplo(pedido, 'Aceita', 'x'.repeat(501)),
    /500 caracteres/,
  );
  assert.throws(() => decidirTransferenciaExemplo(pedido, 'Aceita', null), /500 caracteres/);
});

test('escola atual, destino ausente ou desconhecido e filho inválido impedem a simulação', () => {
  for (const destino of ['', 'inexistente', 'mangabeiras']) {
    assert.throws(() => criarSimulacaoTransferencia('ana-clara', destino), /escola de destino/);
  }
  assert.throws(() => criarSimulacaoTransferencia('outro-filho', 'sergipe'), /filho válido/);
});

test('motivo é opcional, limitado a 500 caracteres e não aceita valores inesperados', () => {
  assert.equal(criarSimulacaoTransferencia('pedro', 'sergipe', 'x'.repeat(500)).motivo.length, 500);
  assert.throws(
    () => criarSimulacaoTransferencia('pedro', 'sergipe', 'x'.repeat(501)),
    /500 caracteres/,
  );
  assert.throws(() => criarSimulacaoTransferencia('pedro', 'sergipe', null), /500 caracteres/);
});
