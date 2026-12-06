import assert from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";

When(
  "eu simulo o frete de {float} kg para {float} km com prioridade {string}",
  async function (pesoKg, distanciaKm, prioridade) {
    const { status, dados } = await this.chamar("POST", "/api/pedidos/simular-frete", {
      pesoKg,
      distanciaKm,
      prioridade,
    });
    assert.equal(status, 200);
    this.simulacao = dados;
  },
);

Then("o valor do frete deve ser R$ {float}", function (valor) {
  assert.equal(this.simulacao.valorFrete, valor);
});

Then("o prazo estimado deve ser de {int} horas", function (horas) {
  assert.equal(this.simulacao.prazoHoras, horas);
});
