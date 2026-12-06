import type { Container } from "./container.js";

export function carregarDadosExemplo({ clientes, entregadores, pedidos }: Container): void {
  const ana = clientes.criar({ nome: "Ana Souza", email: "ana@exemplo.com", cidade: "Betim" });
  const mercado = clientes.criar({ nome: "Mercado Bom Preço", email: "compras@bompreco.com", cidade: "Contagem" });

  const carlos = entregadores.criar({ nome: "Carlos Lima", veiculo: "MOTO" });
  const julia = entregadores.criar({ nome: "Júlia Ramos", veiculo: "VAN" });

  const p1 = pedidos.criar({ clienteId: ana.id, descricao: "Notebook", pesoKg: 3, distanciaKm: 12, prioridade: "EXPRESSA" });
  const p2 = pedidos.criar({ clienteId: mercado.id, descricao: "Caixas de hortifruti", pesoKg: 120, distanciaKm: 25 });
  pedidos.criar({ clienteId: ana.id, descricao: "Livros", pesoKg: 4, distanciaKm: 8 });

  pedidos.atribuir(p1.id, carlos.id);
  pedidos.iniciarRota(p1.id);
  pedidos.concluir(p1.id);
  pedidos.atribuir(p2.id, julia.id);
}
