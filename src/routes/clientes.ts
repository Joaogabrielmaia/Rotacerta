import { Router } from "express";
import type { Container } from "../container.js";
import { clienteSchema, validar } from "../validation/schemas.js";

export function rotasClientes({ clientes, pedidos }: Container): Router {
  const router = Router();

  router.get("/", (req, res) => {
    const cidade = typeof req.query.cidade === "string" ? req.query.cidade : undefined;
    res.json(clientes.listar(cidade));
  });

  router.get("/:id", (req, res) => {
    res.json(clientes.obter(req.params.id));
  });

  router.get("/:id/pedidos", (req, res) => {
    clientes.obter(req.params.id);
    res.json(pedidos.listar({ clienteId: req.params.id }));
  });

  router.post("/", (req, res) => {
    res.status(201).json(clientes.criar(validar(clienteSchema, req.body)));
  });

  return router;
}
