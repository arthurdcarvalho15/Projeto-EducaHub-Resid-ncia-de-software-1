export const escolasTransferencia = [
  { id: 'mangabeiras', nome: 'E. E. Jardim das Mangabeiras', municipio: 'Aracaju' },
  { id: 'sergipe', nome: 'Colégio Estadual Sergipe', municipio: 'Aracaju' },
  { id: 'joao-alves', nome: 'Colégio Estadual João Alves', municipio: 'Nossa Senhora do Socorro' },
  { id: 'professora-lucia', nome: 'E. E. Professora Lúcia Santos', municipio: 'São Cristóvão' },
];

export const filhosTransferencia = [
  {
    id: 'ana-clara',
    painel: 'painel-0',
    nome: 'Ana Clara Souza',
    turma: '8º ano B',
    escolaId: 'mangabeiras',
  },
  {
    id: 'pedro',
    painel: 'painel-1',
    nome: 'Pedro Souza',
    turma: '5º ano A',
    escolaId: 'mangabeiras',
  },
];

export function criarSimulacaoTransferencia(filhoId, destinoId, motivo = '') {
  const filho = filhosTransferencia.find((f) => f.id === filhoId);
  const destino = escolasTransferencia.find((e) => e.id === destinoId);
  if (!filho) throw new Error('Selecione um filho válido.');
  if (!destino || destino.id === filho.escolaId)
    throw new Error('Escolha uma escola de destino diferente da escola atual.');
  if (typeof motivo !== 'string' || motivo.trim().length > 500)
    throw new Error('Informe um motivo com até 500 caracteres.');
  return {
    filhoId: filho.id,
    aluno: filho.nome,
    turma: filho.turma,
    origem: escolasTransferencia.find((e) => e.id === filho.escolaId).nome,
    destino: destino.nome,
    motivo: motivo.trim(),
    situacao: 'Simulação registrada',
  };
}

export function decidirTransferenciaExemplo(pedido, decisao, parecer = '') {
  if (!pedido || !['Pendente', 'Em análise', 'Aguardando documentos'].includes(pedido.situacao))
    throw new Error('Esta solicitação já foi analisada ou não está disponível para decisão.');
  if (!['Aceita', 'Negada'].includes(decisao))
    throw new Error('Escolha aceitar ou negar a solicitação.');
  if (typeof parecer !== 'string' || parecer.trim().length > 500)
    throw new Error('Informe um parecer com até 500 caracteres.');
  return { ...pedido, situacao: decisao, parecer: parecer.trim() };
}
