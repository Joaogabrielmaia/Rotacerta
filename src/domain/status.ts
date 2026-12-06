export const STATUS_PEDIDO = ["PENDENTE", "ATRIBUIDO", "EM_ROTA", "ENTREGUE", "CANCELADO"] as const;

export type StatusPedido = (typeof STATUS_PEDIDO)[number];

const TRANSICOES: Record<StatusPedido, StatusPedido[]> = {
  PENDENTE: ["ATRIBUIDO", "CANCELADO"],
  ATRIBUIDO: ["EM_ROTA", "PENDENTE", "CANCELADO"],
  EM_ROTA: ["ENTREGUE"],
  ENTREGUE: [],
  CANCELADO: [],
};

export function podeTransitar(de: StatusPedido, para: StatusPedido): boolean {
  return TRANSICOES[de].includes(para);
}

export function proximosStatus(status: StatusPedido): StatusPedido[] {
  return [...TRANSICOES[status]];
}

export function isFinal(status: StatusPedido): boolean {
  return TRANSICOES[status].length === 0;
}
