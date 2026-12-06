import { describe, expect, it } from "vitest";
import { criarCliente, criarEntregador, criarPedido, novaApi } from "./helpers.js";

describe("/api/relatorios", () => {
  it("consolida o resumo operacional após entregas", async () => {
    const api = novaApi();
    const clienteId = await criarCliente(api);
    const entregadorId = await criarEntregador(api);
    const id = await criarPedido(api, clienteId);
    await criarPedido(api, clienteId);

    await api.post(`/api/pedidos/${id}/atribuir`).send({ entregadorId });
    await api.post(`/api/pedidos/${id}/iniciar-rota`);
    await api.post(`/api/pedidos/${id}/concluir`);

    const resumo = (await api.get("/api/relatorios/resumo").expect(200)).body;
    expect(resumo).toMatchObject({ totalPedidos: 2, faturamentoEntregue: 20, taxaEntrega: 1 });
    expect(resumo.porStatus.PENDENTE).toBe(1);

    const ranking = (await api.get("/api/relatorios/entregadores").expect(200)).body;
    expect(ranking).toEqual([{ entregadorId, entregues: 1, emAndamento: 0, faturamento: 20 }]);
  });
});
