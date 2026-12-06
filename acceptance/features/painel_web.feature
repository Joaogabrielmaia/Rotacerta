# language: pt
@RF09 @ui
Funcionalidade: Operação pelo painel web
  Como operador da central de entregas
  Quero registrar e acompanhar pedidos pelo navegador
  Para trabalhar sem precisar chamar a API diretamente

  Cenário: Operador registra um pedido no painel e acompanha até a entrega
    Dado que existe um cliente cadastrado em "Contagem"
    E que existe um entregador de "CARRO" disponível
    Quando eu abro o painel no navegador
    E preencho um pedido de 12 kg para 20 km para esse cliente
    Então o painel mostra a estimativa de frete antes de eu confirmar
    Quando confirmo a criação do pedido
    Então o pedido aparece na lista com status "PENDENTE"
    Quando atribuo o pedido ao entregador pelo painel
    E avanço o pedido com "Iniciar rota" e depois com "Concluir"
    Então o pedido aparece na lista com status "ENTREGUE"
