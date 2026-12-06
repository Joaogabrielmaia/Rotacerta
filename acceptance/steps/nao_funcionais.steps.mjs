import assert from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";

When("eu consulto o endpoint de saúde", async function () {
  await this.chamar("GET", "/health");
});

Then("o serviço deve responder {string}", function (status) {
  assert.equal(this.ultima.status, 200);
  assert.equal(this.ultima.dados.status, status);
});

Then("a versão informada deve ser a versão do build", function () {
  const esperada = process.env.EXPECTED_VERSION;
  if (esperada) {
    assert.equal(this.ultima.dados.versao, esperada);
  } else {
    assert.ok(this.ultima.dados.versao, "versão ausente no /health");
  }
});

When("eu acesso a página inicial", async function () {
  await this.chamar("GET", "/");
});

Then("devo receber uma página HTML com o título {string}", function (titulo) {
  assert.equal(this.ultima.status, 200);
  assert.ok(this.ultima.tipo.includes("text/html"));
  assert.match(this.ultima.dados, new RegExp(`<title>[^<]*${titulo}`));
});

When("eu faço {int} consultas seguidas à listagem de pedidos", async function (quantidade) {
  this.medicoes = [];
  for (let i = 0; i < quantidade; i++) {
    const inicio = performance.now();
    const { status } = await this.chamar("GET", "/api/pedidos");
    this.medicoes.push({ status, ms: performance.now() - inicio });
  }
});

Then("todas devem responder com sucesso", function () {
  assert.ok(this.medicoes.every((m) => m.status === 200));
});

Then("o tempo médio de resposta deve ser menor que {int} ms", function (limite) {
  const media = this.medicoes.reduce((t, m) => t + m.ms, 0) / this.medicoes.length;
  this.attach(`tempo médio: ${media.toFixed(1)} ms`);
  assert.ok(media < limite, `tempo médio ${media.toFixed(1)} ms acima de ${limite} ms`);
});
