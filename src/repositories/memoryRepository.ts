import { randomUUID } from "node:crypto";
import type { Entidade } from "../domain/types.js";

export class MemoryRepository<T extends Entidade> {
  private readonly itens = new Map<string, T>();

  constructor(private readonly prefixo: string) {}

  gerarId(): string {
    return `${this.prefixo}-${randomUUID().slice(0, 8)}`;
  }

  salvar(item: T): T {
    this.itens.set(item.id, item);
    return item;
  }

  buscar(id: string): T | undefined {
    return this.itens.get(id);
  }

  listar(filtro?: (item: T) => boolean): T[] {
    const todos = [...this.itens.values()];
    return filtro ? todos.filter(filtro) : todos;
  }

  remover(id: string): boolean {
    return this.itens.delete(id);
  }

  contar(): number {
    return this.itens.size;
  }

  limpar(): void {
    this.itens.clear();
  }
}
