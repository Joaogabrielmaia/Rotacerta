import { describe, expect, it } from "vitest";
import { criarCliente, criarPedido, novaApi } from "./helpers.js";

describe("/api/clientes", () => {
  it("cria e consulta cliente", async () => {
    const api = novaApi();
    const id = await criarCliente(api);
    const res = await api.get(`/api/clientes/${id}`).expect(200);
    expect(res.body).toMatchObject({ id, nome: "Ana", cidade: "Betim" });
  });

  it("valida os campos obrigatórios", async () => {
    const res = await novaApi().post("/api/clientes").send({ nome: "A", email: "x" }).expect(400);
    expect(res.body.erro).toBe("DADOS_INVALIDOS");
    expect(res.body.detalhes.length).toBeGreaterThanOrEqual(3);
  });

  it("retorna 422 para e-mail repetido", async () => {
    const api = novaApi();
    await criarCliente(api);
    const res = await api.post("/api/clientes").send({ nome: "Ana 2", email: "ANA@ex.com", cidade: "BH" }).expect(422);
    expect(res.body.erro).toBe("REGRA_DE_NEGOCIO");
  });

  it("filtra por cidade e lista pedidos do cliente", async () => {
    const api = novaApi();
    const id = await criarCliente(api);
    await api.post("/api/clientes").send({ nome: "Bia", email: "bia@ex.com", cidade: "Contagem" }).expect(201);
    await criarPedido(api, id);

    expect((await api.get("/api/clientes?cidade=betim").expect(200)).body).toHaveLength(1);
    expect((await api.get(`/api/clientes/${id}/pedidos`).expect(200)).body).toHaveLength(1);
  });

  it("retorna 404 para cliente inexistente", async () => {
    await novaApi().get("/api/clientes/cli-000/pedidos").expect(404);
  });
});
