# Calendários da Secretaria

Em **Secretaria → Calendário**, escolha o calendário e o mês que deseja consultar.
O calendário demonstrativo de 2026 mantém os eventos anteriormente exibidos.

- **Novo calendário** abre somente um campo demonstrativo para selecionar PDF.
  Não há leitura, importação, envio ou armazenamento do arquivo e nenhum calendário
  é criado a partir dele.
- **Editar calendário** abre a lista de todos os eventos do calendário atual, em
  ordem de data, com acesso à edição de cada evento e à inclusão de novos eventos.
  Essa opção não edita o nome, o ano ou a descrição do calendário.
- **Adicionar evento** cadastra título, data, tipo e descrição opcional no calendário
  selecionado. **Editar evento**, na lista do mês, permite alterar esses mesmos campos.
- Após salvar um evento, a tela mostra o mês da data salva. As setas percorrem os
  meses do ano selecionado; o seletor de mês oferece acesso direto.
- **Cancelar** ou **Escape** fecha o editor sem salvar. A troca de calendário fecha
  os editores para evitar cadastrar eventos em outro contexto.

As alterações e a seleção do calendário são salvas exclusivamente neste navegador,
na chave `educahub:secretaria:calendarios:v1`, sem envio à Secretaria. Não alteram
os calendários e as regras de frequência dos outros perfis.

Datas inválidas, eventos fora do ano, títulos vazios e duplicidades são
recusados. Falhas de armazenamento mantêm o formulário aberto. Dados corrompidos
não são substituídos automaticamente pelo calendário de demonstração.

Testes em `tests/calendarios-secretaria.test.js` verificam persistência, seleção,
edição, isolamento entre calendários, datas, duplicidades e falhas de armazenamento.
