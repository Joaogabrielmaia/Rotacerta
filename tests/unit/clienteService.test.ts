import { beforeEach, describe, expect, it } from "vitest";
import type { Cliente } from "../../src/domain/types.js";
import { BusinessRuleError, NotFoundError } from "../../src/errors.js";
import { MemoryRepository } from "../../src/repositories/memoryRepository.js";
import { ClienteService } from "../../src/services/clienteService.js";

describe("ClienteService", () => {
  let service: ClienteService;

  beforeEach(() => {
    service = new ClienteService(new MemoryRepository<Cliente>("cli"));
  });

  it("normaliza nome e e-mail ao criar", () => {
    const c = service.criar({ nome: "  Maria  ", email: " MARIA@Ex.com ", cidade: "Betim" });
    expect(c.nome).toBe("Maria");
    expect(c.email).toBe("maria@ex.com");
    expect(c.id).toMatch(/^cli-/);
  });

  it("não aceita e-mail duplicado", () => {
    service.criar({ nome: "Maria", email: "maria@ex.com", cidade: "Betim" });
    expect(() => service.criar({ nome: "Outra", email: "MARIA@ex.com", cidade: "BH" })).toThrow(BusinessRuleError);
  });

  it("filtra por cidade sem diferenciar maiúsculas", () => {
    service.criar({ nome: "Maria", email: "m@ex.com", cidade: "Betim" });
    service.criar({ nome: "João", email: "j@ex.com", cidade: "Contagem" });
    expect(service.listar("betim")).toHaveLength(1);
    expect(service.listar()).toHaveLength(2);
  });

  it("lança NotFoundError para id inexistente", () => {
    expect(() => service.obter("cli-x")).toThrow(NotFoundError);
  });
});
