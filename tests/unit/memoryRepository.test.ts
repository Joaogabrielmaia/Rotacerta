import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRepository } from "../../src/repositories/memoryRepository.js";

interface Item {
  id: string;
  valor: number;
}

describe("MemoryRepository", () => {
  let repo: MemoryRepository<Item>;

  beforeEach(() => {
    repo = new MemoryRepository<Item>("itm");
  });

  it("gera ids únicos com prefixo", () => {
    const a = repo.gerarId();
    const b = repo.gerarId();
    expect(a).toMatch(/^itm-[0-9a-f]{8}$/);
    expect(a).not.toBe(b);
  });

  it("salva, busca e conta itens", () => {
    repo.salvar({ id: "1", valor: 10 });
    repo.salvar({ id: "2", valor: 20 });
    expect(repo.buscar("1")?.valor).toBe(10);
    expect(repo.contar()).toBe(2);
  });

  it("sobrescreve item com mesmo id", () => {
    repo.salvar({ id: "1", valor: 10 });
    repo.salvar({ id: "1", valor: 99 });
    expect(repo.contar()).toBe(1);
    expect(repo.buscar("1")?.valor).toBe(99);
  });

  it("filtra na listagem", () => {
    repo.salvar({ id: "1", valor: 10 });
    repo.salvar({ id: "2", valor: 20 });
    expect(repo.listar((i) => i.valor > 15).map((i) => i.id)).toEqual(["2"]);
  });

  it("remove e limpa", () => {
    repo.salvar({ id: "1", valor: 10 });
    repo.salvar({ id: "2", valor: 20 });
    expect(repo.remover("1")).toBe(true);
    expect(repo.remover("1")).toBe(false);
    repo.limpar();
    expect(repo.contar()).toBe(0);
  });
});
