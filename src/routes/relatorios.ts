import { Router } from "express";
import type { Container } from "../container.js";

export function rotasRelatorios({ pedidos, relatorios }: Container): Router {
  const router = Router();

  router.get("/resumo", (_req, res) => {
    res.json(relatorios.resumo(pedidos.listar()));
  });

  router.get("/entregadores", (_req, res) => {
    res.json(relatorios.desempenhoPorEntregador(pedidos.listar()));
  });

  return router;
}
