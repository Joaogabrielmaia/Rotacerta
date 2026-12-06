import type { Entregador, Pedido, Veiculo } from "../domain/types.js";
import { BusinessRuleError, NotFoundError } from "../errors.js";
import type { MemoryRepository } from "../repositories/memoryRepository.js";

export type NovoEntregador = Pick<Entregador, "nome" | "veiculo"> & { capacidadeKg?: number };

const CAPACIDADE_PADRAO: Record<Veiculo, number> = { MOTO: 20, CARRO: 150, VAN: 800 };

export class EntregadorService {
  constructor(private readonly repo: MemoryRepository<Entregador>) {}

  criar(dados: NovoEntregador): Entregador {
    return this.repo.salvar({
      id: this.repo.gerarId(),
      nome: dados.nome.trim(),
      veiculo: dados.veiculo,
      capacidadeKg: dados.capacidadeKg ?? CAPACIDADE_PADRAO[dados.veiculo],
      ativo: true,
    });
  }

  obter(id: string): Entregador {
    const entregador = this.repo.buscar(id);
    if (!entregador) throw new NotFoundError("Entregador", id);
    return entregador;
  }

  listar(apenasAtivos = false): Entregador[] {
    return apenasAtivos ? this.repo.listar((e) => e.ativo) : this.repo.listar();
  }

  alterarAtivo(id: string, ativo: boolean): Entregador {
    const entregador = this.obter(id);
    return this.repo.salvar({ ...entregador, ativo });
  }

  cargaAtual(entregadorId: string, pedidos: Pedido[]): number {
    return pedidos
      .filter((p) => p.entregadorId === entregadorId && (p.status === "ATRIBUIDO" || p.status === "EM_ROTA"))
      .reduce((total, p) => total + p.pesoKg, 0);
  }

  validarCapacidade(entregador: Entregador, pesoNovo: number, pedidos: Pedido[]): void {
    if (!entregador.ativo) {
      throw new BusinessRuleError(`entregador ${entregador.nome} está inativo`);
    }
    const carga = this.cargaAtual(entregador.id, pedidos);
    if (carga + pesoNovo > entregador.capacidadeKg) {
      throw new BusinessRuleError(
        `capacidade excedida: ${carga + pesoNovo}kg de ${entregador.capacidadeKg}kg (${entregador.veiculo})`,
      );
    }
  }
}
