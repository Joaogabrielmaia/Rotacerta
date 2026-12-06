# language: pt
Funcionalidade: Requisitos não funcionais da implantação
  Como responsável pela operação
  Quero confirmar que a versão implantada está saudável
  Para liberar o sistema aos usuários com segurança

  @RNF01
  Cenário: Serviço disponível e identificando a versão implantada
    Quando eu consulto o endpoint de saúde
    Então o serviço deve responder "UP"
    E a versão informada deve ser a versão do build

  @RF09
  Cenário: Painel web acessível ao usuário
    Quando eu acesso a página inicial
    Então devo receber uma página HTML com o título "RotaCerta"

  @RNF02
  Cenário: Tempo de resposta com requisições simultâneas
    Quando eu faço 60 consultas à listagem de pedidos com 6 requisições simultâneas
    Então todas devem responder com sucesso
    E o percentil 95 do tempo de resposta deve ser menor que 500 ms
