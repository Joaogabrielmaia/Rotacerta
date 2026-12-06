import { describe, expect, it } from "vitest";
import type { Pedido } from "../../src/domain/types.js";
import { RelatorioService } from "../../src/services/relatorioService.js";

const base: Pedido = {
  id: "p",
  clienteId: "c",
  descricao: "x",
  pesoKg: 1,
  distanciaKm: 1,
  prioridade: "NORMAL",
  status: "PENDENTE",
  valorFrete: 10,
  historico: [],
  criadoEm: "",
};

const p = (parcial: Partial<Pedido>): Pedido => ({ ...base, ...parcial });

describe("RelatorioService", () => {
  const service = new RelatorioService();

  it("resume lista vazia sem dividir por zero", () => {
    const r = service.resumo([]);
    expect(r.totalPedidos).toBe(0);
    expect(r.ticketMedio).toBe(0);
    expect(r.taxaEntrega).toBe(0);
  });

  it("calcula faturamento, ticket médio e taxa de entrega", () => {
    const r = service.resumo([
      p({ status: "ENTREGUE", valorFrete: 20 }),
      p({ status: "ENTREGUE", valorFrete: 30.5 }),
      p({ status: "CANCELADO" }),
      p({ status: "PENDENTE" }),
    ]);
    expect(r.porStatus).toMatchObject({ ENTREGUE: 2, CANCELADO: 1, PENDENTE: 1, EM_ROTA: 0 });
    expect(r.faturamentoEntregue).toBe(50.5);
    expect(r.ticketMedio).toBe(25.25);
    expect(r.taxaEntrega).toBe(0.67);
  });

  it("ordena entregadores por entregas concluídas", () => {
    const ranking = service.desempenhoPorEntregador([
      p({ entregadorId: "a", status: "ENTREGUE", valorFrete: 15 }),
      p({ entregadorId: "b", status: "ENTREGUE" }),
      p({ entregadorId: "b", status: "ENTREGUE" }),
      p({ entregadorId: "b", status: "EM_ROTA" }),
      p({ entregadorId: "a", status: "ATRIBUIDO" }),
      p({ entregadorId: "a", status: "CANCELADO" }),
      p({ status: "PENDENTE" }),
    ]);
    expect(ranking).toEqual([
      { entregadorId: "b", entregues: 2, emAndamento: 1, faturamento: 20 },
      { entregadorId: "a", entregues: 1, emAndamento: 1, faturamento: 15 },
    ]);
  });
});
