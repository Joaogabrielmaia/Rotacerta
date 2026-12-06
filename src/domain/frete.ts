import type { Prioridade } from "./types.js";

export const TABELA_FRETE = {
  taxaBase: 8,
  porKm: 1.2,
  porKgExcedente: 0.9,
  franquiaKg: 5,
  multiplicadorExpressa: 1.5,
  minimo: 10,
};

export function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function calcularFrete(distanciaKm: number, pesoKg: number, prioridade: Prioridade): number {
  if (distanciaKm <= 0 || pesoKg <= 0) {
    throw new RangeError("distância e peso devem ser positivos");
  }
  const t = TABELA_FRETE;
  const excedente = Math.max(0, pesoKg - t.franquiaKg);
  let valor = t.taxaBase + distanciaKm * t.porKm + excedente * t.porKgExcedente;
  if (prioridade === "EXPRESSA") valor *= t.multiplicadorExpressa;
  return arredondar(Math.max(valor, t.minimo));
}

export function prazoEstimadoHoras(distanciaKm: number, prioridade: Prioridade): number {
  const velocidadeMedia = 30;
  const horas = Math.ceil(distanciaKm / velocidadeMedia) + (prioridade === "EXPRESSA" ? 1 : 4);
  return horas;
}
