import { beforeEach, describe, expect, it } from "vitest";
import type { Entregador, Pedido } from "../../src/domain/types.js";
import { BusinessRuleError, NotFoundError } from "../../src/errors.js";
import { MemoryRepository } from "../../src/repositories/memoryRepository.js";
import { EntregadorService } from "../../src/services/entregadorService.js";

function pedido(parcial: Partial<Pedido>): Pedido {
  return {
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
    ...parcial,
  };
}

describe("EntregadorService", () => {
  let service: EntregadorService;

  beforeEach(() => {
    service = new EntregadorService(new MemoryRepository<Entregador>("ent"));
  });

  it("usa capacidade padrão do veículo", () => {
    expect(service.criar({ nome: "Moto", veiculo: "MOTO" }).capacidadeKg).toBe(20);
    expect(service.criar({ nome: "Van", veiculo: "VAN" }).capacidadeKg).toBe(800);
    expect(service.criar({ nome: "Carro", veiculo: "CARRO", capacidadeKg: 90 }).capacidadeKg).toBe(90);
  });

  it("lista apenas ativos quando pedido", () => {
    const a = service.criar({ nome: "A", veiculo: "MOTO" });
    service.criar({ nome: "B", veiculo: "MOTO" });
    service.alterarAtivo(a.id, false);
    expect(service.listar(true)).toHaveLength(1);
    expect(service.listar()).toHaveLength(2);
  });

  it("soma só pedidos em andamento na carga atual", () => {
    const e = service.criar({ nome: "A", veiculo: "CARRO" });
    const pedidos = [
      pedido({ entregadorId: e.id, status: "ATRIBUIDO", pesoKg: 10 }),
      pedido({ entregadorId: e.id, status: "EM_ROTA", pesoKg: 5 }),
      pedido({ entregadorId: e.id, status: "ENTREGUE", pesoKg: 100 }),
      pedido({ entregadorId: "outro", status: "ATRIBUIDO", pesoKg: 50 }),
    ];
    expect(service.cargaAtual(e.id, pedidos)).toBe(15);
  });

  it("bloqueia atribuição acima da capacidade", () => {
    const moto = service.criar({ nome: "A", veiculo: "MOTO" });
    const pedidos = [pedido({ entregadorId: moto.id, status: "ATRIBUIDO", pesoKg: 18 })];
    expect(() => service.validarCapacidade(moto, 3, pedidos)).toThrow(/capacidade excedida/);
    expect(() => service.validarCapacidade(moto, 2, pedidos)).not.toThrow();
  });

  it("bloqueia entregador inativo", () => {
    const e = service.alterarAtivo(service.criar({ nome: "A", veiculo: "VAN" }).id, false);
    expect(() => service.validarCapacidade(e, 1, [])).toThrow(BusinessRuleError);
  });

  it("lança NotFoundError para id inexistente", () => {
    expect(() => service.obter("ent-x")).toThrow(NotFoundError);
  });
});
