import { describe, expect, it } from "vitest";
import { isFinal, podeTransitar, proximosStatus } from "../../src/domain/status.js";

describe("máquina de estados do pedido", () => {
  it("permite o fluxo feliz completo", () => {
    expect(podeTransitar("PENDENTE", "ATRIBUIDO")).toBe(true);
    expect(podeTransitar("ATRIBUIDO", "EM_ROTA")).toBe(true);
    expect(podeTransitar("EM_ROTA", "ENTREGUE")).toBe(true);
  });

  it("bloqueia pular etapas", () => {
    expect(podeTransitar("PENDENTE", "ENTREGUE")).toBe(false);
    expect(podeTransitar("PENDENTE", "EM_ROTA")).toBe(false);
  });

  it("não permite cancelar pedido em rota", () => {
    expect(podeTransitar("EM_ROTA", "CANCELADO")).toBe(false);
  });

  it("identifica status finais", () => {
    expect(isFinal("ENTREGUE")).toBe(true);
    expect(isFinal("CANCELADO")).toBe(true);
    expect(isFinal("PENDENTE")).toBe(false);
  });

  it("retorna cópia dos próximos status", () => {
    const lista = proximosStatus("PENDENTE");
    lista.push("ENTREGUE");
    expect(proximosStatus("PENDENTE")).toEqual(["ATRIBUIDO", "CANCELADO"]);
  });
});
