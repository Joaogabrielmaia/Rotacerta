import { calcularFrete } from "../domain/frete.js";
import { isFinal, podeTransitar, type StatusPedido } from "../domain/status.js";
import type { Pedido, Prioridade } from "../domain/types.js";
import { BusinessRuleError, NotFoundError } from "../errors.js";
import type { MemoryRepository } from "../repositories/memoryRepository.js";
import type { ClienteService } from "./clienteService.js";
import type { EntregadorService } from "./entregadorService.js";

export interface NovoPedido {
  clienteId: string;
  descricao: string;
  pesoKg: number;
  distanciaKm: number;
  prioridade?: Prioridade;
}

export interface FiltroPedido {
  status?: StatusPedido;
  clienteId?: string;
  entregadorId?: string;
}

export class PedidoService {
  constructor(
    private readonly repo: MemoryRepository<Pedido>,
    private readonly clientes: ClienteService,
    private readonly entregadores: EntregadorService,
  ) {}

  criar(dados: NovoPedido): Pedido {
    this.clientes.obter(dados.clienteId);
    const prioridade = dados.prioridade ?? "NORMAL";
    const agora = new Date().toISOString();
    return this.repo.salvar({
      id: this.repo.gerarId(),
      clienteId: dados.clienteId,
      descricao: dados.descricao.trim(),
      pesoKg: dados.pesoKg,
      distanciaKm: dados.distanciaKm,
      prioridade,
      status: "PENDENTE",
      valorFrete: calcularFrete(dados.distanciaKm, dados.pesoKg, prioridade),
      historico: [{ status: "PENDENTE", em: agora }],
      criadoEm: agora,
    });
  }

  obter(id: string): Pedido {
    const pedido = this.repo.buscar(id);
    if (!pedido) throw new NotFoundError("Pedido", id);
    return pedido;
  }

  listar(filtro: FiltroPedido = {}): Pedido[] {
    return this.repo
      .listar(
        (p) =>
          (!filtro.status || p.status === filtro.status) &&
          (!filtro.clienteId || p.clienteId === filtro.clienteId) &&
          (!filtro.entregadorId || p.entregadorId === filtro.entregadorId),
      )
      .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
  }

  atribuir(pedidoId: string, entregadorId: string): Pedido {
    const pedido = this.obter(pedidoId);
    const entregador = this.entregadores.obter(entregadorId);
    this.garantirTransicao(pedido, "ATRIBUIDO");
    this.entregadores.validarCapacidade(entregador, pedido.pesoKg, this.repo.listar());
    return this.registrar({ ...pedido, entregadorId }, "ATRIBUIDO", `atribuído a ${entregador.nome}`);
  }

  iniciarRota(pedidoId: string): Pedido {
    const pedido = this.obter(pedidoId);
    this.garantirTransicao(pedido, "EM_ROTA");
    return this.registrar(pedido, "EM_ROTA");
  }

  concluir(pedidoId: string): Pedido {
    const pedido = this.obter(pedidoId);
    this.garantirTransicao(pedido, "ENTREGUE");
    return this.registrar(pedido, "ENTREGUE");
  }

  desatribuir(pedidoId: string): Pedido {
    const pedido = this.obter(pedidoId);
    this.garantirTransicao(pedido, "PENDENTE");
    return this.registrar({ ...pedido, entregadorId: undefined }, "PENDENTE", "entregador removido");
  }

  cancelar(pedidoId: string, motivo: string): Pedido {
    const pedido = this.obter(pedidoId);
    this.garantirTransicao(pedido, "CANCELADO");
    return this.registrar(pedido, "CANCELADO", motivo);
  }

  private garantirTransicao(pedido: Pedido, destino: StatusPedido): void {
    if (isFinal(pedido.status)) {
      throw new BusinessRuleError(`pedido ${pedido.id} já está ${pedido.status} e não pode ser alterado`);
    }
    if (!podeTransitar(pedido.status, destino)) {
      throw new BusinessRuleError(`transição inválida: ${pedido.status} → ${destino}`);
    }
  }

  private registrar(pedido: Pedido, status: StatusPedido, observacao?: string): Pedido {
    const evento = { status, em: new Date().toISOString(), ...(observacao ? { observacao } : {}) };
    return this.repo.salvar({ ...pedido, status, historico: [...pedido.historico, evento] });
  }
}
