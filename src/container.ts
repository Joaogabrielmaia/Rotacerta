import type { Cliente, Entregador, Pedido } from "./domain/types.js";
import { MemoryRepository } from "./repositories/memoryRepository.js";
import { ClienteService } from "./services/clienteService.js";
import { EntregadorService } from "./services/entregadorService.js";
import { PedidoService } from "./services/pedidoService.js";
import { RelatorioService } from "./services/relatorioService.js";

export interface Container {
  clientes: ClienteService;
  entregadores: EntregadorService;
  pedidos: PedidoService;
  relatorios: RelatorioService;
}

export function criarContainer(): Container {
  const clientes = new ClienteService(new MemoryRepository<Cliente>("cli"));
  const entregadores = new EntregadorService(new MemoryRepository<Entregador>("ent"));
  const pedidos = new PedidoService(new MemoryRepository<Pedido>("ped"), clientes, entregadores);
  return { clientes, entregadores, pedidos, relatorios: new RelatorioService() };
}
