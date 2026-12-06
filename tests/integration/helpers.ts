import request from "supertest";
import { criarApp } from "../../src/app.js";
import { carregarConfig } from "../../src/config.js";
import { criarContainer } from "../../src/container.js";

export function novaApi() {
  const app = criarApp(criarContainer(), carregarConfig({ APP_VERSION: "9.9.9-test", GIT_COMMIT: "abc123" }));
  return request(app);
}

export type Api = ReturnType<typeof novaApi>;

export async function criarCliente(api: Api, email = "ana@ex.com") {
  const res = await api.post("/api/clientes").send({ nome: "Ana", email, cidade: "Betim" }).expect(201);
  return res.body.id as string;
}

export async function criarEntregador(api: Api, veiculo = "MOTO") {
  const res = await api.post("/api/entregadores").send({ nome: "Carlos", veiculo }).expect(201);
  return res.body.id as string;
}

export async function criarPedido(api: Api, clienteId: string, extra: Record<string, unknown> = {}) {
  const res = await api
    .post("/api/pedidos")
    .send({ clienteId, descricao: "Caixa de livros", pesoKg: 4, distanciaKm: 10, ...extra })
    .expect(201);
  return res.body.id as string;
}
