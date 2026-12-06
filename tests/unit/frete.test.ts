import { describe, expect, it } from "vitest";
import { arredondar, calcularFrete, prazoEstimadoHoras } from "../../src/domain/frete.js";

describe("calcularFrete", () => {
  it("cobra taxa base mais quilometragem dentro da franquia de peso", () => {
    expect(calcularFrete(10, 3, "NORMAL")).toBe(20);
  });

  it("cobra o peso que passa da franquia", () => {
    expect(calcularFrete(10, 15, "NORMAL")).toBe(29);
  });

  it("aplica multiplicador na entrega expressa", () => {
    expect(calcularFrete(10, 3, "EXPRESSA")).toBe(30);
  });

  it("respeita o valor mínimo", () => {
    expect(calcularFrete(0.5, 1, "NORMAL")).toBe(10);
  });

  it.each([
    [0, 2],
    [5, 0],
    [-1, 2],
  ])("rejeita distância %s e peso %s", (distancia, peso) => {
    expect(() => calcularFrete(distancia, peso, "NORMAL")).toThrow(RangeError);
  });
});

describe("prazoEstimadoHoras", () => {
  it("entrega expressa tem prazo menor", () => {
    expect(prazoEstimadoHoras(45, "EXPRESSA")).toBe(3);
    expect(prazoEstimadoHoras(45, "NORMAL")).toBe(6);
  });
});

describe("arredondar", () => {
  it("mantém duas casas decimais em valores de frete", () => {
    expect(arredondar(25.678)).toBe(25.68);
    expect(arredondar(25.674)).toBe(25.67);
    expect(arredondar(30)).toBe(30);
  });
});
