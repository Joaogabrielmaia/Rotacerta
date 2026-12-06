# language: pt
Funcionalidade: Requisitos não funcionais da implantação
  Como responsável pela operação
  Quero confirmar que a versão implantada está saudável
  Para liberar o sistema aos usuários com segurança

  Cenário: Serviço disponível e identificando a versão implantada
    Quando eu consulto o endpoint de saúde
    Então o serviço deve responder "UP"
    E a versão informada deve ser a versão do build

  Cenário: Painel web acessível ao usuário
    Quando eu acesso a página inicial
    Então devo receber uma página HTML com o título "RotaCerta"

  Cenário: Tempo de resposta aceitável
    Quando eu faço 20 consultas seguidas à listagem de pedidos
    Então todas devem responder com sucesso
    E o tempo médio de resposta deve ser menor que 300 ms
