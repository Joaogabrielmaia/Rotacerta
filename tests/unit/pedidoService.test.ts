import { beforeEach, describe, expect, it } from "vitest";
import { criarContainer, type Container } from "../../src/container.js";
import { BusinessRuleError, NotFoundError } from "../../src/errors.js";

describe("PedidoService", () => {
  let c: Container;
  let clienteId: string;
  let motoId: string;

  beforeEach(() => {
    c = criarContainer();
    clienteId = c.clientes.criar({ nome: "Ana", email: "ana@ex.com", cidade: "Betim" }).id;
    motoId = c.entregadores.criar({ nome: "Carlos", veiculo: "MOTO" }).id;
  });

  const novo = (extra = {}) => c.pedidos.criar({ clienteId, descricao: "Caixa", pesoKg: 2, distanciaKm: 10, ...extra });

  it("cria pedido pendente com frete calculado e histórico", () => {
    const p = novo({ prioridade: "EXPRESSA" });
    expect(p.status).toBe("PENDENTE");
    expect(p.prioridade).toBe("EXPRESSA");
    expect(p.valorFrete).toBe(30);
    expect(p.historico).toHaveLength(1);
  });

  it("assume prioridade normal", () => {
    expect(novo().prioridade).toBe("NORMAL");
  });

  it("não cria pedido para cliente inexistente", () => {
    expect(() => c.pedidos.criar({ clienteId: "cli-x", descricao: "x", pesoKg: 1, distanciaKm: 1 })).toThrow(
      NotFoundError,
    );
  });

  it("percorre o fluxo completo até a entrega", () => {
    const p = novo();
    c.pedidos.atribuir(p.id, motoId);
    c.pedidos.iniciarRota(p.id);
    const final = c.pedidos.concluir(p.id);
    expect(final.status).toBe("ENTREGUE");
    expect(final.entregadorId).toBe(motoId);
    expect(final.historico.map((h) => h.status)).toEqual(["PENDENTE", "ATRIBUIDO", "EM_ROTA", "ENTREGUE"]);
  });

  it("impede concluir pedido que não saiu para entrega", () => {
    const p = novo();
    expect(() => c.pedidos.concluir(p.id)).toThrow(/transição inválida/);
  });

  it("impede alterar pedido finalizado", () => {
    const p = novo();
    c.pedidos.cancelar(p.id, "cliente desistiu");
    expect(() => c.pedidos.atribuir(p.id, motoId)).toThrow(/não pode ser alterado/);
  });

  it("registra o motivo do cancelamento", () => {
    const p = c.pedidos.cancelar(novo().id, "endereço errado");
    expect(p.historico.at(-1)).toMatchObject({ status: "CANCELADO", observacao: "endereço errado" });
  });

  it("devolve pedido para a fila ao desatribuir", () => {
    const p = novo();
    c.pedidos.atribuir(p.id, motoId);
    const devolvido = c.pedidos.desatribuir(p.id);
    expect(devolvido.status).toBe("PENDENTE");
    expect(devolvido.entregadorId).toBeUndefined();
  });

  it("respeita a capacidade do entregador", () => {
    const pesado = novo({ pesoKg: 25 });
    expect(() => c.pedidos.atribuir(pesado.id, motoId)).toThrow(BusinessRuleError);
  });

  it("filtra por status, cliente e entregador", () => {
    const a = novo();
    novo();
    c.pedidos.atribuir(a.id, motoId);
    expect(c.pedidos.listar({ status: "PENDENTE" })).toHaveLength(1);
    expect(c.pedidos.listar({ entregadorId: motoId }).map((p) => p.id)).toEqual([a.id]);
    expect(c.pedidos.listar({ clienteId })).toHaveLength(2);
  });
});
