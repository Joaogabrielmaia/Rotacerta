import { describe, expect, it, vi } from "vitest";
import type { Pedido } from "../../src/domain/types.js";
import { BusinessRuleError } from "../../src/errors.js";
import { MemoryRepository } from "../../src/repositories/memoryRepository.js";
import type { ClienteService } from "../../src/services/clienteService.js";
import type { EntregadorService } from "../../src/services/entregadorService.js";
import { PedidoService } from "../../src/services/pedidoService.js";

function montar() {
  const clientes = { obter: vi.fn().mockReturnValue({ id: "cli-1" }) };
  const entregadores = {
    obter: vi.fn().mockReturnValue({ id: "ent-1", nome: "Carlos" }),
    validarCapacidade: vi.fn(),
  };
  const service = new PedidoService(
    new MemoryRepository<Pedido>("ped"),
    clientes as unknown as ClienteService,
    entregadores as unknown as EntregadorService,
  );
  return { service, clientes, entregadores };
}

describe("PedidoService isolado com dublês", () => {
  it("consulta o cliente antes de criar o pedido", () => {
    const { service, clientes } = montar();
    service.criar({ clienteId: "cli-1", descricao: "Caixa", pesoKg: 2, distanciaKm: 10 });
    expect(clientes.obter).toHaveBeenCalledWith("cli-1");
  });

  it("delega a regra de capacidade ao EntregadorService com o peso do pedido", () => {
    const { service, entregadores } = montar();
    const pedido = service.criar({ clienteId: "cli-1", descricao: "Caixa", pesoKg: 7, distanciaKm: 10 });
    service.atribuir(pedido.id, "ent-1");
    expect(entregadores.validarCapacidade).toHaveBeenCalledWith(
      expect.objectContaining({ id: "ent-1" }),
      7,
      expect.any(Array),
    );
  });

  it("não altera o pedido quando a regra de capacidade recusa", () => {
    const { service, entregadores } = montar();
    entregadores.validarCapacidade.mockImplementation(() => {
      throw new BusinessRuleError("capacidade excedida");
    });
    const pedido = service.criar({ clienteId: "cli-1", descricao: "Caixa", pesoKg: 7, distanciaKm: 10 });
    expect(() => service.atribuir(pedido.id, "ent-1")).toThrow(BusinessRuleError);
    expect(service.obter(pedido.id).status).toBe("PENDENTE");
    expect(service.obter(pedido.id).entregadorId).toBeUndefined();
  });
});
