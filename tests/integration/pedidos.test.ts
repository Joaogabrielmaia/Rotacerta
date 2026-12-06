import { describe, expect, it } from "vitest";
import { criarCliente, criarEntregador, criarPedido, novaApi } from "./helpers.js";

describe("/api/pedidos", () => {
  it("executa o ciclo de vida completo de uma entrega", async () => {
    const api = novaApi();
    const clienteId = await criarCliente(api);
    const entregadorId = await criarEntregador(api);
    const id = await criarPedido(api, clienteId);

    await api.post(`/api/pedidos/${id}/atribuir`).send({ entregadorId }).expect(200);
    await api.post(`/api/pedidos/${id}/iniciar-rota`).expect(200);
    const res = await api.post(`/api/pedidos/${id}/concluir`).expect(200);

    expect(res.body.status).toBe("ENTREGUE");
    expect(res.body.historico).toHaveLength(4);
  });

  it("informa os próximos status possíveis", async () => {
    const api = novaApi();
    const id = await criarPedido(api, await criarCliente(api));
    const res = await api.get(`/api/pedidos/${id}`).expect(200);
    expect(res.body.proximosStatus).toEqual(["ATRIBUIDO", "CANCELADO"]);
  });

  it("simula frete sem criar pedido", async () => {
    const api = novaApi();
    const res = await api
      .post("/api/pedidos/simular-frete")
      .send({ pesoKg: 3, distanciaKm: 10, prioridade: "EXPRESSA" })
      .expect(200);
    expect(res.body).toEqual({ valorFrete: 30, prazoHoras: 2 });
    expect((await api.get("/api/pedidos").expect(200)).body).toHaveLength(0);
  });

  it("retorna 422 em transição inválida", async () => {
    const api = novaApi();
    const id = await criarPedido(api, await criarCliente(api));
    const res = await api.post(`/api/pedidos/${id}/concluir`).expect(422);
    expect(res.body.mensagem).toContain("PENDENTE → ENTREGUE");
  });

  it("retorna 422 quando excede a capacidade do veículo", async () => {
    const api = novaApi();
    const id = await criarPedido(api, await criarCliente(api), { pesoKg: 50 });
    const entregadorId = await criarEntregador(api, "MOTO");
    await api.post(`/api/pedidos/${id}/atribuir`).send({ entregadorId }).expect(422);
  });

  it("cancela com motivo obrigatório", async () => {
    const api = novaApi();
    const id = await criarPedido(api, await criarCliente(api));
    await api.post(`/api/pedidos/${id}/cancelar`).send({}).expect(400);
    const res = await api.post(`/api/pedidos/${id}/cancelar`).send({ motivo: "cliente ausente" }).expect(200);
    expect(res.body.status).toBe("CANCELADO");
  });

  it("desatribui e devolve o pedido à fila", async () => {
    const api = novaApi();
    const id = await criarPedido(api, await criarCliente(api));
    await api.post(`/api/pedidos/${id}/atribuir`).send({ entregadorId: await criarEntregador(api) }).expect(200);
    const res = await api.post(`/api/pedidos/${id}/desatribuir`).expect(200);
    expect(res.body.status).toBe("PENDENTE");
  });

  it("filtra por status e valida filtro desconhecido", async () => {
    const api = novaApi();
    const clienteId = await criarCliente(api);
    const id = await criarPedido(api, clienteId);
    await criarPedido(api, clienteId);
    await api.post(`/api/pedidos/${id}/cancelar`).send({ motivo: "teste" }).expect(200);

    expect((await api.get("/api/pedidos?status=PENDENTE").expect(200)).body).toHaveLength(1);
    await api.get("/api/pedidos?status=PERDIDO").expect(400);
  });

  it("retorna 404 para pedido ou cliente inexistente", async () => {
    const api = novaApi();
    await api.get("/api/pedidos/ped-000").expect(404);
    await api.post("/api/pedidos").send({ clienteId: "cli-000", descricao: "abc", pesoKg: 1, distanciaKm: 1 }).expect(404);
  });
});
