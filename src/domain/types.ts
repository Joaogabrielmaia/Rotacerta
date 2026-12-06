import type { StatusPedido } from "./status.js";

export type Prioridade = "NORMAL" | "EXPRESSA";

export type Veiculo = "MOTO" | "CARRO" | "VAN";

export interface Entidade {
  id: string;
}

export interface Cliente extends Entidade {
  nome: string;
  email: string;
  cidade: string;
  criadoEm: string;
}

export interface Entregador extends Entidade {
  nome: string;
  veiculo: Veiculo;
  capacidadeKg: number;
  ativo: boolean;
}

export interface EventoPedido {
  status: StatusPedido;
  em: string;
  observacao?: string;
}

export interface Pedido extends Entidade {
  clienteId: string;
  descricao: string;
  pesoKg: number;
  distanciaKm: number;
  prioridade: Prioridade;
  status: StatusPedido;
  valorFrete: number;
  entregadorId?: string;
  historico: EventoPedido[];
  criadoEm: string;
}
