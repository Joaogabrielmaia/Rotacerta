import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express } from "express";
import { carregarConfig, type Config } from "./config.js";
import { criarContainer, type Container } from "./container.js";
import { naoEncontrado, tratarErros } from "./middleware/errorHandler.js";
import { rotasClientes } from "./routes/clientes.js";
import { rotasEntregadores } from "./routes/entregadores.js";
import { rotaHealth } from "./routes/health.js";
import { rotasPedidos } from "./routes/pedidos.js";
import { rotasRelatorios } from "./routes/relatorios.js";

const pastaPublica = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

export function criarApp(container: Container = criarContainer(), config: Config = carregarConfig()): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  app.use("/health", rotaHealth(config));
  app.use("/api/clientes", rotasClientes(container));
  app.use("/api/entregadores", rotasEntregadores(container));
  app.use("/api/pedidos", rotasPedidos(container));
  app.use("/api/relatorios", rotasRelatorios(container));
  app.use(express.static(pastaPublica));

  app.use(naoEncontrado);
  app.use(tratarErros);
  return app;
}
