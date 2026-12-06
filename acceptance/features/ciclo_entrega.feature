# language: pt
@RF01 @RF02
Funcionalidade: Ciclo de vida de uma entrega
  Como operador da central de entregas
  Quero registrar pedidos e acompanhar cada etapa
  Para garantir que o cliente receba o que comprou

  Contexto:
    Dado que existe um cliente cadastrado em "Betim"
    E que existe um entregador de "MOTO" disponível

  @RF03 @RF05 @RF06 @RF08
  Cenário: Pedido entregue do início ao fim
    Quando eu registro um pedido de 3 kg para 12 km com prioridade "NORMAL"
    E atribuo o pedido ao entregador
    E o entregador inicia a rota
    E o entregador conclui a entrega
    Então o pedido deve estar com status "ENTREGUE"
    E o histórico deve conter as etapas "PENDENTE, ATRIBUIDO, EM_ROTA, ENTREGUE"
    E o faturamento do resumo deve incluir o frete do pedido

  @RF05
  Cenário: Carga acima da capacidade do veículo
    Quando eu registro um pedido de 35 kg para 5 km com prioridade "NORMAL"
    E tento atribuir o pedido ao entregador
    Então a operação deve ser recusada com status 422
    E o pedido deve estar com status "PENDENTE"

  @RF07
  Cenário: Pedido cancelado não pode mais sair para entrega
    Quando eu registro um pedido de 2 kg para 4 km com prioridade "EXPRESSA"
    E cancelo o pedido informando o motivo "cliente desistiu da compra"
    E tento atribuir o pedido ao entregador
    Então a operação deve ser recusada com status 422
    E o pedido deve estar com status "CANCELADO"
