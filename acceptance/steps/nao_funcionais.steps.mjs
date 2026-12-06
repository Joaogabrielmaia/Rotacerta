import assert from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { BASE_URL } from "./world.mjs";

When("eu consulto o endpoint de saúde", async function () {
  await this.chamar("GET", "/health");
});

Then("o serviço deve responder {string}", function (status) {
  assert.equal(this.ultima.status, 200);
  assert.equal(this.ultima.dados.status, status);
});

Then("a versão informada deve ser a versão do build", function () {
  const esperada = process.env.EXPECTED_VERSION;
  assert.ok(esperada, "defina EXPECTED_VERSION com a versão que deveria estar implantada");
  assert.equal(this.ultima.dados.versao, esperada);
});

When("eu acesso a página inicial", async function () {
  await this.chamar("GET", "/");
});

Then("devo receber uma página HTML com o título {string}", function (titulo) {
  assert.equal(this.ultima.status, 200);
  assert.ok(this.ultima.tipo.includes("text/html"));
  assert.match(this.ultima.dados, new RegExp(`<title>[^<]*${titulo}`));
});

When(
  "eu faço {int} consultas à listagem de pedidos com {int} requisições simultâneas",
  async function (total, simultaneas) {
    this.medicoes = [];
    const medir = async () => {
      const inicio = performance.now();
      const resposta = await fetch(`${BASE_URL}/api/pedidos`);
      await resposta.arrayBuffer();
      this.medicoes.push({ status: resposta.status, ms: performance.now() - inicio });
    };
    for (let feitas = 0; feitas < total; feitas += simultaneas) {
      await Promise.all(Array.from({ length: Math.min(simultaneas, total - feitas) }, medir));
    }
  },
);

Then("todas devem responder com sucesso", function () {
  assert.ok(this.medicoes.every((m) => m.status === 200));
});

Then("o percentil {int} do tempo de resposta deve ser menor que {int} ms", function (percentil, limite) {
  const tempos = this.medicoes.map((m) => m.ms).sort((a, b) => a - b);
  const valor = tempos[Math.ceil((percentil / 100) * tempos.length) - 1];
  this.attach(`p${percentil}: ${valor.toFixed(1)} ms em ${tempos.length} requisições`);
  assert.ok(valor < limite, `p${percentil} de ${valor.toFixed(1)} ms acima de ${limite} ms`);
});
