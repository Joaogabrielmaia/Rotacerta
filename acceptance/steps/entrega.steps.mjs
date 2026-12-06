import assert from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";

Given("que existe um cliente cadastrado em {string}", async function (cidade) {
  const { status, dados } = await this.chamar("POST", "/api/clientes", {
    nome: "Cliente Aceitação",
    email: `aceite-${this.sufixo()}@rotacerta.dev`,
    cidade,
  });
  assert.equal(status, 201);
  this.clienteId = dados.id;
});

Given("que existe um entregador de {string} disponível", async function (veiculo) {
  const { status, dados } = await this.chamar("POST", "/api/entregadores", { nome: "Entregador Teste", veiculo });
  assert.equal(status, 201);
  this.entregadorId = dados.id;
});

When(
  "eu registro um pedido de {float} kg para {float} km com prioridade {string}",
  async function (pesoKg, distanciaKm, prioridade) {
    this.faturamentoAntes = (await this.chamar("GET", "/api/relatorios/resumo")).dados.faturamentoEntregue;
    const { status, dados } = await this.chamar("POST", "/api/pedidos", {
      clienteId: this.clienteId,
      descricao: "Pedido de aceitação",
      pesoKg,
      distanciaKm,
      prioridade,
    });
    assert.equal(status, 201);
    this.pedido = dados;
  },
);

When("atribuo o pedido ao entregador", async function () {
  const { status } = await this.chamar("POST", `/api/pedidos/${this.pedido.id}/atribuir`, {
    entregadorId: this.entregadorId,
  });
  assert.equal(status, 200);
});

When("tento atribuir o pedido ao entregador", async function () {
  await this.chamar("POST", `/api/pedidos/${this.pedido.id}/atribuir`, { entregadorId: this.entregadorId });
});

When("o entregador inicia a rota", async function () {
  assert.equal((await this.chamar("POST", `/api/pedidos/${this.pedido.id}/iniciar-rota`)).status, 200);
});

When("o entregador conclui a entrega", async function () {
  assert.equal((await this.chamar("POST", `/api/pedidos/${this.pedido.id}/concluir`)).status, 200);
});

When("cancelo o pedido informando o motivo {string}", async function (motivo) {
  assert.equal((await this.chamar("POST", `/api/pedidos/${this.pedido.id}/cancelar`, { motivo })).status, 200);
});

Then("a operação deve ser recusada com status {int}", function (esperado) {
  assert.equal(this.ultima.status, esperado);
});

Then("o pedido deve estar com status {string}", async function (status) {
  const { dados } = await this.chamar("GET", `/api/pedidos/${this.pedido.id}`);
  assert.equal(dados.status, status);
  this.pedido = dados;
});

Then("o histórico deve conter as etapas {string}", function (etapas) {
  const esperado = etapas.split(",").map((e) => e.trim());
  assert.deepEqual(this.pedido.historico.map((h) => h.status), esperado);
});

Then("o faturamento do resumo deve incluir o frete do pedido", async function () {
  const { dados } = await this.chamar("GET", "/api/relatorios/resumo");
  const diferenca = Math.round((dados.faturamentoEntregue - this.faturamentoAntes) * 100) / 100;
  assert.equal(diferenca, this.pedido.valorFrete);
});
