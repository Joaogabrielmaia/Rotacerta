import assert from "node:assert/strict";
import { After, Before, Then, When } from "@cucumber/cucumber";
import { chromium } from "playwright-core";
import { BASE_URL } from "./world.mjs";

Before({ tags: "@ui" }, async function () {
  const canal = process.env.PLAYWRIGHT_CHANNEL;
  this.navegador = await chromium.launch(canal ? { channel: canal } : {});
  this.pagina = await this.navegador.newPage();
});

After({ tags: "@ui" }, async function (cenario) {
  if (cenario.result?.status === "FAILED" && this.pagina) {
    this.attach(await this.pagina.screenshot({ fullPage: true }), "image/png");
  }
  await this.navegador?.close();
});

const linhaDoPedido = (world) => world.pagina.locator("#pedidos tr", { hasText: world.pedidoId });

When("eu abro o painel no navegador", async function () {
  await this.pagina.goto(BASE_URL);
  await this.pagina.waitForSelector(`select[name=clienteId] option[value="${this.clienteId}"]`, { state: "attached" });
});

When("preencho um pedido de {float} kg para {float} km para esse cliente", async function (peso, distancia) {
  const p = this.pagina;
  await p.selectOption("select[name=clienteId]", this.clienteId);
  await p.fill("input[name=descricao]", "Pedido pelo painel");
  await p.fill("input[name=pesoKg]", String(peso));
  await p.fill("input[name=distanciaKm]", String(distancia));
});

Then("o painel mostra a estimativa de frete antes de eu confirmar", async function () {
  const simulacao = this.pagina.locator("#simulacao");
  await simulacao.filter({ hasText: "Frete estimado" }).waitFor();
  assert.match(await simulacao.textContent(), /Frete estimado: R\$\s?\d/);
});

When("confirmo a criação do pedido", async function () {
  await this.pagina.click("#form-pedido button[type=submit]");
  const mensagem = this.pagina.locator("#mensagem");
  await mensagem.filter({ hasText: "criado" }).waitFor();
  this.pedidoId = (await mensagem.textContent()).match(/ped-[0-9a-f]+/)[0];
});

Then("o pedido aparece na lista com status {string}", async function (status) {
  await linhaDoPedido(this).locator(".status", { hasText: status }).waitFor();
});

When("atribuo o pedido ao entregador pelo painel", async function () {
  const linha = linhaDoPedido(this);
  await linha.locator(`select[data-entregador="${this.pedidoId}"]`).selectOption(this.entregadorId);
  await linha.getByRole("button", { name: "Atribuir" }).click();
  await linha.locator(".status", { hasText: "ATRIBUIDO" }).waitFor();
});

When("avanço o pedido com {string} e depois com {string}", async function (primeiro, segundo) {
  for (const acao of [primeiro, segundo]) {
    await Promise.all([
      this.pagina.waitForResponse((r) => r.url().includes(this.pedidoId) && r.request().method() === "POST"),
      linhaDoPedido(this).getByRole("button", { name: acao }).click(),
    ]);
  }
});
