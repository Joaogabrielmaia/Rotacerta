import { describe, expect, it } from "vitest";
import { criarEntregador, novaApi } from "./helpers.js";

describe("/api/entregadores", () => {
  it("cria entregador com capacidade do veículo", async () => {
    const api = novaApi();
    const id = await criarEntregador(api, "VAN");
    const res = await api.get(`/api/entregadores/${id}`).expect(200);
    expect(res.body).toMatchObject({ veiculo: "VAN", capacidadeKg: 800, ativo: true });
  });

  it("rejeita veículo desconhecido", async () => {
    await novaApi().post("/api/entregadores").send({ nome: "Zé", veiculo: "AVIAO" }).expect(400);
  });

  it("desativa entregador e filtra ativos", async () => {
    const api = novaApi();
    const id = await criarEntregador(api);
    await criarEntregador(api, "CARRO");
    await api.patch(`/api/entregadores/${id}/ativo`).send({ ativo: false }).expect(200);

    const ativos = (await api.get("/api/entregadores?ativos=true").expect(200)).body;
    expect(ativos).toHaveLength(1);
    expect((await api.get("/api/entregadores").expect(200)).body).toHaveLength(2);
  });

  it("valida o corpo do PATCH", async () => {
    const api = novaApi();
    const id = await criarEntregador(api);
    await api.patch(`/api/entregadores/${id}/ativo`).send({ ativo: "sim" }).expect(400);
  });
});
