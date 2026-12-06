import { Router } from "express";
import type { Container } from "../container.js";
import { calcularFrete, prazoEstimadoHoras } from "../domain/frete.js";
import { proximosStatus } from "../domain/status.js";
import {
  atribuicaoSchema,
  cancelamentoSchema,
  filtroPedidoSchema,
  pedidoSchema,
  validar,
} from "../validation/schemas.js";

export function rotasPedidos({ pedidos }: Container): Router {
  const router = Router();

  router.get("/", (req, res) => {
    res.json(pedidos.listar(validar(filtroPedidoSchema, req.query)));
  });

  router.post("/simular-frete", (req, res) => {
    const dados = validar(pedidoSchema.omit({ clienteId: true, descricao: true }), req.body);
    const prioridade = dados.prioridade ?? "NORMAL";
    res.json({
      valorFrete: calcularFrete(dados.distanciaKm, dados.pesoKg, prioridade),
      prazoHoras: prazoEstimadoHoras(dados.distanciaKm, prioridade),
    });
  });

  router.get("/:id", (req, res) => {
    const pedido = pedidos.obter(req.params.id);
    res.json({ ...pedido, proximosStatus: proximosStatus(pedido.status) });
  });

  router.post("/", (req, res) => {
    res.status(201).json(pedidos.criar(validar(pedidoSchema, req.body)));
  });

  router.post("/:id/atribuir", (req, res) => {
    const { entregadorId } = validar(atribuicaoSchema, req.body);
    res.json(pedidos.atribuir(req.params.id, entregadorId));
  });

  router.post("/:id/desatribuir", (req, res) => {
    res.json(pedidos.desatribuir(req.params.id));
  });

  router.post("/:id/iniciar-rota", (req, res) => {
    res.json(pedidos.iniciarRota(req.params.id));
  });

  router.post("/:id/concluir", (req, res) => {
    res.json(pedidos.concluir(req.params.id));
  });

  router.post("/:id/cancelar", (req, res) => {
    const { motivo } = validar(cancelamentoSchema, req.body);
    res.json(pedidos.cancelar(req.params.id, motivo));
  });

  return router;
}
