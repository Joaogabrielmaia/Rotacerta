import type { Cliente } from "../domain/types.js";
import { BusinessRuleError, NotFoundError } from "../errors.js";
import type { MemoryRepository } from "../repositories/memoryRepository.js";

export type NovoCliente = Pick<Cliente, "nome" | "email" | "cidade">;

export class ClienteService {
  constructor(private readonly repo: MemoryRepository<Cliente>) {}

  criar(dados: NovoCliente): Cliente {
    const email = dados.email.trim().toLowerCase();
    if (this.repo.listar((c) => c.email === email).length > 0) {
      throw new BusinessRuleError(`já existe cliente com o e-mail ${email}`);
    }
    return this.repo.salvar({
      id: this.repo.gerarId(),
      nome: dados.nome.trim(),
      email,
      cidade: dados.cidade.trim(),
      criadoEm: new Date().toISOString(),
    });
  }

  obter(id: string): Cliente {
    const cliente = this.repo.buscar(id);
    if (!cliente) throw new NotFoundError("Cliente", id);
    return cliente;
  }

  listar(cidade?: string): Cliente[] {
    if (!cidade) return this.repo.listar();
    const alvo = cidade.toLowerCase();
    return this.repo.listar((c) => c.cidade.toLowerCase() === alvo);
  }
}
