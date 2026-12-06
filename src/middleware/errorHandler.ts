import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError, ValidationError } from "../errors.js";

export const naoEncontrado: RequestHandler = (req, res) => {
  res.status(404).json({ erro: "NAO_ENCONTRADO", mensagem: `rota ${req.method} ${req.path} não existe` });
};

export const tratarErros: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    const corpo: Record<string, unknown> = { erro: err.code, mensagem: err.message };
    if (err instanceof ValidationError) corpo.detalhes = err.detalhes;
    res.status(err.status).json(corpo);
    return;
  }
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ erro: "JSON_INVALIDO", mensagem: "corpo da requisição não é um JSON válido" });
    return;
  }
  console.error(err);
  res.status(500).json({ erro: "ERRO_INTERNO", mensagem: "erro inesperado" });
};
