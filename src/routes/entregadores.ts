import { Router } from "express";
import type { Container } from "../container.js";
import { ativoSchema, entregadorSchema, validar } from "../validation/schemas.js";

export function rotasEntregadores({ entregadores }: Container): Router {
  const router = Router();

  router.get("/", (req, res) => {
    res.json(entregadores.listar(req.query.ativos === "true"));
  });

  router.get("/:id", (req, res) => {
    res.json(entregadores.obter(req.params.id));
  });

  router.post("/", (req, res) => {
    res.status(201).json(entregadores.criar(validar(entregadorSchema, req.body)));
  });

  router.patch("/:id/ativo", (req, res) => {
    const { ativo } = validar(ativoSchema, req.body);
    res.json(entregadores.alterarAtivo(req.params.id, ativo));
  });

  return router;
}
