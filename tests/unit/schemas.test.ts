import { describe, expect, it } from "vitest";
import { ValidationError } from "../../src/errors.js";
import { clienteSchema, pedidoSchema, validar } from "../../src/validation/schemas.js";

describe("validação de entrada", () => {
  it("retorna os dados válidos", () => {
    const dados = validar(clienteSchema, { nome: " Ana ", email: "ana@ex.com", cidade: "Betim" });
    expect(dados.nome).toBe("Ana");
  });

  it("lista todos os problemas encontrados", () => {
    try {
      validar(pedidoSchema, { clienteId: "", descricao: "a", pesoKg: -1, distanciaKm: 0 });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ValidationError);
      expect((e as ValidationError).detalhes).toHaveLength(4);
      expect((e as ValidationError).detalhes[0]).toContain("clienteId");
    }
  });

  it("identifica corpo ausente", () => {
    expect(() => validar(clienteSchema, undefined)).toThrow(ValidationError);
  });
});
