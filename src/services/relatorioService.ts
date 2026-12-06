import { STATUS_PEDIDO, type StatusPedido } from "../domain/status.js";
import { arredondar } from "../domain/frete.js";
import type { Pedido } from "../domain/types.js";

export interface Resumo {
  totalPedidos: number;
  porStatus: Record<StatusPedido, number>;
  faturamentoEntregue: number;
  ticketMedio: number;
  taxaEntrega: number;
}

export interface DesempenhoEntregador {
  entregadorId: string;
  entregues: number;
  emAndamento: number;
  faturamento: number;
}

export class RelatorioService {
  resumo(pedidos: Pedido[]): Resumo {
    const porStatus = Object.fromEntries(STATUS_PEDIDO.map((s) => [s, 0])) as Record<StatusPedido, number>;
    for (const p of pedidos) porStatus[p.status]++;

    const entregues = pedidos.filter((p) => p.status === "ENTREGUE");
    const faturamento = entregues.reduce((total, p) => total + p.valorFrete, 0);
    const encerrados = porStatus.ENTREGUE + porStatus.CANCELADO;

    return {
      totalPedidos: pedidos.length,
      porStatus,
      faturamentoEntregue: arredondar(faturamento),
      ticketMedio: entregues.length ? arredondar(faturamento / entregues.length) : 0,
      taxaEntrega: encerrados ? arredondar(porStatus.ENTREGUE / encerrados) : 0,
    };
  }

  desempenhoPorEntregador(pedidos: Pedido[]): DesempenhoEntregador[] {
    const mapa = new Map<string, DesempenhoEntregador>();
    for (const p of pedidos) {
      if (!p.entregadorId) continue;
      const atual = mapa.get(p.entregadorId) ?? {
        entregadorId: p.entregadorId,
        entregues: 0,
        emAndamento: 0,
        faturamento: 0,
      };
      if (p.status === "ENTREGUE") {
        atual.entregues++;
        atual.faturamento = arredondar(atual.faturamento + p.valorFrete);
      } else if (p.status === "ATRIBUIDO" || p.status === "EM_ROTA") {
        atual.emAndamento++;
      }
      mapa.set(p.entregadorId, atual);
    }
    return [...mapa.values()].sort((a, b) => b.entregues - a.entregues);
  }
}
