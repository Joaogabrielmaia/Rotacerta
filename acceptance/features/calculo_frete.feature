# language: pt
@RF04
Funcionalidade: Cálculo de frete
  Como cliente
  Quero saber o valor do frete antes de confirmar
  Para decidir entre entrega normal e expressa

  Esquema do Cenário: Simulação de frete
    Quando eu simulo o frete de <peso> kg para <distancia> km com prioridade "<prioridade>"
    Então o valor do frete deve ser R$ <valor>
    E o prazo estimado deve ser de <prazo> horas

    Exemplos:
      | peso | distancia | prioridade | valor | prazo |
      | 3    | 10        | NORMAL     | 20.00 | 5     |
      | 3    | 10        | EXPRESSA   | 30.00 | 2     |
      | 15   | 10        | NORMAL     | 29.00 | 5     |
      | 1    | 0.5       | NORMAL     | 10.00 | 5     |
